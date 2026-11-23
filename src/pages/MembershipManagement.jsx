import { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useSearchParams } from "react-router-dom";
import IndividualMembershipPanel from "@/components/membership/IndividualMembershipPanel";
import OrgMembershipPanel from "@/components/membership/OrgMembershipPanel";

export default function MembershipManagement() {
  const [user, setUser] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => base44.auth.redirectToLogin());
  }, []);

  const tab = searchParams.get("tab") === "org" ? "org" : "individual";
  const orgId = searchParams.get("org_id");
  const tierParam = searchParams.get("tier");

  const setTab = (next) => {
    const params = new URLSearchParams(searchParams);
    if (next === "org") params.set("tab", "org");
    else {
      params.delete("tab");
      params.delete("org_id");
      params.delete("tier");
    }
    setSearchParams(params, { replace: true });
  };

  const selectOrg = useCallback((id) => {
    setSearchParams((prev) => {
      const params = new URLSearchParams(prev);
      params.set("tab", "org");
      params.set("org_id", id);
      return params;
    }, { replace: true });
  }, [setSearchParams]);

  if (!user) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Membership</h1>
        <p className="text-black/50">Individual and organization plans in one place.</p>
      </div>

      <div className="inline-flex rounded-full border border-black/10 bg-black/[0.02] p-1 mb-10">
        <button
          onClick={() => setTab("individual")}
          className={`px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wide transition-colors ${tab === "individual" ? "bg-black text-white" : "text-black/50 hover:text-black"}`}
        >
          Individual
        </button>
        <button
          onClick={() => setTab("org")}
          className={`px-5 py-2 rounded-full text-sm font-bold uppercase tracking-wide transition-colors ${tab === "org" ? "bg-black text-white" : "text-black/50 hover:text-black"}`}
        >
          Organization / Team
        </button>
      </div>

      {tab === "individual" ? (
        <IndividualMembershipPanel user={user} />
      ) : (
        <OrgMembershipPanel user={user} orgId={orgId} tierParam={tierParam} onSelectOrg={selectOrg} />
      )}
    </div>
  );
}