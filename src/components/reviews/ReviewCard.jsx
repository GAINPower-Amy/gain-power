import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { BadgeCheck, Reply, Calendar, BriefcaseBusiness, Repeat2, UserRoundCheck, ShieldAlert } from "lucide-react";
import { toast } from "sonner";

const RELATIONSHIP_LABELS = {
  paid_client: "Paid client", organization_hired: "Organization hired provider", collaborator: "Collaborator",
  partner: "Partner", subcontractor: "Subcontractor / prime", colleague: "Professional colleague",
  used_product: "Product / platform client", other: "Professional relationship",
};

const CLIENT_TYPE_LABELS = {
  federal_candidate: "Federal campaign", statewide_candidate: "Statewide campaign", state_legislative_candidate: "State legislative campaign",
  local_candidate: "Local campaign", ballot_measure: "Ballot measure", party_committee: "Party committee", pac_super_pac: "PAC / Super PAC",
  independent_expenditure: "Independent expenditure", nonprofit_501c3: "501(c)(3)", nonprofit_501c4: "501(c)(4)", labor_union: "Labor union",
  advocacy_organization: "Advocacy organization", coalition: "Coalition", membership_organization: "Membership organization", other: "Other",
};

export default function ReviewCard({ review, canRespond = false }) {
  const queryClient = useQueryClient();
  const [showResponse, setShowResponse] = useState(false);
  const [responseText, setResponseText] = useState("");

  const respond = useMutation({
    mutationFn: () => base44.functions.invoke("respondToRecommendation", { recommendation_id: review.id, action: "respond", response_text: responseText }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["recommendations"] }); setShowResponse(false); setResponseText(""); toast.success("Response posted."); },
    onError: (e) => toast.error(e.message),
  });

  const dispute = useMutation({
    mutationFn: () => base44.functions.invoke("respondToRecommendation", { recommendation_id: review.id, action: "dispute" }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["recommendations"] }); toast.success("Dispute sent to GAIN for review."); },
    onError: (e) => toast.error(e.message),
  });

  const anonymous = review.visibility === "verified_anonymous";
  const attribution = anonymous ? "Verified GAIN member" : review.public_recommender_name || "GAIN member";
  const attributionDetail = anonymous ? null : [review.public_recommender_title, review.public_recommender_org].filter(Boolean).join(" · ");

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {review.verification_status === "verified" && <Badge className="bg-green-100 text-green-800 border-0 gap-1"><BadgeCheck className="w-3 h-3" /> Verified experience</Badge>}
          {review.relationship_type && <Badge variant="outline">{RELATIONSHIP_LABELS[review.relationship_type] || review.relationship_type}</Badge>}
          {review.client_type && <Badge variant="outline">{CLIENT_TYPE_LABELS[review.client_type] || review.client_type}</Badge>}
          {review.repeat_client && <Badge variant="outline" className="gap-1"><Repeat2 className="w-3 h-3" /> Repeat relationship</Badge>}
          {review.would_serve_as_reference && <Badge variant="outline" className="gap-1"><UserRoundCheck className="w-3 h-3" /> Reference available</Badge>}
        </div>

        {review.headline && <h4 className="font-semibold text-lg mb-2">{review.headline}</h4>}
        <p className="text-sm font-medium text-black/70">{attribution}</p>
        {attributionDetail && <p className="text-xs text-black/45 mt-0.5">{attributionDetail}</p>}

        {(review.project_type || review.project_name || review.cycle_year || review.project_date || review.region) && (
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-black/55 mt-3">
            {(review.project_type || review.project_name) && <span className="flex items-center gap-1.5"><BriefcaseBusiness className="w-3.5 h-3.5" />{review.project_type || review.project_name}</span>}
            {(review.cycle_year || review.project_date) && <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{review.cycle_year || review.project_date}</span>}
            {review.region && <span>{review.region}</span>}
          </div>
        )}

        {review.service_category_slugs?.length > 0 && <div className="flex flex-wrap gap-1.5 mt-3">{review.service_category_slugs.map((s) => <Badge key={s} variant="secondary" className="text-[10px]">{s.replace(/[-_]/g, " ")}</Badge>)}</div>}
        {review.strength_tags?.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{review.strength_tags.map((s) => <span key={s} className="text-[10px] px-2 py-1 rounded-full bg-blue-50 text-blue-800">Client mentions: {s}</span>)}</div>}

        <p className="text-black/75 leading-relaxed mt-4 whitespace-pre-wrap">{review.recommendation_text}</p>

        {review.response_text && <div className="bg-slate-50 rounded-lg p-4 mt-5 border-l-4 border-[#12ccf7]"><div className="flex items-center gap-2 text-sm font-semibold mb-2"><Reply className="w-4 h-4" /> Response from provider</div><p className="text-sm text-black/70 leading-relaxed">{review.response_text}</p></div>}

        {canRespond && <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-black/5">
          {!review.response_text && <button onClick={() => setShowResponse(!showResponse)} className="flex items-center gap-1.5 text-sm text-[#144fd9] hover:underline"><Reply className="w-4 h-4" /> Respond</button>}
          <button disabled={review.dispute_status === "open" || dispute.isPending} onClick={() => dispute.mutate()} className="flex items-center gap-1.5 text-sm text-black/50 hover:text-black disabled:opacity-50"><ShieldAlert className="w-4 h-4" />{review.dispute_status === "open" ? "Dispute under review" : "Dispute factual issue"}</button>
        </div>}

        {showResponse && <div className="mt-4 space-y-3"><Textarea value={responseText} onChange={(e) => setResponseText(e.target.value)} placeholder="Add professional context or a response…" rows={3}/><div className="flex gap-2"><Button size="sm" onClick={() => respond.mutate()} disabled={!responseText.trim() || respond.isPending}>Post Response</Button><Button size="sm" variant="outline" onClick={() => setShowResponse(false)}>Cancel</Button></div></div>}
      </CardContent>
    </Card>
  );
}
