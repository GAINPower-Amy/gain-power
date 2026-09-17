import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { MapPin, CheckCircle2, Heart, FolderPlus, Check, Calendar, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import RequestIntroDialog from "../directory/RequestIntroDialog";
import ActivitySignals from "../directory/ActivitySignals";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  party_committee: "Party Committee",
  pac_super_pac: "PAC / Super PAC",
  voter_education_registration: "Voter Education & Registration",
  labor_union: "Labor Union",
  candidate_campaign: "Candidate Campaign",
  ballot_measure: "Ballot Measure",
  other: "Other",
};

const TYPE_GRADIENTS = {
  political_consulting: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
  tech_data_vendor: "linear-gradient(135deg, #3b82f6, #0891b2)",
  creative_media_vendor: "linear-gradient(135deg, #ec4899, #e11d48)",
  legal_compliance_accounting: "linear-gradient(135deg, #475569, #1e293b)",
  fundraising_vendor: "linear-gradient(135deg, #10b981, #0d9488)",
  field_organizing_vendor: "linear-gradient(135deg, #f97316, #d97706)",
  training_coaching: "linear-gradient(135deg, #6366f1, #2563eb)",
  nonprofit_advocacy: "linear-gradient(135deg, #14b8a6, #16a34a)",
  party_committee: "linear-gradient(135deg, #2563eb, #4338ca)",
  pac_super_pac: "linear-gradient(135deg, #ef4444, #f97316)",
  voter_education_registration: "linear-gradient(135deg, #06b6d4, #2563eb)",
  labor_union: "linear-gradient(135deg, #d97706, #b91c1c)",
  candidate_campaign: "linear-gradient(135deg, #f43f5e, #ec4899)",
  ballot_measure: "linear-gradient(135deg, #d946ef, #9333ea)",
  coalition_table: "linear-gradient(135deg, #22c55e, #059669)",
  academic_institute: "linear-gradient(135deg, #64748b, #1d4ed8)",
  other: "linear-gradient(135deg, #64748b, #334155)",
};

