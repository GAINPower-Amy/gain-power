// A bounded directory selector is not an identity claim or write authorization.
export function readDirectoryLookup(value) {
 if(value?.action !== 'lookup' || value.gain_id == null)return null;
 if(typeof value.gain_id !== 'string')throw new Error('Invalid directory selector');
 const selector=value.gain_id.trim();
 if(!selector || selector.length>128 || !/^[A-Za-z0-9:_-]+$/.test(selector))throw new Error('Invalid directory selector');
 const org=value.viewer?.gain_org_id;
 if(org != null && (typeof org!=='string' || org.length>128 || !/^[A-Za-z0-9:_-]*$/.test(org)))throw new Error('Invalid viewer organization');
 return {selector,viewerOrgId:typeof org==='string'?org.trim():''};
}
export function eligibleDirectoryProfile(records,viewerOrgId) {
 if(!Array.isArray(records)||records.length!==1)return null;
 const p=records[0];
 if(p.status!=='approved'||!['named','anonymous'].includes(p.talent_pool_visibility))return null;
 const blocked=Array.isArray(p.talent_pool_blocked_org_ids)?p.talent_pool_blocked_org_ids.map(String):[];
 // A missing viewer cannot be used to get around a member's organization blocks.
 if(blocked.length&&(!viewerOrgId||blocked.includes(viewerOrgId)))return null;
 return p;
}
