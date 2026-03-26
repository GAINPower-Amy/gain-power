import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, FileText, Settings, Mail, Calendar, DollarSign, Clock, TrendingUp, Users, Star, CheckCircle2, ThumbsUp, XCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createPageUrl } from "../utils";
import RFPResponseDialog from "../components/vendor/RFPResponseDialog";
import RFPMessageThread from "../components/rfp/RFPMessageThread";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import RatingDisplay from "../components/reviews/RatingDisplay";

export default function VendorDashboard() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [responseDialogOpen, setResponseDialogOpen] = useState(false);
  const [selectedRFP, setSelectedRFP] = useState(null);
  const [messagingRFP, setMessagingRFP] = useState(null);

  useEffect(() => {
    const init = async () => {
      const authenticated = await base44.auth.isAuthenticated();
      if (!authenticated) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      setUser(me);
    };
    init();
  }, []);

  // Get user's organizations
  const { data: memberships = [] } = useQuery({
    queryKey: ["user-org-memberships", user?.email],
    queryFn: () => base44.entities.OrgMembership.filter({ user_email: user.email }),
    enabled: !!user,
  });

  const { data: organizations = [] } = useQuery({
    queryKey: ["user-organizations", memberships],
    queryFn: async () => {
      if (memberships.length === 0) return [];
      const orgIds = memberships.map((m) => m.org_id);
      const orgs = await Promise.all(
        orgIds.map((id) => base44.entities.Organization.get(id).catch(() => null))
      );
      return orgs.filter(Boolean);
    },
    enabled: memberships.length > 0,
  });

  // Get RFP requests for selected org
  const { data: rfpRequests = [] } = useQuery({
    queryKey: ["rfp-requests", selectedOrg?.id],
    queryFn: async () => {
      const allRequests = await base44.entities.RFPRequest.list();
      return allRequests.filter((req) => req.vendor_ids?.includes(selectedOrg.id));
    },
    enabled: !!selectedOrg,
  });

  // Get responses submitted by this vendor
  const { data: rfpResponses = [] } = useQuery({
    queryKey: ["rfp-responses", selectedOrg?.id],
    queryFn: () => base44.entities.RFPResponse.filter({ vendor_id: selectedOrg.id }),
    enabled: !!selectedOrg,
  });

  const { data: followers = [] } = useQuery({
    queryKey: ["org-followers", selectedOrg?.id],
    queryFn: () => base44.entities.OrgFollow.filter({ org_id: selectedOrg.id, type: "follow" }),
    enabled: !!selectedOrg,
  });

  const { data: endorsements = [] } = useQuery({
    queryKey: ["org-endorsements", selectedOrg?.id],
    queryFn: () => base44.entities.Review.filter({ org_id: selectedOrg.id, status: "approved" }),
    enabled: !!selectedOrg,
  });

  const { data: pendingEndorsements = [] } = useQuery({
    queryKey: ["pending-endorsements", selectedOrg?.id],
    queryFn: () => base44.entities.Endorsement.filter({ org_id: selectedOrg.id, status: "pending" }, "-created_date"),
    enabled: !!selectedOrg,
  });

  const handleEndorsementAction = async (id, action) => {
    await base44.entities.Endorsement.update(id, { status: action === "approve" ? "approved" : "removed" });
    queryClient.invalidateQueries({ queryKey: ["pending-endorsements", selectedOrg?.id] });
    queryClient.invalidateQueries({ queryKey: ["endorsements", selectedOrg?.id] });
    toast.success(action === "approve" ? "Endorsement approved and published" : "Endorsement declined");
  };

  useEffect(() => {
    if (organizations.length > 0 && !selectedOrg) {
      setSelectedOrg(organizations[0]);
    }
  }, [organizations, selectedOrg]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>No Organizations Found</CardTitle>
            <CardDescription>
              You need to create or be added to an organization to access the vendor dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate(createPageUrl("OrgDashboard"))} className="w-full">
              <Building2 className="w-4 h-4 mr-2" />
              Go to Organizations
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const sortedRFPs = [...rfpRequests].sort((a, b) => 
    new Date(b.sent_at || b.created_date) - new Date(a.sent_at || a.created_date)
  );

  const hasResponded = (rfpId) => {
    return rfpResponses.some((r) => r.rfp_id === rfpId);
  };

  const handleRespondToRFP = (rfp) => {
    setSelectedRFP(rfp);
    setResponseDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Vendor Dashboard</h1>
          <p className="text-black/50">Manage your organization profile and track opportunities</p>
        </div>

        {/* Organization Selector */}
        {organizations.length > 1 && (
          <div className="mb-6">
            <label className="text-sm font-medium mb-2 block">Select Organization</label>
            <select
              value={selectedOrg?.id || ""}
              onChange={(e) => setSelectedOrg(organizations.find((o) => o.id === e.target.value))}
              className="w-full max-w-md px-4 py-2 border border-black/10 rounded-lg focus:outline-none focus:border-black/30"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.org_name}
                </option>
              ))}
            </select>
          </div>
        )}

        {selectedOrg && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="bg-white border border-black/10">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
              <TabsTrigger value="rfps">
                RFP Requests
                {rfpRequests.length > 0 && (
                  <Badge variant="secondary" className="ml-2">{rfpRequests.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="endorsements">
                Endorsements
                {pendingEndorsements.length > 0 && (
                  <Badge variant="secondary" className="ml-2 bg-amber-100 text-amber-700">{pendingEndorsements.length}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="profile">Profile Settings</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-black/50">Total RFPs Received</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">{rfpRequests.length}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-black/50">Membership Tier</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold capitalize">
                      {selectedOrg.membership_plan === "none" ? "Free" : selectedOrg.membership_plan}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm font-medium text-black/50">Profile Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant={selectedOrg.status === "approved" ? "default" : "secondary"}>
                      {selectedOrg.status}
                    </Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="grid sm:grid-cols-2 gap-4">
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/org/${selectedOrg.slug || selectedOrg.id}`)}
                    className="justify-start"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    View Public Profile
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(createPageUrl("OrgEdit") + `?id=${selectedOrg.id}`)}
                    className="justify-start"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Edit Profile Details
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(createPageUrl("OrgPremiumEdit") + `?id=${selectedOrg.id}`)}
                    className="justify-start"
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Manage Services & Tags
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate(createPageUrl("Join"))}
                    className="justify-start"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Upgrade Membership
                  </Button>
                </CardContent>
              </Card>

              {/* Recent RFPs Preview */}
              {sortedRFPs.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Recent RFP Requests</CardTitle>
                    <CardDescription>Latest opportunities from potential clients</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {sortedRFPs.slice(0, 3).map((rfp) => (
                        <div key={rfp.id} className="p-4 border border-black/10 rounded-lg hover:border-black/20 transition-colors">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold">{rfp.project_title}</h4>
                                {hasResponded(rfp.id) && (
                                  <Badge variant="secondary" className="text-xs">Responded</Badge>
                                )}
                              </div>
                              <p className="text-sm text-black/50 line-clamp-2 mb-2">
                                {rfp.project_description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-black/40">
                                <span className="flex items-center gap-1">
                                  <Mail className="w-3 h-3" />
                                  {rfp.requester_name}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {new Date(rfp.sent_at || rfp.created_date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            {!hasResponded(rfp.id) && (
                              <Button
                                size="sm"
                                onClick={() => handleRespondToRFP(rfp)}
                                className="shrink-0"
                              >
                                Respond
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {sortedRFPs.length > 3 && (
                      <Button variant="link" className="mt-4 w-full" onClick={() => document.querySelector('[value="rfps"]').click()}>
                        View All {sortedRFPs.length} RFPs →
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* RFPs Tab */}
            <TabsContent value="rfps" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>All RFP Requests</CardTitle>
                  <CardDescription>
                    Opportunities from clients looking for your services
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {sortedRFPs.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText className="w-12 h-12 text-black/20 mx-auto mb-4" />
                      <p className="text-black/50">No RFP requests yet</p>
                      <p className="text-sm text-black/40 mt-2">
                        When clients send you proposal requests, they'll appear here
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {sortedRFPs.map((rfp) => (
                        <div key={rfp.id} className="p-6 border border-black/10 rounded-lg bg-white">
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold">{rfp.project_title}</h3>
                                {hasResponded(rfp.id) && (
                                  <Badge className="bg-green-100 text-green-700 border-green-200">
                                    Proposal Submitted
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-black/50 mb-3">
                                <span className="flex items-center gap-1">
                                  <Mail className="w-4 h-4" />
                                  {rfp.requester_name}
                                  {rfp.requester_org && ` • ${rfp.requester_org}`}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-4 h-4" />
                                  {new Date(rfp.sent_at || rfp.created_date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">{rfp.status}</Badge>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setMessagingRFP(messagingRFP?.id === rfp.id ? null : rfp)}
                              >
                                <Mail className="w-4 h-4 mr-1" />
                                {messagingRFP?.id === rfp.id ? "Hide Chat" : "Message"}
                              </Button>
                              {!hasResponded(rfp.id) && (
                                <Button
                                  onClick={() => handleRespondToRFP(rfp)}
                                  className="bg-[#144fd9] hover:bg-[#144fd9]/90"
                                >
                                  Submit Proposal
                                </Button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <h4 className="text-sm font-semibold text-black/50 mb-1">Project Description</h4>
                              <p className="text-sm leading-relaxed">{rfp.project_description}</p>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                              {rfp.budget_range && (
                                <div>
                                  <h4 className="text-xs font-semibold text-black/50 mb-1">Budget Range</h4>
                                  <p className="text-sm">{rfp.budget_range}</p>
                                </div>
                              )}
                              {rfp.timeline && (
                                <div>
                                  <h4 className="text-xs font-semibold text-black/50 mb-1">Timeline</h4>
                                  <p className="text-sm">{rfp.timeline}</p>
                                </div>
                              )}
                              {rfp.deadline && (
                                <div>
                                  <h4 className="text-xs font-semibold text-black/50 mb-1">Proposal Deadline</h4>
                                  <p className="text-sm flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {new Date(rfp.deadline).toLocaleDateString()}
                                  </p>
                                </div>
                              )}
                            </div>

                            <div className="pt-3 border-t">
                              <h4 className="text-xs font-semibold text-black/50 mb-1">Contact Information</h4>
                              <a
                                href={`mailto:${rfp.requester_email}?subject=Re: ${rfp.project_title}`}
                                className="text-sm text-[#144fd9] hover:underline"
                              >
                                {rfp.requester_email}
                              </a>
                            </div>
                          </div>

                          {/* Inline message thread */}
                          {messagingRFP?.id === rfp.id && selectedOrg && user && (
                            <div className="mt-4">
                              <RFPMessageThread
                                rfpRequest={rfp}
                                vendorOrgId={selectedOrg.id}
                                vendorOrgName={selectedOrg.org_name}
                                currentUser={user}
                                onClose={() => setMessagingRFP(null)}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics" className="space-y-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium text-black/50 flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Followers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black">{followers.length}</div>
                    <p className="text-xs text-black/30 mt-1">People following your org</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium text-black/50 flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> Endorsements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black">{endorsements.length}</div>
                    <p className="text-xs text-black/30 mt-1">Approved client reviews</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium text-black/50 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> RFPs Received</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black">{rfpRequests.length}</div>
                    <p className="text-xs text-black/30 mt-1">Proposal requests from clients</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs font-medium text-black/50 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5" /> Response Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black">
                      {rfpRequests.length > 0 ? Math.round((rfpResponses.length / rfpRequests.length) * 100) : 0}%
                    </div>
                    <p className="text-xs text-black/30 mt-1">{rfpResponses.length} of {rfpRequests.length} responded</p>
                  </CardContent>
                </Card>
              </div>

              {/* Availability Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Availability Status</CardTitle>
                  <CardDescription>Signal to potential clients whether you're taking new work</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { value: "accepting_clients", label: "✦ Accepting New Clients", cls: "border-[#00bf63] text-[#00bf63] bg-[#00bf63]/5" },
                      { value: "limited_availability", label: "◐ Limited Availability", cls: "border-amber-400 text-amber-700 bg-amber-50" },
                      { value: "at_capacity", label: "✕ At Capacity", cls: "border-red-400 text-red-600 bg-red-50" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        onClick={async () => {
                          const newVal = selectedOrg.availability_status === opt.value ? null : opt.value;
                          await base44.entities.Organization.update(selectedOrg.id, { availability_status: newVal });
                          setSelectedOrg({ ...selectedOrg, availability_status: newVal });
                        }}
                        className={`px-4 py-2 rounded-full text-xs font-semibold border-2 transition-all ${
                          selectedOrg.availability_status === opt.value ? opt.cls : "border-black/10 text-black/40 hover:border-black/30"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-black/40 mt-3">This badge appears on your public profile and in directory listings.</p>
                </CardContent>
              </Card>

              {/* Credential Badges */}
              <Card>
                <CardHeader>
                  <CardTitle>Credential Badges</CardTitle>
                  <CardDescription>Verified identity badges displayed prominently on your profile</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  {selectedOrg.women_owned && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#eb00b0]/10 text-[#eb00b0] border border-[#eb00b0]/20">
                      🏅 Women-Owned
                    </span>
                  )}
                  {selectedOrg.bipoc_owned && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#144fd9]/10 text-[#144fd9] border border-[#144fd9]/20">
                      🏅 BIPOC-Owned
                    </span>
                  )}
                  {selectedOrg.is_verified && (
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[#12ccf7]/10 text-[#12ccf7] border border-[#12ccf7]/20">
                      <CheckCircle2 className="w-4 h-4" /> Verified Organization
                    </span>
                  )}
                  {!selectedOrg.women_owned && !selectedOrg.bipoc_owned && !selectedOrg.is_verified && (
                    <p className="text-sm text-black/40">No credential badges yet. Update your profile to add identity designations, or contact GAIN Power to request verification.</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Endorsements Tab */}
            <TabsContent value="endorsements" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Pending Endorsements</CardTitle>
                  <CardDescription>Review and approve endorsements before they appear publicly on your profile</CardDescription>
                </CardHeader>
                <CardContent>
                  {pendingEndorsements.length === 0 ? (
                    <div className="text-center py-12">
                      <ThumbsUp className="w-10 h-10 text-black/15 mx-auto mb-3" />
                      <p className="text-black/40">No pending endorsements</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingEndorsements.map((e) => (
                        <div key={e.id} className="border border-black/8 rounded-xl p-5">
                          <div className="flex items-start justify-between gap-4 flex-wrap">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <p className="font-semibold text-sm">{e.endorser_name || e.endorser_email}</p>
                                {e.endorser_org && <span className="text-xs text-black/40">{e.endorser_org}</span>}
                                {e.relationship_type && (
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                    e.relationship_type === "paid_client"
                                      ? "bg-green-100 text-green-700"
                                      : "bg-blue-100 text-blue-700"
                                  }`}>
                                    {e.relationship_type === "paid_client" ? "Paid Client" : "Collaborator"}
                                  </span>
                                )}
                              </div>
                              {e.star_rating && (
                                <div className="mb-2">
                                  <RatingDisplay count={1} avgRating={e.star_rating} size="xs" showCount={false} />
                                </div>
                              )}
                              {e.title && <p className="text-sm font-medium text-black/70 mb-1">{e.title}</p>}
                              <p className="text-sm text-black/60 leading-relaxed">{e.endorsement_text}</p>
                              {e.project_type && (
                                <p className="text-xs text-black/30 mt-2">Project: {e.project_type}{e.project_date ? ` · ${e.project_date}` : ""}</p>
                              )}
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleEndorsementAction(e.id, "approve")}>
                                <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleEndorsementAction(e.id, "deny")}>
                                <XCircle className="w-4 h-4 mr-1" /> Decline
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Profile Settings Tab */}
            <TabsContent value="profile"
                className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Profile Management</CardTitle>
                  <CardDescription>
                    Update your organization details, services, and visibility settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 border border-black/10 rounded-lg">
                      <h4 className="font-semibold mb-2">Basic Information</h4>
                      <p className="text-sm text-black/50 mb-4">
                        Edit organization name, tagline, description, and contact details
                      </p>
                      <Button
                        onClick={() => navigate(createPageUrl("OrgEdit") + `?id=${selectedOrg.id}`)}
                        className="w-full"
                      >
                        Edit Basic Info
                      </Button>
                    </div>

                    <div className="p-4 border border-black/10 rounded-lg">
                      <h4 className="font-semibold mb-2">Services & Tags</h4>
                      <p className="text-sm text-black/50 mb-4">
                        Manage your service offerings, specializations, and searchable tags
                      </p>
                      <Button
                        onClick={() => navigate(createPageUrl("OrgPremiumEdit") + `?id=${selectedOrg.id}`)}
                        className="w-full"
                      >
                        Manage Services
                      </Button>
                    </div>

                    <div className="p-4 border border-black/10 rounded-lg">
                      <h4 className="font-semibold mb-2">Media & Branding</h4>
                      <p className="text-sm text-black/50 mb-4">
                        Upload logos, cover images, and showcase your work
                      </p>
                      <Button
                        onClick={() => navigate(createPageUrl("OrgEdit") + `?id=${selectedOrg.id}`)}
                        className="w-full"
                      >
                        Update Media
                      </Button>
                    </div>

                    <div className="p-4 border border-black/10 rounded-lg">
                      <h4 className="font-semibold mb-2">Premium Features</h4>
                      <p className="text-sm text-black/50 mb-4">
                        Unlock advanced features with a membership upgrade
                      </p>
                      <Button
                        onClick={() => navigate(createPageUrl("Join"))}
                        variant="outline"
                        className="w-full"
                      >
                        View Plans
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}

        {/* RFP Response Dialog */}
        {selectedRFP && (
          <RFPResponseDialog
            isOpen={responseDialogOpen}
            onClose={() => {
              setResponseDialogOpen(false);
              setSelectedRFP(null);
            }}
            rfp={selectedRFP}
            vendorOrg={selectedOrg}
          />
        )}
      </div>
    </div>
  );
}