export default function OrgCard({ org, showDonate = false, onTagClick }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isIntroOpen, setIsIntroOpen] = useState(false);
  const [logoError, setLogoError] = useState(false);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: recommendations = [] } = useQuery({
    queryKey: ["recommendations", org.id, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getOrgRecommendations", { org_id: org.id });
      return response?.data?.results || [];
    },
    enabled: !!org.id,
  });

  const { data: userLists = [] } = useQuery({
    queryKey: ["user-lists", user?.email],
    queryFn: () => base44.entities.SavedList.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const { data: procurementProjects = [] } = useQuery({
    queryKey: ["my-procurement-projects"],
    queryFn: async () => {
      if (!user) return [];
      const response = await base44.functions.invoke("getMyOrganizations", {});
      const orgIds = (response?.data?.organizations || []).map(item => item.organization?.id).filter(Boolean);
      if (orgIds.length === 0) return [];
      const projects = [];
      for (const oId of orgIds) {
        const orgProjects = await base44.entities.ProcurementProject.filter({ org_id: oId, status: "active" });
        projects.push(...orgProjects);
      }
      return projects;
    },
    enabled: !!user
  });

  const addToProjectMutation = useMutation({
    mutationFn: async (projectId) => {
      return base44.entities.ProcurementVendor.create({
        project_id: projectId,
        vendor_org_id: org.id,
        status: "shortlisted"
      });
    },
    onSuccess: () => {
      toast.success("Added to procurement project!");
    }
  });

  const addToListMutation = useMutation({
    mutationFn: async ({ listId, orgId }) => {
      const list = userLists.find((l) => l.id === listId);
      const updatedOrgIds = [...(list.org_ids || []), orgId];
      return base44.entities.SavedList.update(listId, { org_ids: updatedOrgIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      toast.success("Added to list");
    },
  });

  const createAndAddMutation = useMutation({
    mutationFn: async (orgId) => {
      const newList = await base44.entities.SavedList.create({
        user_email: user.email,
        list_name: "Favorites",
        org_ids: [orgId],
        is_default: true,
      });
      return newList;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-lists"] });
      toast.success("Added to Favorites");
    },
  });

  const handleTagClick = (e, tag) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(createPageUrl("Posts") + `?tag=${encodeURIComponent(tag)}`);
  };

  const isInAnyList = userLists.some((list) => list.org_ids?.includes(org.id));

  const handleAddToList = (e, listId) => {
    e.preventDefault();
    e.stopPropagation();
    addToListMutation.mutate({ listId, orgId: org.id });
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      base44.auth.redirectToLogin();
      return;
    }
    const defaultList = userLists.find((l) => l.is_default);
    if (defaultList) {
      if (!defaultList.org_ids?.includes(org.id)) {
        addToListMutation.mutate({ listId: defaultList.id, orgId: org.id });
      }
    } else {
      createAndAddMutation.mutate(org.id);
    }
  };

  const isBoosted = org.boosted_until && new Date(org.boosted_until) > new Date();

  return (
    <div className={`group block bg-white border h-full ${isBoosted ? 'border-amber-400 shadow-md ring-2 ring-amber-400/20' : 'border-slate-200'} rounded-2xl overflow-hidden hover:border-slate-300 hover:shadow-xl transition-all duration-300 flex flex-col relative`}>
      {user && (
        <div className="absolute top-3 left-3 z-20 flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                title={isInAnyList ? "Saved to a list" : "Save to a list"}
                className={`h-8 w-8 p-0 rounded-full border border-black/10 bg-white shadow-md hover:bg-slate-50 ${
                  isInAnyList ? "text-[#144fd9]" : "text-slate-700"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {isInAnyList ? <Check className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem onClick={handleQuickAdd} className="cursor-pointer">
                <FolderPlus className="w-4 h-4 mr-2" />
                {userLists.find((l) => l.is_default) ? "Add to Favorites" : "Create Favorites List"}
              </DropdownMenuItem>
              {userLists.length > 0 && <DropdownMenuSeparator />}
              {userLists
                .filter((l) => !l.is_default)
                .map((list) => (
                  <DropdownMenuItem
                    key={list.id}
                    onClick={(e) => handleAddToList(e, list.id)}
                    disabled={list.org_ids?.includes(org.id)}
                    className="cursor-pointer"
                  >
                    {list.org_ids?.includes(org.id) ? (
                      <Check className="w-4 h-4 mr-2 text-green-600" />
                    ) : (
                      <FolderPlus className="w-4 h-4 mr-2" />
                    )}
                    {list.list_name}
                  </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {procurementProjects.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  variant="ghost"
                  title="Save to a procurement project"
                  className="h-8 w-8 p-0 rounded-full border border-black/10 bg-white shadow-md hover:bg-slate-50 text-slate-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  <FolderPlus className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {procurementProjects.map((p) => (
                  <DropdownMenuItem
                    key={p.id}
                    onClick={(e) => { e.stopPropagation(); addToProjectMutation.mutate(p.id); }}
                    className="cursor-pointer"
                  >
                    <FolderPlus className="w-4 h-4 mr-2" />
                    {p.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      )}

      <Link to={`/org/${org.slug || org.id}`} className="block">
        {/* Cover */}
        <div className="h-28 bg-black/5 relative overflow-hidden">
          {org.cover_image ? (
            <img src={org.cover_image} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: TYPE_GRADIENTS[org.org_type] || TYPE_GRADIENTS.other }}>
              <span className="text-white/20 text-3xl font-black uppercase tracking-wider">{ORG_TYPE_LABELS[org.org_type]?.split(" ")[0] || "ORG"}</span>
            </div>
          )}
          <div className="absolute top-3 right-3 flex gap-2">
            {org.membership_plan && org.membership_plan !== "none" && (
              <span className="text-[10px] font-semibold bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                {org.membership_plan === "large" ? "Premium+" : org.membership_plan === "medium" ? "Premium" : "Member"}
              </span>
            )}
            {org.featured && !isBoosted && (
              <span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                Featured Partner
              </span>
            )}
            {isBoosted && (
              <span className="text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                <Zap className="w-3 h-3 fill-amber-500 text-amber-500" /> Boosted
              </span>
            )}
          </div>
        </div>

        <div className="p-5 pt-0 relative">
          {/* Logo */}
          <div className={`w-16 h-16 rounded-xl border-[3px] border-white shadow-md -mt-8 relative z-10 overflow-hidden flex items-center justify-center ${org.logo ? "bg-white" : "bg-slate-100"}`}>
            {org.logo && !logoError ? (
              <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" onError={() => setLogoError(true)} />
            ) : (
              <span className="text-2xl font-black text-slate-400 uppercase">{org.org_name?.[0]}</span>
            )}
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-base text-slate-900 group-hover:text-[#144fd9] transition-colors line-clamp-2">
                {org.org_name}
              </h3>
              {(org.is_verified || org.verification_status === 'verified') && <CheckCircle2 className="w-4 h-4 text-[#12ccf7] shrink-0" />}
            </div>

            {org.tagline && (
              <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">{org.tagline}</p>
            )}

            {/* Badges section */}
            {(org.women_owned || org.bipoc_owned || org.unionized_workforce || org.hiring_status === 'actively_hiring') && (
              <div className="flex flex-wrap gap-1 mt-2.5">
                {org.hiring_status === 'actively_hiring' && <span className="px-2 py-0.5 bg-[#bffa30]/30 text-green-900 text-[9px] font-bold rounded-sm uppercase tracking-wider">Actively Hiring</span>}
                {org.women_owned && <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[9px] font-bold rounded-sm uppercase tracking-wider">Women-Owned</span>}
                {org.bipoc_owned && <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-[9px] font-bold rounded-sm uppercase tracking-wider">BIPOC-Owned</span>}
                {org.unionized_workforce && <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] font-bold rounded-sm uppercase tracking-wider">Unionized</span>}
              </div>
            )}

            {/* Activity signals */}
            <div className="mt-2.5">
              <ActivitySignals orgId={org.id} />
            </div>

            {recommendations.length > 0 && (
              <div className="mt-2 text-xs font-semibold text-black/55">
                {recommendations.length} GAIN recommendation{recommendations.length !== 1 ? "s" : ""}
                {recommendations.some(r => r.verification_status === "verified") && <span className="ml-2 text-green-700">· verified experience</span>}
              </div>
            )}

            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <Badge variant="outline" className="text-[10px] font-medium border-black/10 text-black/60">
                {ORG_TYPE_LABELS[org.org_type] || org.org_type}
              </Badge>
              {org.primary_location && (
                <span className="flex items-center gap-1 text-[10px] text-black/40">
                  <MapPin className="w-3 h-3" />
                  {org.primary_location}
                </span>
              )}
              {org.remote_only && (
                <span className="text-[10px] text-[#00bf63] font-medium">Remote</span>
              )}
            </div>

            {Array.isArray(org.tags) && org.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {org.tags.slice(0, 5).map((tag) => (
                  <button
                    key={tag}
                    onClick={(e) => handleTagClick(e, tag)}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-black/5 text-black/50 hover:bg-black/10 hover:text-black transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* Buttons for eligible org types */}
      <div className="px-5 pb-4 mt-auto flex flex-col gap-2">
        {showDonate && org.donate_url && org.membership_plan && org.membership_plan !== "none" && (
          <a
            href={org.donate_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-full bg-[#eb00b0] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#eb00b0]/90 transition-colors"
          >
            <Heart className="w-3 h-3" /> Donate
          </a>
        )}
        {org.scheduling_link && org.membership_plan && org.membership_plan !== "none" && (
          <a
            href={org.scheduling_link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-full bg-[#144fd9] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#144fd9]/90 transition-colors"
          >
            <Calendar className="w-3 h-3" /> Schedule Call
          </a>
        )}
        
        {/* Action CTAs */}
        <div className="flex gap-2 w-full mt-1">
          <Link
            to={org.slug ? `/org/${org.slug}` : `/org/${org.id}`}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full border border-black/10 text-black text-xs font-bold uppercase tracking-wider hover:bg-black/5 transition-colors"
          >
            Explore
          </Link>
          {org.org_type && [
            "political_consulting", "tech_data_vendor", "creative_media_vendor", 
            "legal_compliance_accounting", "fundraising_vendor", "field_organizing_vendor", 
            "training_coaching"
          ].includes(org.org_type) ? (
            <button
              onClick={(e) => { e.stopPropagation(); e.preventDefault(); setIsIntroOpen(true); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#eb00b0]/10 text-[#eb00b0] text-xs font-bold uppercase tracking-wider hover:bg-[#eb00b0]/20 transition-colors shadow-sm"
            >
              Request Intro
            </button>
          ) : (
            <Link
              to={createPageUrl("Jobs")}
              onClick={(e) => e.stopPropagation()}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#bffa30]/20 text-black text-xs font-bold uppercase tracking-wider hover:bg-[#bffa30]/40 transition-colors shadow-sm"
            >
              View Jobs
            </Link>
          )}
        </div>
      </div>
      <RequestIntroDialog isOpen={isIntroOpen} onClose={() => setIsIntroOpen(false)} vendor={org} user={user} />
    </div>
  );
}