import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Star, MessageSquarePlus, FileText, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function ProfileReviewsSection({ profile, currentUser, currentUserProfile, isOwnProfile }) {
  const queryClient = useQueryClient();
  
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  
  // Approved recommendations shown publicly on this profile
  const { data: reviews = [] } = useQuery({
    queryKey: ["profile-reviews", profile?.user_email],
    queryFn: () => base44.entities.ProfileReview.filter({ target_email: profile?.user_email, status: "approved" }, "-created_date"),
    enabled: !!profile?.user_email
  });

  // Pending requests that THIS user (profile) needs to fill out for others
  // Only show if isOwnProfile
  const { data: pendingRequests = [] } = useQuery({
    queryKey: ["profile-review-requests", currentUser?.email],
    queryFn: () => base44.entities.ProfileReview.filter({ reviewer_email: currentUser?.email, status: "requested" }, "-created_date"),
    enabled: !!currentUser?.email && isOwnProfile
  });

  // Recommendations submitted to THIS user, awaiting their approval
  const { data: pendingApproval = [] } = useQuery({
    queryKey: ["profile-reviews-pending-approval", currentUser?.email],
    queryFn: () => base44.entities.ProfileReview.filter({ target_email: currentUser?.email, status: "completed" }, "-created_date"),
    enabled: !!currentUser?.email && isOwnProfile
  });

  const handleApproveReview = async (id) => {
    try {
      await base44.entities.ProfileReview.update(id, { status: "approved" });
      toast.success("Recommendation approved — now visible on your profile!");
      queryClient.invalidateQueries({ queryKey: ["profile-reviews-pending-approval"] });
      queryClient.invalidateQueries({ queryKey: ["profile-reviews"] });
    } catch (e) {
      toast.error("Failed to approve.");
    }
  };

  const handleDeclineReview = async (id) => {
    try {
      await base44.entities.ProfileReview.update(id, { status: "rejected" });
      toast.success("Recommendation declined.");
      queryClient.invalidateQueries({ queryKey: ["profile-reviews-pending-approval"] });
    } catch (e) {
      toast.error("Failed to decline.");
    }
  };

  // State for Review Form
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    feedback_text: "",
    endorsement_tags: "",
  });
  const [reviewTarget, setReviewTarget] = useState(null); // the request object if fulfilling a request

  // State for Request Form
  const [requestForm, setRequestForm] = useState({
    review_type: "profile",
    request_message: "",
  });

  const handleRequestReview = async () => {
    if (!currentUser) return;
    try {
      await base44.entities.ProfileReview.create({
        target_email: currentUser.email,
        target_name: currentUser.full_name,
        reviewer_email: profile.user_email,
        reviewer_name: profile.full_name,
        reviewer_headshot: profile.headshot,
        reviewer_title: profile.current_title,
        status: "requested",
        review_type: requestForm.review_type,
        request_message: requestForm.request_message,
        resume_url: requestForm.review_type === "resume" ? currentUserProfile?.resume_url : null,
      });
      toast.success(`Review request sent to ${profile.full_name}!`);
      setShowRequestModal(false);
    } catch (e) {
      toast.error("Failed to send request.");
    }
  };

  const handleSubmitReview = async () => {
    if (!currentUser) return;
    if (!reviewForm.feedback_text) return toast.error("Feedback is required.");

    const tags = reviewForm.endorsement_tags.split(",").map(t => t.trim()).filter(Boolean);

    try {
      if (reviewTarget) {
        // Fulfilling a request
        await base44.entities.ProfileReview.update(reviewTarget.id, {
          status: "completed",
          feedback_text: reviewForm.feedback_text,
          rating: reviewForm.rating,
          endorsement_tags: tags,
          reviewer_headshot: currentUserProfile?.headshot || "",
          reviewer_title: currentUserProfile?.current_title || "",
        });
        toast.success("Recommendation submitted! It will appear on their profile once they approve it.");
        queryClient.invalidateQueries({ queryKey: ["profile-review-requests"] });
      } else {
        // Direct review of THIS profile
        await base44.entities.ProfileReview.create({
          target_email: profile.user_email,
          target_name: profile.full_name,
          reviewer_email: currentUser.email,
          reviewer_name: currentUser.full_name,
          reviewer_headshot: currentUserProfile?.headshot || "",
          reviewer_title: currentUserProfile?.current_title || "",
          status: "completed",
          review_type: "profile",
          feedback_text: reviewForm.feedback_text,
          rating: reviewForm.rating,
          endorsement_tags: tags,
        });
        toast.success("Recommendation submitted! It will appear on their profile once they approve it.");
        queryClient.invalidateQueries({ queryKey: ["profile-reviews"] });
      }
      setShowReviewModal(false);
      setReviewTarget(null);
      setReviewForm({ rating: 5, feedback_text: "", endorsement_tags: "" });
    } catch (e) {
      toast.error("Failed to submit review.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Recommendations</h2>
        {!isOwnProfile && currentUser && (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowRequestModal(true)}>
              Request Recommendation
            </Button>
            <Button size="sm" onClick={() => { setReviewTarget(null); setShowReviewModal(true); }}>
              Write a Recommendation
            </Button>
          </div>
        )}
      </div>

      {isOwnProfile && pendingRequests.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4" /> Pending Requests for You to Review
          </h3>
          <div className="space-y-3">
            {pendingRequests.map(req => (
              <div key={req.id} className="bg-white rounded-lg p-4 border border-amber-100 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-900">{req.target_name} requested a {req.review_type} review.</p>
                  {req.request_message && <p className="text-sm text-slate-600 mt-1 italic">"{req.request_message}"</p>}
                  {req.review_type === 'resume' && req.resume_url && (
                    <a href={req.resume_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline mt-2 bg-blue-50 px-2 py-1 rounded">
                      <FileText className="w-4 h-4" /> View Resume
                    </a>
                  )}
                </div>
                <Button size="sm" onClick={() => { setReviewTarget(req); setShowReviewModal(true); }} className="shrink-0">
                  Write Review
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {isOwnProfile && pendingApproval.length > 0 && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-emerald-900 mb-3 flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4" /> Recommendations Awaiting Your Approval
          </h3>
          <div className="space-y-3">
            {pendingApproval.map(req => (
              <div key={req.id} className="bg-white rounded-lg p-4 border border-emerald-100">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-200 shrink-0">
                    {req.reviewer_headshot ? (
                      <img src={req.reviewer_headshot} alt={req.reviewer_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-slate-400 text-sm">
                        {req.reviewer_name?.[0]}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-sm text-slate-900">{req.reviewer_name}</p>
                    <p className="text-xs text-slate-500">{req.reviewer_title}</p>
                  </div>
                </div>
                {req.rating > 0 && (
                  <div className="flex text-yellow-400 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-3.5 h-3.5 ${i < req.rating ? "fill-current" : "text-slate-300"}`} />
                    ))}
                  </div>
                )}
                <p className="text-sm text-slate-700 whitespace-pre-wrap mb-3">"{req.feedback_text}"</p>
                {req.endorsement_tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {req.endorsement_tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="bg-blue-50 text-blue-700 border border-blue-100">{tag}</Badge>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleApproveReview(req.id)} className="bg-[#00bf63] hover:bg-[#00bf63]/90 text-white">Approve &amp; Publish</Button>
                  <Button size="sm" variant="outline" onClick={() => handleDeclineReview(req.id)}>Decline</Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-slate-500 text-sm">No recommendations yet.</p>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="bg-slate-50 rounded-xl p-5 border border-slate-100">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-200 shrink-0">
                    {review.reviewer_headshot ? (
                      <img src={review.reviewer_headshot} alt={review.reviewer_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                        {review.reviewer_name?.[0]}
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{review.reviewer_name}</p>
                    <p className="text-xs text-slate-500">{review.reviewer_title}</p>
                  </div>
                </div>
                <div className="flex text-yellow-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? "fill-current" : "text-slate-300"}`} />
                  ))}
                </div>
              </div>
              
              <div className="mb-3">
                <Badge variant="outline" className="mb-2 mr-2 bg-white text-slate-700">{review.review_type === 'resume' ? '📄 Resume Review' : '👤 Profile Review'}</Badge>
                {review.endorsement_tags?.map(tag => (
                  <Badge key={tag} variant="secondary" className="mr-2 mb-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100">{tag}</Badge>
                ))}
              </div>
              
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">"{review.feedback_text}"</p>
            </div>
          ))
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">
                {reviewTarget ? `Review ${reviewTarget.target_name}'s ${reviewTarget.review_type}` : `Review ${profile.full_name}`}
              </h2>
              <button onClick={() => { setShowReviewModal(false); setReviewTarget(null); }} className="p-1 hover:bg-slate-100 rounded-md">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label>Rating</Label>
                <div className="flex gap-1 mt-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <button key={i} onClick={() => setReviewForm(prev => ({ ...prev, rating: i + 1 }))} className="p-1 hover:scale-110 transition-transform">
                      <Star className={`w-6 h-6 ${i < reviewForm.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-300"}`} />
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <Label>Feedback</Label>
                <Textarea 
                  rows={4} 
                  className="mt-1" 
                  placeholder="Share your thoughts on their skills, experience, and professionalism..."
                  value={reviewForm.feedback_text}
                  onChange={e => setReviewForm(prev => ({ ...prev, feedback_text: e.target.value }))}
                />
              </div>

              <div>
                <Label>Endorsement Tags (comma separated)</Label>
                <Input 
                  className="mt-1" 
                  placeholder="e.g. Leadership, Field Organizing, Data Analytics"
                  value={reviewForm.endorsement_tags}
                  onChange={e => setReviewForm(prev => ({ ...prev, endorsement_tags: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => { setShowReviewModal(false); setReviewTarget(null); }}>Cancel</Button>
                <Button onClick={handleSubmitReview}>Submit Review</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg">Request Review from {profile.full_name.split(" ")[0]}</h2>
              <button onClick={() => setShowRequestModal(false)} className="p-1 hover:bg-slate-100 rounded-md">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label>What would you like them to review?</Label>
                <select 
                  className="w-full mt-1 border border-slate-200 rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={requestForm.review_type}
                  onChange={e => setRequestForm(prev => ({ ...prev, review_type: e.target.value }))}
                >
                  <option value="profile">My GAIN Power Profile</option>
                  <option value="resume">My Resume</option>
                </select>
                {requestForm.review_type === 'resume' && (!currentUserProfile?.resume_url) && (
                  <p className="text-red-500 text-xs mt-1">You haven't uploaded a resume to your profile yet! Go to your profile settings to upload one first.</p>
                )}
              </div>
              
              <div>
                <Label>Personal Message (optional)</Label>
                <Textarea 
                  rows={3} 
                  className="mt-1" 
                  placeholder="Hi! I'd love to get your feedback on my profile..."
                  value={requestForm.request_message}
                  onChange={e => setRequestForm(prev => ({ ...prev, request_message: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowRequestModal(false)}>Cancel</Button>
                <Button 
                  onClick={handleRequestReview} 
                  disabled={requestForm.review_type === 'resume' && !currentUserProfile?.resume_url}
                >
                  Send Request
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}