import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Power, Search, ArrowRight, Briefcase } from "lucide-react";
import TAXSRC, { buildTaxonomy, TAXONOMY_VERSION } from "@/data/roleTaxonomyBuilder";

// CAREER EXPLORER — every job in the democracy space, browsable.
// 361 canonical roles across 43 departments, five worlds. The taxonomy as career education:
// pick a world, see the functions, open a department, and every role shows its neighbors —
// because knowing a job's siblings is knowing its career ladder.

const WORLDS = [
  { slug: "world-the-campaign-trail", name: "Campaign Trail", color: "#12CCF7", darkText: true },
  { slug: "world-government-and-official-offices", name: "Government", color: "#144FD9" },
  { slug: "world-the-movement", name: "Movement", color: "#22B370" },
  { slug: "world-media-and-content", name: "Media & Content", color: "#A755F6" },
  { slug: "world-firms-and-agencies", name: "Firms & Agencies", color: "#144fd9" },
];

export default function CareerExplorer() {
  const T = useMemo(() => buildTaxonomy(TAXSRC), []);
  const [world, setWorld] = useState("world-the-campaign-trail");
  const [query, setQuery] = useState("");
  const [openDept, setOpenDept] = useState(null);

  const q = query.trim().toLowerCase();
  const searching = q.length >= 2;

  const searchResults = useMemo(() => {
    if (!searching) return [];
    return T.roles.filter(r => r.name.toLowerCase().includes(q)).slice(0, 40);
  }, [q, searching, T]);

  const worldDepts = useMemo(
    () => T.departments.filter(d => d.world === world),
    [T, world]
  );
  const rolesByDept = useMemo(() => {
    const m = {};
    T.roles.forEach(r => { (m[r.dept] = m[r.dept] || []).push(r); });
    return m;
  }, [T]);
  const worldMeta = WORLDS.find(w => w.slug === world);
  const worldRoleCount = worldDepts.reduce((n, d) => n + (rolesByDept[d.slug]?.length || 0), 0);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-black text-white px-6 py-14 md:px-12">
        <div className="max-w-5xl mx-auto">
          <Power className="w-8 h-8 text-[#12CCF7] mb-3" strokeWidth={3} />
          <p className="text-[#12CCF7] text-xs font-semibold tracking-[0.14em] uppercase mb-2">Career Explorer · Taxonomy {TAXONOMY_VERSION}</p>
          <h1 className="font-black uppercase leading-[1.02] text-4xl md:text-6xl" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>
            {T.roles.length} real jobs in <span className="text-[#12CCF7]">democracy</span>
          </h1>
          <p className="mt-4 max-w-2xl text-neutral-300 leading-relaxed text-sm md:text-base">
            Most people can name five jobs in politics. There are {T.roles.length}. Every role below is a
            real, paying profession someone holds right now — browse by world, or search a title you've seen.
          </p>
          <div className="mt-6 relative max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search a role — organizer, press, data, counsel…"
              className="w-full bg-white/10 border border-white/20 rounded-lg pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#12CCF7]"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {searching ? (
          <div>
            <p className="text-sm text-neutral-500 mb-4">{searchResults.length} roles match "{query}"</p>
            <div className="grid md:grid-cols-2 gap-3">
              {searchResults.map(r => {
                const w = WORLDS.find(x => x.slug === r.world);
                const dept = T.departments.find(d => d.slug === r.dept);
                return (
                  <div key={r.slug} className="border border-neutral-200 rounded-lg p-3.5 hover:border-neutral-400 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: w?.color || "#999" }} />
                      <span className="font-bold text-sm">{r.name}</span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">{dept?.name} · {w?.name}</p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <>
            {/* World tabs */}
            <div className="flex flex-wrap gap-2 mb-8">
              {WORLDS.map(w => (
                <button
                  key={w.slug}
                  onClick={() => { setWorld(w.slug); setOpenDept(null); }}
                  className={`px-4 py-2 rounded-lg text-sm font-bold border-2 transition-all ${world === w.slug ? "text-white border-transparent" : "bg-white text-black border-neutral-200 hover:border-neutral-400"}`}
                  style={world === w.slug ? { background: w.color, color: w.darkText ? "#000" : "#fff" } : {}}
                >
                  {w.name}
                </button>
              ))}
            </div>

            <p className="text-sm text-neutral-500 mb-6">
              <span className="font-bold text-black">{worldRoleCount} roles</span> across {worldDepts.length} departments in {worldMeta?.name}. Open a department to see its ladder.
            </p>

            <div className="space-y-3">
              {worldDepts.map(d => {
                const roles = rolesByDept[d.slug] || [];
                const open = openDept === d.slug;
                return (
                  <div key={d.slug} className="border border-neutral-200 rounded-xl overflow-hidden">
                    <button onClick={() => setOpenDept(open ? null : d.slug)} className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-neutral-50 transition-colors">
                      <span className="w-1.5 self-stretch rounded-full flex-none" style={{ background: worldMeta?.color }} />
                      <span className="flex-1">
                        <span className="font-bold">{d.name}</span>
                        <span className="block text-xs text-neutral-500 mt-0.5">{d.description}</span>
                      </span>
                      <span className="text-xs font-semibold text-neutral-400 flex-none">{roles.length} roles</span>
                    </button>
                    {open && (
                      <div className="px-5 pb-5 pt-1">
                        <div className="flex flex-wrap gap-2">
                          {roles.map(r => (
                            <span key={r.slug} className="text-[13px] font-semibold bg-neutral-100 rounded-md px-2.5 py-1.5">{r.name}</span>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-4 mt-4">
                          <Link to={`/Jobs`} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#144FD9] hover:underline">
                            <Briefcase className="w-4 h-4" /> See open {d.job_function} jobs
                          </Link>
                          <Link to="/FindYourLane" className="inline-flex items-center gap-1.5 text-sm font-bold text-neutral-500 hover:underline">
                            About this world <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <div className="bg-black text-white px-6 py-10 mt-6">
        <div className="max-w-5xl mx-auto">
          <p className="font-black uppercase text-xl md:text-2xl" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>
            Every one of these is someone's first job in the fight. <span className="text-[#12CCF7]">Yours is here.</span>
          </p>
          <Link to="/Jobs" className="inline-flex items-center gap-2 mt-5 bg-[#12CCF7] text-black font-bold px-5 py-3 rounded-lg hover:opacity-90 transition-opacity">
            Search open jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
