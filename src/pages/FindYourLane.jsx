import React, { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { publicList } from "@/lib/publicContent";
import { Power, ArrowRight } from "lucide-react";

// FIND YOUR LANE — the seeker's map of the democracy sector.
// Content is live data: MarketplaceTag families from the GAIN Power Career Taxonomy 2026.2.
// Worlds carry their democracy pillar; employer types nest under worlds via parent_tag_slug.

const WORLD_COLORS = {
  "world-the-campaign-trail": { bar: "bg-[#12CCF7]", dot: "bg-[#12CCF7]", text: "text-[#0891b2]" },
  "world-government-and-official-offices": { bar: "bg-[#144FD9]", dot: "bg-[#144FD9]", text: "text-[#144FD9]" },
  "world-the-movement": { bar: "bg-[#22B370]", dot: "bg-[#22B370]", text: "text-[#22B370]" },
  "world-media-and-content": { bar: "bg-[#A755F6]", dot: "bg-[#A755F6]", text: "text-[#A755F6]" },
  "world-firms-and-agencies": { bar: "bg-[#144fd9]", dot: "bg-[#144fd9]", text: "text-[#144fd9]" },
};

export default function FindYourLane() {
  const { data: tags = [], isLoading } = useQuery({
    queryKey: ["career-taxonomy-tags-lane"],
    queryFn: () => publicList("MarketplaceTag", { taxonomy_version: "2026.2", status: "active" }, "sort_order", 200),
    staleTime: 300000,
  });

  const fam = useMemo(() => {
    const f = { career_world: [], employer_type: [], job_function: [], career_level: [], employment_rhythm: [] };
    tags.forEach(t => { if (f[t.tag_family]) f[t.tag_family].push(t); });
    Object.values(f).forEach(l => l.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)));
    return f;
  }, [tags]);

  const employersByWorld = useMemo(() => {
    const m = {};
    fam.employer_type.forEach(t => {
      if (!m[t.parent_tag_slug]) m[t.parent_tag_slug] = [];
      m[t.parent_tag_slug].push(t);
    });
    return m;
  }, [fam]);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-black text-white px-6 py-16 md:px-12">
        <div className="max-w-5xl mx-auto">
          <Power className="w-9 h-9 text-[#12CCF7] mb-4" strokeWidth={3} />
          <p className="text-[#12CCF7] text-xs font-semibold tracking-[0.14em] uppercase mb-2">Know the Ecosystem</p>
          <h1 className="font-black uppercase leading-[1.02] text-5xl md:text-7xl tracking-tight" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>
            Find your <span className="text-[#12CCF7]">lane</span>
          </h1>
          <p className="mt-5 max-w-2xl text-neutral-300 leading-relaxed">
            Democracy work is a profession — dozens of kinds of work across five worlds. Each world maps to
            a pillar of democracy itself: parties and campaigns, government, civil society, the fourth estate,
            and the businesses that serve them. Find your lane, then search like you know the place.
          </p>
          <Link to="/Jobs" className="inline-flex items-center gap-2 mt-7 bg-[#12CCF7] text-black font-bold px-5 py-3 rounded-lg hover:opacity-90 transition-opacity">
            Search open jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="max-w-5xl mx-auto px-6 py-16 text-neutral-400">Loading the map…</div>
      ) : (
        <>
          {/* Five Worlds */}
          <div className="max-w-5xl mx-auto px-6 py-14">
            <h2 className="font-black uppercase text-3xl mb-8" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>The five worlds</h2>
            <div className="space-y-8">
              {fam.career_world.map(w => {
                const c = WORLD_COLORS[w.slug] || WORLD_COLORS["world-the-movement"];
                return (
                  <div key={w.slug} className="flex gap-5">
                    <div className={`w-1.5 rounded-full flex-none ${c.bar}`} />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <h3 className="font-black uppercase text-xl" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>{w.name}</h3>
                        {w.democracy_pillar && (
                          <span className="text-[10px] font-semibold tracking-[0.12em] uppercase text-neutral-400 border border-neutral-200 rounded px-2 py-0.5">
                            Pillar: {w.democracy_pillar}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed max-w-3xl">{w.description}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {(employersByWorld[w.slug] || []).map(e => (
                          <span key={e.slug} title={e.description} className="text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 transition-colors rounded-md px-2.5 py-1 cursor-default">
                            {e.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Job Functions */}
          <div className="bg-neutral-50 border-y border-neutral-200">
            <div className="max-w-5xl mx-auto px-6 py-14">
              <h2 className="font-black uppercase text-3xl mb-2" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>
                {fam.job_function.length} ways to do the work
              </h2>
              <p className="text-sm text-neutral-500 mb-8">Every job on the board carries one of these lanes.</p>
              <div className="grid md:grid-cols-2 gap-x-10 gap-y-4">
                {fam.job_function.map(f => (
                  <div key={f.slug} className="border-b border-neutral-200 pb-3">
                    <h3 className="font-bold text-[15px]">{f.name}</h3>
                    <p className="text-[13px] text-neutral-500 mt-0.5">{f.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Climb + Rhythm */}
          <div className="max-w-5xl mx-auto px-6 py-14 grid md:grid-cols-2 gap-12">
            <div>
              <h2 className="font-black uppercase text-2xl mb-5" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>The <span className="text-[#22B370]">climb</span></h2>
              <div className="space-y-2">
                {fam.career_level.map((l, i) => (
                  <div key={l.slug} className="flex items-center gap-3">
                    <div className="bg-black text-white text-xs font-bold px-3 py-2 rounded" style={{ width: `${44 + i * 7}%`, minWidth: "fit-content" }}>{l.name}</div>
                    <span className="text-[11px] text-neutral-400 leading-tight">{l.description}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h2 className="font-black uppercase text-2xl mb-5" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>The <span className="text-[#144fd9]">rhythm</span></h2>
              <p className="text-sm text-neutral-500 mb-4">Political work keeps political time. Every posting tells you which clock it runs on.</p>
              <div className="space-y-2.5">
                {fam.employment_rhythm.map(r => (
                  <div key={r.slug} className="flex gap-3 border-b border-neutral-200 pb-2">
                    <span className="font-bold text-sm w-44 flex-none">{r.name}</span>
                    <span className="text-[13px] text-neutral-500">{r.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Promise */}
          <div className="bg-black text-white px-6 py-12">
            <div className="max-w-5xl mx-auto">
              <p className="font-black uppercase text-2xl md:text-3xl leading-tight" style={{ fontFamily: "Anton, Helvetica, Arial, sans-serif" }}>
                Talent is infrastructure. <span className="text-[#12CCF7]">You are the investment.</span>
              </p>
              <p className="mt-3 text-neutral-400 text-sm max-w-2xl">Every tag in this system exists so the right person finds the right fight faster.</p>
              <Link to="/Jobs" className="inline-flex items-center gap-2 mt-6 bg-[#12CCF7] text-black font-bold px-5 py-3 rounded-lg hover:opacity-90 transition-opacity">
                Power up your search <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
