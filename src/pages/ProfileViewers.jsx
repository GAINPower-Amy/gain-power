import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Eye, Lock, User } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageMeta from "@/components/shared/PageMeta";
import VerifiedBadge from "@/components/members/VerifiedBadge";

function when(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ProfileViewers() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["profile-viewers"],
    queryFn: async () => (await base44.functions.invoke("getProfileViewers", {})).data,
  });

  return (
    <main className="max-w-2xl mx-auto px-4 py-8">
      <PageMeta title="Who viewed your profile" />
      <h1 className="text-2xl font-bold flex items-center gap-2"><Eye className="w-6 h-6" aria-hidden="true" />Who viewed your profile</h1>
      <p className="text-sm text-slate-600 mt-1">Signed-in members who opened your profile in the last 90 days. GAIN Power staff reviewing profiles are not counted.</p>

      {isLoading && <p className="mt-8 text-slate-500" role="status">Loading…</p>}
      {error && <p className="mt-8 text-red-700" role="alert">We couldn't load this right now. Please try again.</p>}

      {data && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Members, last 90 days</dt>
              <dd className="text-2xl font-bold mt-1">{data.unique_viewers}</dd>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">This week</dt>
              <dd className="text-2xl font-bold mt-1">{data.last_7_days}</dd>
            </div>
          </dl>

          {!data.can_see_names && data.reason === "plan" && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold flex items-center gap-2"><Lock className="w-4 h-4" aria-hidden="true" />Names are part of the Professional plan.</p>
              <p className="text-slate-600 mt-1">Professional members can see who viewed them, as far as each viewer's own privacy setting allows.</p>
              <Link to="/Pricing" className="mt-2 inline-block font-semibold text-[#144fd9] hover:underline">See plans</Link>
            </div>
          )}
          {!data.can_see_names && data.reason === "private" && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold">You're browsing privately.</p>
              <p className="text-slate-600 mt-1">While others can't see you, you can't see who viewed you. Change this in <Link to="/UserSettings" className="font-semibold text-[#144fd9] hover:underline">Settings</Link>.</p>
            </div>
          )}

          {data.can_see_names && (
            data.viewers.length === 0 ? (
              <p className="mt-8 text-slate-500">No one has viewed your profile yet in this period.</p>
            ) : (
              <ul className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {data.viewers.map((v, i) => (
                  <li key={i} className="flex items-center gap-3 p-4">
                    {v.headshot ? (
                      <img src={v.headshot} alt="" className="w-10 h-10 rounded-full object-cover" />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center" aria-hidden="true">
                        {v.mode === "private" ? <Lock className="w-4 h-4 text-slate-400" /> : <User className="w-4 h-4 text-slate-400" />}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      {v.mode === "name" ? (
                        <Link to={v.profile_path} className="font-semibold hover:underline inline-flex items-center gap-1">
                          {v.name}{v.verified && <VerifiedBadge />}
                        </Link>
                      ) : (
                        <p className="font-semibold text-slate-700">{v.headline}</p>
                      )}
                      {v.mode === "name" && v.headline && <p className="text-sm text-slate-600 truncate">{v.headline}</p>}
                      {v.mode === "limited" && <p className="text-xs text-slate-500">Shows role and organization only</p>}
                    </div>
                    <p className="text-xs text-slate-500 shrink-0 text-right">{when(v.last_viewed_at)}{v.days > 1 ? <><br />{v.days} days</> : null}</p>
                  </li>
                ))}
              </ul>
            )
          )}
          <p className="mt-6 text-xs text-slate-500">Control how you appear when you view others in <Link to="/UserSettings" className="text-[#144fd9] hover:underline">Settings</Link>.</p>
        </>
      )}
    </main>
  );
}
