import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { base44 } from "@/api/base44Client";

// Owner-only sidebar card on your own profile.
export default function ProfileViewersCard() {
  const { data } = useQuery({
    queryKey: ["profile-viewers"],
    queryFn: async () => (await base44.functions.invoke("getProfileViewers", {})).data,
    staleTime: 60_000,
  });
  const n = data?.unique_viewers ?? 0;
  return (
    <section aria-label="Who viewed your profile" className="bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-base font-bold mb-2 flex items-center gap-2"><Eye className="w-5 h-5 text-slate-500" aria-hidden="true" />Who viewed your profile</h2>
      <p className="text-sm text-slate-600">
        {n === 1 ? "1 member" : `${n} members`} viewed your profile in the last 90 days
        {data?.last_7_days ? `, ${data.last_7_days} this week` : ""}.
      </p>
      <Link to="/ProfileViewers" className="mt-3 inline-block text-sm font-semibold text-[#144fd9] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] rounded">
        See details
      </Link>
    </section>
  );
}
