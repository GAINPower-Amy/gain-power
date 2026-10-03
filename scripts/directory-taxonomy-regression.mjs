import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { getOrganizationSector, isValidSectorType, needsTaxonomyReview, sectorQuery, ORG_TYPES } from "../src/lib/organizationTaxonomy.js";

let checks = 0;
function check(name, fn) { fn(); checks++; console.log("PASS", name); }
const cases = [
  [{ org_type: "party_committee" }, "political"],
  [{ org_type: "pac_super_pac", legal_structure: "501c3" }, "political"],
  [{ org_type: "labor_union" }, "nonprofit"],
  [{ org_type: "foundation" }, "nonprofit"],
  [{ org_type: "creative_media_vendor" }, "business"],
  [{ org_type: "academic_institute", sector: "government" }, "government"],
  [{ org_type: "training_coaching", legal_structure: "501c3" }, "nonprofit"],
  [{ org_type: "broadcaster", legal_structure: "501c3" }, "media"],
  [{ org_type: "government_office" }, "government"],
  [{ org_type: "other", categories: ["Government Affairs"] }, ""],
];
for (const [org, expected] of cases) check(JSON.stringify(org), () => assert.equal(getOrganizationSector(org), expected));
check("Government cannot be assigned Party Committee", () => assert.equal(isValidSectorType("government","party_committee"),false));
check("Public education can belong to Government", () => assert.equal(isValidSectorType("government","academic_institute"),true));
check("Conflicting official office/campaign enters review", () => assert.equal(needsTaxonomyReview({sector:"political",org_type:"candidate_campaign",categories:["Legislative Office"]}),true));
const schema = JSON.parse(fs.readFileSync("base44/entities/Organization.jsonc","utf8"));
check("Shared types match the deployed schema file", () => assert.deepEqual([...schema.properties.org_type.enum].sort(),ORG_TYPES.map(t=>t.value).sort()));

function matches(record, query) {
  return Object.entries(query).every(([key, value]) => {
    if (key === "$and") return value.every(q=>matches(record,q));
    if (key === "$or") return value.some(q=>matches(record,q));
    const actual = record[key];
    if (value && typeof value === "object") return Object.entries(value).every(([op,v]) => {
      if (op === "$in") return v.includes(actual);
      if (op === "$nin") return !v.includes(actual);
      if (op === "$ne") return actual !== v;
      if (op === "$exists") return (actual !== undefined) === v;
      throw Error("Unsupported mock query operator "+op);
    });
    return value === null ? actual == null : value === actual;
  });
}
check("Nonprofit query excludes a legacy political party", () => assert.equal(matches({org_type:"party_committee"},sectorQuery("nonprofit")),false));
check("Explicit Media wins over nonprofit legal status", () => assert.equal(matches({sector:"media",org_type:"broadcaster",legal_structure:"501c3"},sectorQuery("nonprofit")),false));

const rows = Array.from({length:235},(_,i)=>({id:String(i),org_name:"Org "+String(i).padStart(3,"0"),sector:"nonprofit",org_type:"nonprofit_advocacy",status:"approved",listing_status:i%2?"public":"unlisted",crm_tags:["private"],contact_email:"private@example.test",stripe_customer_id:"private"}));
rows.push({id:"archived",sector:"nonprofit",status:"approved",listing_status:"archived"});
rows.push({id:"removed",sector:"nonprofit",status:"approved",listing_status:"removed"});
rows.push({id:"pending",sector:"nonprofit",status:"pending_approval",listing_status:"unlisted"});
rows.push({id:"party",sector:"political",org_type:"party_committee",status:"approved"});
let allowed=true, reads=0, lastSkip;
const svc={
  filter: async (q,sort,limit,skip=0) => { reads++;lastSkip=skip;return rows.filter(r=>matches(r,q)).sort((a,b)=>a.org_name?.localeCompare(b.org_name)||0).slice(skip,skip+limit); },
  get: async id=>rows.find(r=>r.id===id),
};
const source=fs.readFileSync("base44/functions/getPublicContent/entry.ts","utf8")
  .replace(/^import .*\n/gm,"")
  .replace("export default async function(req)","globalThis.handler = async function(req)");
const context=vm.createContext({createClientFromRequest:()=>({asServiceRole:{entities:{Organization:svc}}}),enforcePublicAccess:async()=>({allowed,status:429}),PUBLIC_DATA_HEADERS:{},Response,console});
vm.runInContext(source,context);
async function invoke(body) {
 const res=await context.handler({json:async()=>body});
 return {status:res.status,body:await res.json()};
}
const collected=[];
for(let skip=0;;skip+=100) {
 const res=await invoke({entity:"Organization",filter:sectorQuery("nonprofit"),limit:100,skip});
 assert.equal(res.status,200);
 collected.push(...res.body.results);
 if(res.body.results.length<100)break;
}
check("Pagination returns all 235 records once",()=>{assert.equal(collected.length,235);assert.equal(new Set(collected.map(r=>r.id)).size,235);});
check("All pages strip contact, CRM, and billing fields",()=>assert.equal(collected.some(r=>r.contact_email||r.crm_tags||r.stripe_customer_id),false));
check("Lifecycle protections exclude archived, removed, and pending records",()=>assert.equal(collected.some(r=>["archived","removed","pending"].includes(r.id)),false));
const hostile=await invoke({entity:"Organization",filter:{$or:[{listing_status:"removed"},{status:"pending_approval"}]},limit:100});
check("Nested caller filters cannot bypass lifecycle protection",()=>assert.equal(hostile.body.results.length,0));
const neg=await invoke({entity:"Organization",skip:-100});
check("Negative pagination offset is clamped",()=>assert.equal(lastSkip,0));
const gone=await invoke({entity:"Organization",mode:"get",id:"removed"});
check("Removed organization detail stays unavailable",()=>assert.equal(gone.status,404));
allowed=false;const before=reads;const blocked=await invoke({entity:"Organization"});
check("Abuse gate blocks collection before database reads",()=>{assert.equal(blocked.status,429);assert.equal(reads,before);});
console.log(checks+" taxonomy / directory regression checks passed.");
