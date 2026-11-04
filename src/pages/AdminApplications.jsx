import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, X, FileText, ClipboardCheck, AlertTriangle, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const ROLE_LABELS = {
  consultant: "Consultant", freelancer_independent: "Freelancer", campaign_staff: "Campaign Staff", party_staff: "Party Staff",
  nonprofit_staff: "Nonprofit Staff", advocacy_staff: "Advocacy Staff", government_staff: "Government Staff", union_staff: "Union Staff",
  union_leadership: "Union Leadership", trainer: "Trainer", donor: "Donor", activist_volunteer: "Activist/Volunteer",
  student_aspiring: "Student", journalist_press: "Journalist/Press", other: "Other",
};
const PRACTITIONER_LABELS = { full_time: "Full-time practitioner", aspiring: "Aspiring practitioner", activist_volunteer: "Activist / volunteer" };
const SCOPE_LABELS = { domestic_us: "U.S.-wide", specific_states: "Specific states", global_international: "Global" };

const referrerHost = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export default function AdminApplications() {
  const queryClient = useQueryClient();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    base44.auth.me().then(user => {
      if (user?.role !== "admin") {
        base44.auth.redirectToLogin();
      } else {
        setIsAdmin(true);
      }
    });
  }, []);

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["admin-applications"],
    queryFn: async () => {
        const apps = await base44.entities.AccessApplication.filter({ status: "pending" }, "-created_date");
        // Sort Fast-track first, then chronological
        return apps.sort((a, b) => {
            if (a.tier === "Fast-track" && b.tier !== "Fast-track") return -1;
            if (a.tier !== "Fast-track" && b.tier === "Fast-track") return 1;
            return new Date(b.created_date) - new Date(a.created_date);
        });
    },
    enabled: isAdmin,
  });

  const { data: referrers = [] } = useQuery({
    queryKey: ["admin-applications-referrers", applications.map(a => a.referred_by).filter(Boolean)],
    queryFn: async () => {
      const codes = applications.map(a => a.referred_by).filter(Boolean);
      if (!codes.length) return [];
      const res = await Promise.all(codes.map(code => base44.entities.MemberProfile.filter({ referral_code: code })));
      return res.flat();
    },
    enabled: isAdmin && applications.length > 0,
  });

  const processMutation = useMutation({
    mutationFn: async ({ applicationId, action, note }) => {
      if (note) {
          await base44.entities.AccessApplication.update(applicationId, { admin_notes: note });
      }
      const res = await base44.functions.invoke("processAccessApplication", { applicationId, action });
      if (res.data?.error) throw new Error(res.data.error);
      return res.data;
    },
    onSuccess: (_, { action }) => {
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
      toast.success(`Application ${action}d successfully`);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to process application");
    }
  });

  const allowMutation = useMutation({
    mutationFn: async (app) => {
      await base44.entities.GeoAllowlist.create({
        email: app.email,
        full_name: app.full_name || "",
        is_active: true,
      });
      await base44.entities.AccessApplication.update(app.id, { geo_flagged: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-applications"] });
      toast.success("Added to the allowed list — their next application won't be flagged");
    },
    onError: (err) => {
      toast.error(err.message || "Could not add them to the allowed list");
    }
  });

  if (!isAdmin) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Access Applications</h1>
        <p className="text-slate-500 mt-2">Review and approve pending access requests.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
          <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium">No pending applications</h3>
          <p className="text-slate-500">You're all caught up!</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-medium">Applicant</th>
                  <th className="px-6 py-4 font-medium">Role & Org</th>
                  <th className="px-6 py-4 font-medium">NDA</th>
                  <th className="px-6 py-4 font-medium max-w-xs">Why Join</th>
                  <th className="px-6 py-4 font-medium">Source / Referral</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 align-top">
                      <div className="font-medium text-slate-900">{app.full_name}</div>
                      <div className="text-slate-500 text-xs mb-2">{app.email}</div>
                      {app.tier === "Instant" && <span className="bg-[#bffa30]/20 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">Instant</span>}
                      {app.tier === "Fast-track" && <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">Fast-Track</span>}
                      {(!app.tier || app.tier === "Standard") && <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">Standard</span>}
                      {app.geo_flagged && (
                        <span
                          className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide ml-1"
                          title={app.geo_country ? `Applied from ${app.geo_country}, outside the standard regions` : "Applied from outside the standard regions"}
                        >
                          Outside regions{app.geo_country ? ` · ${app.geo_country}` : ""}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-slate-900">{app.current_role || "-"}</div>
                      <div className="text-slate-500">{app.organization || "-"}</div>
                      {app.practitioner_status && (
                        <div className={`text-[10px] font-bold px-2 py-0.5 mt-1.5 rounded-full w-fit uppercase tracking-wide ${app.practitioner_status === "full_time" ? "bg-[#12ccf7]/15 text-[#0b7a94]" : app.practitioner_status === "aspiring" ? "bg-purple-100 text-purple-700" : "bg-amber-100 text-amber-700"}`}>
                          {PRACTITIONER_LABELS[app.practitioner_status]}
                        </div>
                      )}
                      {app.press_pass_requested && (
                        <div className="text-[10px] font-bold px-2 py-0.5 mt-1 rounded-full w-fit uppercase tracking-wide bg-slate-800 text-white" title={app.press_credentials || ""}>
                          Press Pass Request
                        </div>
                      )}
                      {Array.isArray(app.roles) && app.roles.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5 max-w-[180px]">
                          {app.roles.map(r => (
                            <span key={r} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{ROLE_LABELS[r] || r}</span>
                          ))}
                        </div>
                      )}
                      {app.geographic_scope && (
                        <div className="text-[10px] text-slate-400 mt-1">
                          {SCOPE_LABELS[app.geographic_scope]}{app.geographic_scope === "specific_states" && Array.isArray(app.work_states) && app.work_states.length > 0 ? `: ${app.work_states.join(", ")}` : ""}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top">
                      {app.agreed_to_nda ? (
                        <div className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 px-2 py-1 rounded-md w-fit">
                          <ClipboardCheck className="w-3 h-3" /> Signed
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-red-600 bg-red-50 px-2 py-1 rounded-md w-fit">
                          <AlertTriangle className="w-3 h-3" /> Missing
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top max-w-xs">
                      <p className="text-slate-600 line-clamp-3" title={app.why_join}>
                        {app.why_join || "-"}
                      </p>
                      {safeUrl(app.linkedin_url) && (
                        <a href={safeUrl(app.linkedin_url)} target="_blank" rel="noopener noreferrer" className="text-xs text-[#144fd9] underline mt-1 inline-block">Verify identity ↗</a>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top">
                      <div className="text-slate-900">{app.how_heard || "-"}</div>
                      {app.referrer_url && (
                        <div className="text-xs text-slate-500 mt-1" title={app.referrer_url}>
                          Came from {referrerHost(app.referrer_url)}
                        </div>
                      )}
                      {[app.utm_source, app.utm_medium, app.utm_campaign].filter(Boolean).length > 0 && (
                        <div className="text-[10px] text-slate-400 mt-1" title="Campaign tags on the link they arrived on">
                          {[app.utm_source, app.utm_medium, app.utm_campaign].filter(Boolean).join(" · ")}
                        </div>
                      )}
                      {app.referred_by && (
                        <div className="text-xs text-[#144fd9] mt-1 bg-[#144fd9]/10 inline-block px-2 py-0.5 rounded-full">
                          Ref: {app.referred_by} {referrers.find(r => r.referral_code === app.referred_by) ? `(${referrers.find(r => r.referral_code === app.referred_by).full_name})` : ''}
                        </div>
                      )}
                      {app.bypass_code_used && (
                          <div className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 mt-1 rounded-full w-fit">
                              Used code: {app.bypass_code_used}
                          </div>
                      )}
                    </td>
                    <td className="px-6 py-4 align-top text-right whitespace-nowrap">
                      <div className="flex justify-end gap-2 mb-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-green-600 border-green-200 hover:bg-green-50"
                            onClick={() => {
                                const note = window.prompt("Optional note for approval:");
                                if (note !== null) processMutation.mutate({ applicationId: app.id, action: 'approve', note });
                            }}
                            disabled={processMutation.isPending}
                          >
                            {processMutation.isPending && processMutation.variables?.applicationId === app.id && processMutation.variables?.action === 'approve'
                              ? <><span className="w-4 h-4 mr-1 border-2 border-green-600 border-t-transparent rounded-full animate-spin" /> Approving…</>
                              : <><Check className="w-4 h-4 mr-1" /> Approve</>}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                            onClick={() => {
                                const note = window.prompt("Optional note for denial:");
                                if (note !== null) processMutation.mutate({ applicationId: app.id, action: 'deny', note });
                            }}
                            disabled={processMutation.isPending}
                          >
                            {processMutation.isPending && processMutation.variables?.applicationId === app.id && processMutation.variables?.action === 'deny'
                              ? <><span className="w-4 h-4 mr-1 border-2 border-red-600 border-t-transparent rounded-full animate-spin" /> Denying…</>
                              : <><X className="w-4 h-4 mr-1" /> Deny</>}
                          </Button>
                      </div>
                      {(app.domain_triggered || app.bypass_code_used) && (
                          <div className="text-[10px] text-slate-400 mt-1">
                              Triggered by: {app.domain_triggered || app.bypass_code_used}
                          </div>
                      )}
                      {app.geo_flagged && (
                        <button
                          onClick={() => allowMutation.mutate(app)}
                          disabled={allowMutation.isPending}
                          className="text-[11px] font-bold text-amber-700 hover:bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1 mt-1 disabled:opacity-50"
                        >
                          <Globe className="w-3 h-3" /> Allow from abroad
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}