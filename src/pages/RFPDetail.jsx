import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Calendar, DollarSign, Clock, Building2, Mail, User, Send, CheckCircle2, MessageSquare
} from "lucide-react";
import RFPMessageThread from "../components/rfp/RFPMessageThread";
import { toast } from "sonner";
import RubricView from "@/components/rfp/RubricView";
import ProposalReviewCard from "@/components/rfp/ProposalReviewCard";
import MyScoreCard from "@/components/rfp/MyScoreCard";
import StandardQuestionFields from "@/components/rfp/StandardQuestionFields";
import { questionList, answerMap, questionKey } from "@/lib/standardQuestions";
import { shareContactWithVendors } from "@/lib/rfpContact";

export default function RFPDetail() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const rfpId = urlParams.get("id");

  const [user, setUser] = useState(null);
  const [showProposalForm, setShowProposalForm] = useState(false);
  const [questionAnswers, setQuestionAnswers] = useState({});
  const [proposalData, setProposalData] = useState({
    vendor_org_id: "",
    cover_letter: "",
    proposed_timeline: "",
    proposed_budget: "",
    team_description: "",
    relevant_experience: "",
    approach: "",
  });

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

  const { data: rfp } = useQuery({
    queryKey: ["rfp", rfpId],
    queryFn: async () => {
      const rfps = await base44.entities.RFP.filter({ id: rfpId });
      return rfps[0];
    },
    enabled: !!rfpId,
  });

  const { data: proposals = [] } = useQuery({
    queryKey: ["proposals", rfpId],
    queryFn: () => base44.entities.Proposal.filter({ rfp_id: rfpId }, "-created_date"),
    enabled: !!rfpId && !!user && rfp?.created_by_id === user?.id,
  });

  // Reviewers' scores for this RFP, so the posting organization sees the running result.
  const { data: scores = [] } = useQuery({
    queryKey: ["proposal-scores", rfpId],
    queryFn: () => base44.entities.ProposalScore.filter({ rfp_id: rfpId }),
    enabled: !!rfpId && !!user && rfp?.created_by_id === user?.id,
  });

  const scoresFor = (proposalId) => scores.filter((s) => s.proposal_id === proposalId);

  const averageFor = (proposalId) => {
    const rows = scoresFor(proposalId);
    if (!rows.length) return null;
    const mean = rows.reduce((sum, r) => sum + (Number(r.percentage) || 0), 0) / rows.length;
    return Math.round(mean * 10) / 10;
  };

  const rankedProposals = [...proposals].sort(
    (a, b) => (averageFor(b.id) ?? -1) - (averageFor(a.id) ?? -1)
  );

  // The respondent's standing answers, replayed onto this solicitation's questions.
  const { data: myAnswers = [] } = useQuery({
    queryKey: ["vendor-answers", user?.email],
    queryFn: () => base44.entities.VendorAnswer.filter({ owner_email: user.email }),
    enabled: !!user?.email,
  });

  const questions = questionList(rfp);
  const library = answerMap(myAnswers);
  const reusedKeys = questions.filter((q) => (library[q.key] || "").trim()).map((q) => q.key);
  const answerFor = (key) => questionAnswers[key] ?? library[key] ?? "";
  const displayAnswers = {};
  questions.forEach((q) => {
    displayAnswers[q.key] = answerFor(q.key);
  });

  const saveAnswersToLibrary = async () => {
    const writes = questions
      .filter((q) => answerFor(q.key).trim() && answerFor(q.key) !== (library[q.key] || ""))
      .map((q) => {
        const existing = myAnswers.find((entry) => (entry.question_key || questionKey(entry.question)) === q.key);
        return existing
          ? base44.entities.VendorAnswer.update(existing.id, { answer: answerFor(q.key), question: q.question })
          : base44.entities.VendorAnswer.create({
              owner_email: user.email,
              vendor_org_id: proposalData.vendor_org_id || "",
              question_key: q.key,
              question: q.question,
              answer: answerFor(q.key),
            });
      });
    if (!writes.length) {
      toast.info("Your answers already match your library");
      return;
    }
    await Promise.all(writes);
    toast.success("Saved to your answer library");
  };

  // Normalize rfp into the shape RFPMessageThread expects
  const rfpRequest = rfp ? {
    id: rfp.id,
    project_title: rfp.title,
    requester_email: rfp.contact_email,
    requester_name: rfp.contact_name,
    requester_org: rfp.organization_name,
  } : null;

  const { data: myOrgs = [] } = useQuery({
    queryKey: ["my-orgs", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return (response?.data?.organizations || []).map(item => item.organization).filter(org => org?.status === "approved");
    },
    enabled: !!user && rfp?.created_by_id !== user?.id,
  });

  const { data: myProposal } = useQuery({
    queryKey: ["my-proposal", rfpId, user?.email],
    queryFn: async () => {
      const props = await base44.entities.Proposal.filter({ rfp_id: rfpId, vendor_email: user?.email });
      return props[0];
    },
    enabled: !!rfpId && !!user && rfp?.created_by_id !== user?.id,
  });

  const submitProposal = useMutation({
    mutationFn: async () => {
      if (!proposalData.vendor_org_id || !proposalData.cover_letter) {
        throw new Error("Organization and cover letter are required");
      }

      const selectedOrg = myOrgs.find((o) => o.id === proposalData.vendor_org_id);
      await base44.entities.Proposal.create({
        rfp_id: rfpId,
        // rfp_owner_email is filled in by the server (notifyProposal) from the RFP's creator.
        vendor_org_id: proposalData.vendor_org_id,
        question_answers: questions.map((q) => ({ question: q.question, answer: answerFor(q.key) })),
        vendor_org_name: selectedOrg?.org_name || "",
        vendor_email: user.email,
        vendor_contact_name: user.full_name,
        ...proposalData,
      });

      // The proposal count is recomputed on the server (notifyProposal); vendors can't edit the RFP.
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-proposal"] });
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success("Proposal submitted successfully!");
      setShowProposalForm(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  if (!rfp || !user) return null;

  const isOwner = rfp.created_by_id === user.id;
  const canSubmit = !isOwner && rfp.status === "active" && !myProposal;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <button
          onClick={() => navigate(createPageUrl("RFPPortal"))}
          className="flex items-center gap-2 text-sm text-black/60 hover:text-black mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portal
        </button>

        {/* RFP Details */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{rfp.title}</h1>
                {rfp.organization_name && (
                  <p className="text-black/60 flex items-center gap-2">
                    <Building2 className="w-4 h-4" />
                    {rfp.organization_name}
                  </p>
                )}
              </div>
              <Badge className={
                rfp.status === "active" ? "bg-green-100 text-green-700" :
                rfp.status === "closed" ? "bg-red-100 text-red-700" :
                rfp.status === "awarded" ? "bg-blue-100 text-blue-700" :
                "bg-gray-100 text-gray-700"
              }>
                {rfp.status}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-black/70 whitespace-pre-wrap leading-relaxed">
                {rfp.description}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {rfp.budget_range && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-black/60 mb-1">
                    <DollarSign className="w-4 h-4" />
                    Budget Range
                  </div>
                  <p className="font-medium">{rfp.budget_range}</p>
                </div>
              )}
              {rfp.timeline && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-black/60 mb-1">
                    <Clock className="w-4 h-4" />
                    Timeline
                  </div>
                  <p className="font-medium">{rfp.timeline}</p>
                </div>
              )}
              {rfp.deadline && (
                <div>
                  <div className="flex items-center gap-2 text-sm text-black/60 mb-1">
                    <Calendar className="w-4 h-4" />
                    Proposal Deadline
                  </div>
                  <p className="font-medium">{new Date(rfp.deadline).toLocaleDateString()}</p>
                </div>
              )}
            </div>

            {rfp.requirements && (
              <div>
                <h3 className="font-semibold mb-2">Requirements</h3>
                <p className="text-black/70 whitespace-pre-wrap">{rfp.requirements}</p>
              </div>
            )}

            <RubricView criteria={rfp.rubric_criteria || []} visibility={rfp.rubric_visibility} />

            {rfp.target_services?.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Services Needed</h3>
                <div className="flex flex-wrap gap-2">
                  {rfp.target_services.map((service) => (
                    <Badge key={service} variant="outline">{service}</Badge>
                  ))}
                </div>
              </div>
            )}

            {/* The poster's name and email render only when they chose to share
                them. Non-owners already receive no value for these fields, so
                the block is driven by the choice, not by what arrived. */}
            {(isOwner || shareContactWithVendors(rfp)) && (rfp.contact_name || rfp.contact_email) ? (
              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Contact</h3>
                <div className="space-y-1 text-sm">
                  {rfp.contact_name && (
                    <div className="flex items-center gap-2 text-black/70">
                      <User className="w-4 h-4" />
                      {rfp.contact_name}
                    </div>
                  )}
                  {rfp.contact_email && (
                    <div className="flex items-center gap-2 text-black/70">
                      <Mail className="w-4 h-4" />
                      {rfp.contact_email}
                    </div>
                  )}
                </div>
              </div>
            ) : !isOwner ? (
              <p className="border-t pt-4 text-sm text-black/60">
                The posting organization has chosen not to share contact details. Submit a proposal and they will follow up.
              </p>
            ) : null}
          </CardContent>
        </Card>

        {/* Vendor Actions */}
        {!isOwner && (
          <>
            {myProposal ? (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="py-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-blue-600" />
                    <div>
                      <p className="font-semibold">Proposal Submitted</p>
                      <p className="text-sm text-black/60">
                        You submitted a proposal on {new Date(myProposal.created_date).toLocaleDateString()}
                      </p>
                      <Badge className="mt-2">
                        Status: {myProposal.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                  <MyScoreCard rfp={rfp} proposal={myProposal} />
                </CardContent>
              </Card>
            ) : canSubmit ? (
              <Card>
                <CardHeader>
                  <CardTitle>Submit Proposal</CardTitle>
                </CardHeader>
                <CardContent>
                  {!showProposalForm ? (
                    <Button onClick={() => setShowProposalForm(true)} className="gap-2">
                      <Send className="w-4 h-4" />
                      Submit Your Proposal
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <Label>Select Your Organization *</Label>
                        <select
                          value={proposalData.vendor_org_id}
                          onChange={(e) => setProposalData({ ...proposalData, vendor_org_id: e.target.value })}
                          className="w-full border border-black/10 rounded-md px-3 py-2 text-sm"
                        >
                          <option value="">Choose organization...</option>
                          {myOrgs.map((org) => (
                            <option key={org.id} value={org.id}>{org.org_name}</option>
                          ))}
                        </select>
                      </div>

                      {questions.length > 0 && (
                        <div className="border border-black/10 rounded-lg p-4 space-y-4">
                          <StandardQuestionFields
                            questions={questions}
                            answers={displayAnswers}
                            reusedKeys={reusedKeys}
                            onChange={(key, value) => setQuestionAnswers((prev) => ({ ...prev, [key]: value }))}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={saveAnswersToLibrary}
                          >
                            Save these answers to my library
                          </Button>
                        </div>
                      )}

                      <div>
                        <Label>Cover Letter *</Label>
                        <Textarea
                          value={proposalData.cover_letter}
                          onChange={(e) => setProposalData({ ...proposalData, cover_letter: e.target.value })}
                          placeholder="Introduce your organization and explain why you're the right fit..."
                          rows={5}
                        />
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                          <Label>Proposed Timeline</Label>
                          <Input
                            value={proposalData.proposed_timeline}
                            onChange={(e) => setProposalData({ ...proposalData, proposed_timeline: e.target.value })}
                            placeholder="e.g., 8 weeks"
                          />
                        </div>
                        <div>
                          <Label>Proposed Budget</Label>
                          <Input
                            value={proposalData.proposed_budget}
                            onChange={(e) => setProposalData({ ...proposalData, proposed_budget: e.target.value })}
                            placeholder="e.g., $75,000"
                          />
                        </div>
                      </div>

                      <div>
                        <Label>Team & Qualifications</Label>
                        <Textarea
                          value={proposalData.team_description}
                          onChange={(e) => setProposalData({ ...proposalData, team_description: e.target.value })}
                          placeholder="Describe your team members and their qualifications..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label>Relevant Experience</Label>
                        <Textarea
                          value={proposalData.relevant_experience}
                          onChange={(e) => setProposalData({ ...proposalData, relevant_experience: e.target.value })}
                          placeholder="Highlight past work and case studies..."
                          rows={3}
                        />
                      </div>

                      <div>
                        <Label>Approach & Methodology</Label>
                        <Textarea
                          value={proposalData.approach}
                          onChange={(e) => setProposalData({ ...proposalData, approach: e.target.value })}
                          placeholder="Explain your proposed approach to this project..."
                          rows={4}
                        />
                      </div>

                      <div className="flex gap-3">
                        <Button
                          onClick={() => submitProposal.mutate()}
                          disabled={submitProposal.isPending}
                          className="gap-2"
                        >
                          <Send className="w-4 h-4" />
                          Submit Proposal
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => setShowProposalForm(false)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : null}
          </>
        )}

        {/* Owner View - Proposals */}
        {isOwner && (
          <Card>
            <CardHeader>
              <CardTitle>Proposals Received ({proposals.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {proposals.length === 0 ? (
                <p className="text-sm text-black/60 text-center py-8">
                  No proposals yet
                </p>
              ) : (
                <div className="space-y-4">
                  {rankedProposals.map((proposal, index) => (
                    <ProposalReviewCard
                      key={proposal.id}
                      rfp={rfp}
                      proposal={proposal}
                      scores={scoresFor(proposal.id)}
                      rank={averageFor(proposal.id) != null ? index + 1 : null}
                      user={user}
                      rfpRequest={rfpRequest}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}