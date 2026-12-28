import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText, Plus, Clock, CheckCircle2, Users, Send, Eye, Calendar
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { isRfpEditable, rfpStatus } from "@/lib/rfpStatus";


export default function RFPPortal() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) {
        base44.auth.redirectToLogin();
        return;
      }
      const me = await base44.auth.me();
      setUser(me);
    })();
  }, []);

  const { data: myRFPs = [] } = useQuery({
    // Records identify their creator by id; the creator's email is no longer exposed.
    queryKey: ["my-rfps", user?.id],
    queryFn: () => base44.entities.RFP.filter({ created_by_id: user.id }, "-created_date"),
    enabled: !!user,
  });

  const queryClient = useQueryClient();
  const withdraw = useMutation({
    mutationFn: (id) => base44.functions.invoke("submitRfp", { rfp_id: id, action: "withdraw" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-rfps"] });
      toast.success("RFP moved back to drafts");
    },
    onError: (error) => toast.error(error?.response?.data?.error || error.message),
  });
  const handleWithdraw = (rfp) => {
    if (rfp.status === "active" && !confirm("Take this RFP down? Vendors will no longer see it, and it will need approval again before it goes back up.")) return;
    withdraw.mutate(rfp.id);
  };

  const { data: myOrgs = [] } = useQuery({
    queryKey: ["my-orgs", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return (response?.data?.organizations || []).map(item => item.organization).filter(org => org?.status === "approved");
    },
    enabled: !!user,
  });

  const { data: availableRFPs = [] } = useQuery({
    queryKey: ["available-rfps"],
    queryFn: async () => {
      const rfps = await base44.entities.RFP.filter({ status: "active" }, "-created_date");
      return rfps.filter((rfp) => rfp.created_by_id !== user?.id);
    },
    enabled: !!user,
  });

  const { data: myProposals = [] } = useQuery({
    queryKey: ["my-proposals", user?.email],
    queryFn: () => base44.entities.Proposal.filter({ vendor_email: user?.email }, "-created_date"),
    enabled: !!user,
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">RFP Portal</h1>
          <p className="text-black/60 mt-2">
            Create project RFPs and receive proposals from qualified vendors
          </p>
        </div>

        <Tabs defaultValue="my-rfps" className="space-y-6">
          <TabsList>
            <TabsTrigger value="my-rfps">My RFPs ({myRFPs.length})</TabsTrigger>
            <TabsTrigger value="available">Browse RFPs ({availableRFPs.length})</TabsTrigger>
            <TabsTrigger value="proposals">My Proposals ({myProposals.length})</TabsTrigger>
          </TabsList>

          {/* My RFPs */}
          <TabsContent value="my-rfps" className="space-y-6">
            <div className="flex justify-between items-center">
              <p className="text-sm text-black/60">
                RFPs you've created to find vendors
              </p>
              <Button
                onClick={() => navigate(createPageUrl("RFPCreate"))}
                className="bg-black text-white hover:bg-black/80 gap-2"
              >
                <Plus className="w-4 h-4" />
                Create RFP
              </Button>
            </div>

            {myRFPs.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <FileText className="w-12 h-12 mx-auto text-black/20 mb-4" />
                  <h3 className="font-semibold mb-2">No RFPs Yet</h3>
                  <p className="text-sm text-black/60 mb-4">
                    Create your first RFP to broadcast it to relevant vendors
                  </p>
                  <Button onClick={() => navigate(createPageUrl("RFPCreate"))}>
                    Create RFP
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myRFPs.map((rfp) => (
                  <Card key={rfp.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-lg">{rfp.title}</CardTitle>
                            <Badge className={rfpStatus(rfp.status).color}>
                              {rfpStatus(rfp.status).label}
                            </Badge>
                          </div>
                          <p className="text-sm text-black/60 line-clamp-2">
                            {rfp.description}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {rfp.status === "pending_review" && (
                        <p className="text-sm text-black/70 mb-4">GAIN Power is reviewing this RFP. Vendors are notified once it's approved.</p>
                      )}
                      {rfp.status === "changes_requested" && rfp.review_note && (
                        <p className="text-sm text-orange-900 bg-orange-50 rounded-lg p-3 mb-4 whitespace-pre-wrap">{rfp.review_note}</p>
                      )}
                      <div className="flex flex-wrap gap-4 text-sm text-black/60 mb-4">
                        {rfp.deadline && (
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-4 h-4" />
                            Deadline: {new Date(rfp.deadline).toLocaleDateString()}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Send className="w-4 h-4" />
                          {rfp.broadcast_count || 0} vendors notified
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4" />
                          {rfp.proposal_count || 0} proposals
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Link to={createPageUrl("RFPDetail") + `?id=${rfp.id}`}>
                          <Button variant="outline" size="sm" className="gap-2">
                            <Eye className="w-4 h-4" />
                            View Details
                          </Button>
                        </Link>
                        {(rfp.status === "pending_review" || rfp.status === "active") && (
                          <Button variant="outline" size="sm" disabled={withdraw.isPending} onClick={() => handleWithdraw(rfp)}>
                            {rfp.status === "active" ? "Take Down" : "Withdraw to Edit"}
                          </Button>
                        )}
                        {isRfpEditable(rfp.status) && (
                          <Link to={createPageUrl("RFPCreate") + `?id=${rfp.id}`}>
                            <Button size="sm" className="gap-2">
                              Continue Editing
                            </Button>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Available RFPs */}
          <TabsContent value="available" className="space-y-6">
            <p className="text-sm text-black/60">
              Active RFPs looking for vendors like you
            </p>

            {availableRFPs.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <FileText className="w-12 h-12 mx-auto text-black/20 mb-4" />
                  <p className="text-sm text-black/60">
                    No active RFPs at the moment
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {availableRFPs.map((rfp) => {
                  const hasProposal = myProposals.some((p) => p.rfp_id === rfp.id);
                  return (
                    <Card key={rfp.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <CardTitle className="text-lg">{rfp.title}</CardTitle>
                              {hasProposal && (
                                <Badge className="bg-blue-100 text-blue-700">
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  Submitted
                                </Badge>
                              )}
                            </div>
                            {rfp.organization_name && (
                              <p className="text-sm text-black/60 mb-2">
                                by {rfp.organization_name}
                              </p>
                            )}
                            <p className="text-sm text-black/60 line-clamp-2">
                              {rfp.description}
                            </p>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex flex-wrap gap-4 text-sm text-black/60 mb-4">
                          {rfp.budget_range && (
                            <div>Budget: {rfp.budget_range}</div>
                          )}
                          {rfp.deadline && (
                            <div className="flex items-center gap-1.5">
                              <Clock className="w-4 h-4" />
                              Deadline: {new Date(rfp.deadline).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        {rfp.target_services?.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {rfp.target_services.slice(0, 5).map((service) => (
                              <Badge key={service} variant="outline" className="text-xs">
                                {service}
                              </Badge>
                            ))}
                          </div>
                        )}
                        <Link to={createPageUrl("RFPDetail") + `?id=${rfp.id}`}>
                          <Button size="sm" disabled={hasProposal}>
                            {hasProposal ? "Proposal Submitted" : "View & Submit Proposal"}
                          </Button>
                        </Link>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* My Proposals */}
          <TabsContent value="proposals" className="space-y-6">
            <p className="text-sm text-black/60">
              Proposals you've submitted to RFPs
            </p>

            {myProposals.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <FileText className="w-12 h-12 mx-auto text-black/20 mb-4" />
                  <p className="text-sm text-black/60">
                    You haven't submitted any proposals yet
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myProposals.map((proposal) => (
                  <Card key={proposal.id}>
                    <CardHeader>
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-base">Proposal</CardTitle>
                        <Badge className={
                          proposal.status === "awarded" ? "bg-green-100 text-green-700" :
                          proposal.status === "shortlisted" ? "bg-blue-100 text-blue-700" :
                          proposal.status === "declined" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-700"
                        }>
                          {proposal.status.replace("_", " ")}
                        </Badge>
                        {proposal.status === "awarded" && proposal.award_tier && (
                          <Badge className="bg-[#bffa30] text-black border-transparent">{proposal.award_tier}</Badge>
                        )}
                      </div>
                      <p className="text-sm text-black/60">
                        RFP ID: {proposal.rfp_id}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-black/70 mb-4 line-clamp-3">
                        {proposal.cover_letter}
                      </p>
                      <div className="text-xs text-black/50">
                        Submitted {new Date(proposal.created_date).toLocaleDateString()}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}