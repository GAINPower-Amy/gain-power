import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";

const LIMIT = 6;

async function find(term) {
  const match = { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const [people, orgs] = await Promise.all([
    base44.entities.MemberProfile.filter({ $or: [{ full_name: match }, { user_email: match }] }, "full_name", LIMIT),
    base44.entities.Organization.filter({ org_name: match }, "org_name", LIMIT),
  ]);
  return [
    ...people.map((p) => ({ id: p.id, name: p.full_name || p.user_email, detail: p.current_employer || p.user_email, kind: "Person", to: `/AdminMembers?q=${encodeURIComponent(p.user_email || p.full_name)}` })),
    ...orgs.map((o) => ({ id: o.id, name: o.org_name, detail: "", kind: "Organization", to: `/AdminOrgs?q=${encodeURIComponent(o.org_name)}` })),
  ];
}

export default function PersonOrgSearch() {
  const [text, setText] = useState("");
  const [term, setTerm] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setTerm(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const { data: hits = [], isFetching, isError } = useQuery({
    queryKey: ["today-search", term],
    queryFn: () => find(term),
    enabled: term.length > 1,
  });

  return (
    <div className="relative w-full sm:w-[420px]">
      <label htmlFor="today-search" className="text-xs font-semibold">Find a person or organization</label>
      <Input id="today-search" type="search" autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} className="mt-1 h-12 bg-white" />
      {term.length > 1 && text.trim() && (
        <div className="absolute z-20 inset-x-0 mt-1 rounded-lg border border-black/20 bg-white shadow-lg overflow-hidden">
          {hits.map((h) => (
            <Link key={h.id} to={h.to} className="flex items-center justify-between gap-3 min-h-[48px] px-4 py-2 border-b border-black/10 last:border-0 hover:bg-black/5">
              <span className="min-w-0"><span className="block font-medium truncate">{h.name}</span>{h.detail && <span className="block text-sm text-black/70 truncate">{h.detail}</span>}</span>
              <span className="text-sm text-black/70 shrink-0">{h.kind}</span>
            </Link>
          ))}
          {!hits.length && <p className="px-4 py-3 text-sm">{isError ? "Search did not work. Try again." : isFetching ? "Searching..." : "No one found."}</p>}
        </div>
      )}
    </div>
  );
}
