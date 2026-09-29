import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Star, MessageSquarePlus, Copy, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import moment from "moment";

const PRESET_ENDORSEMENTS = [
  "Communication", "Leadership", "Teamwork", "Problem Solving", 
  "Project Management", "Strategic Planning", "Adaptability", "Work Ethic"
];

export default function ProfileReviews({ profile, currentUser, myProfile, isOwnProfile }) {
  const queryClient = useQueryClient();
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("action") === "review" && !isOwnProfile && currentUser) {
      setShowReviewModal(true);
    }
  }, [isOwnProfile, currentUser]);
  
  const [rating, setRating] = useState(5);
  const [feedback, setFeedback] = useState("");
  const [selectedEndorsements, setSelectedEndorsements] = useState([]);
  
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["profile-reviews", profile?.user_email],
    queryFn: () => base44.entities.ProfileReview.filter({ target_email: profile.user_email, status: "approved" }, "-created_date"),
    enabled: !!profile?.user_email
  });

  const handleSubmitReview = async () => {
    if (!feedback.trim()) {
      toast.error("Feedback is required.");
      return;
    }
    try {
      await base44.entities.ProfileReview.create({
        target_email: profile.user_email,
        target_name: profile.full_name,
        reviewer_email: currentUser.email,
        reviewer_name: myProfile?.full_name || currentUser.full_name,
        reviewer_headshot: myProfile?.headshot || "",
        reviewer_title: myProfile?.current_title || "",
        rating,
        feedback_text: feedback,
        endorsement_tags: selectedEndorsements,
      });
      toast.success("Review submitted successfully!");
      setShowReviewModal(false);
      setFeedback("");
      setSelectedEndorsements([]);
      setRating(5);
      queryClient.invalidateQueries(["profile-reviews", profile.user_email]);
    } catch (err) {
      toast.error("Failed to submit review.");
    }
  };

  const copyReviewLink = () => {
    const link = `${window.location.origin}/profile/${profile.slug || profile.id}?action=review`;
    navigator.clipboard.writeText(link);
    toast.success("Review link copied to clipboard!");
  };

  if (isLoading) return <div className="animate-pulse h-32 bg-slate-100 rounded-xl"></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Star className="w-5 h-5 text-amber-400 fill-amber-400" /> 
          Peer Reviews & Feedback ({reviews.length})
        </h2>
        {isOwnProfile ? (
          <Dialog open={showRequestModal} onOpenChange={setShowRequestModal}>
            <DialogTrigger asChild>
              <Button variant="outline" className="rounded-full border-[#144fd9] text-[#144fd9] hover:bg-[#144fd9]/10">
                <Send className="w-4 h-4 mr-2" /> Request Review
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Request a Peer Review</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <p className="text-sm text-slate-600">
                  Share this link with colleagues, managers, or connections to request feedback on your profile and resume.
                </p>
                <div className="flex items-center gap-2">
                  <Input readOnly value={`${window.location.origin}/profile/${profile.slug || profile.id}?action=review`} />
                  <Button onClick={copyReviewLink} className="shrink-0 bg-black text-white hover:bg-black/80">
                    <Copy className="w-4 h-4 mr-2" /> Copy
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ) : currentUser ? (
          <Dialog open={showReviewModal} onOpenChange={setShowReviewModal}>
            <DialogTrigger asChild>
              <Button className="rounded-full bg-[#144fd9] text-white hover:bg-[#144fd9]/90">
                <MessageSquarePlus className="w-4 h-4 mr-2" /> Leave a Review
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Review {profile.full_name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div>
                  <label className="text-sm font-semibold mb-1 block">Rating</label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button 
                        key={star} 
                        onClick={() => setRating(star)}
                        className="p-1 transition-colors"
                      >
                        <Star className={`w-8 h-8 ${rating >= star ? "text-amber-400 fill-amber-400" : "text-slate-300"}`} />
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-semibold mb-1 block">Feedback</label>
                  <Textarea 
                    rows={4} 
                    placeholder="Share your experience working with this person..." 
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold mb-1 block">Endorsements (Select up to 3)</label>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_ENDORSEMENTS.map(skill => {
                      const isSelected = selectedEndorsements.includes(skill);
                      return (
                        <button
                          key={skill}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedEndorsements(selectedEndorsements.filter(s => s !== skill));
                            } else if (selectedEndorsements.length < 3) {
                              setSelectedEndorsements([...selectedEndorsements, skill]);
                            }
                          }}
                          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                            isSelected ? "bg-amber-100 border-amber-300 text-amber-800 font-semibold" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {skill}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button onClick={handleSubmitReview} className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full px-6">
                    Submit Review
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        ) : null}
      </div>

      {reviews.length === 0 ? (
        <div className="text-center py-8 bg-slate-50 rounded-xl border border-slate-100">
          <MessageSquarePlus className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-slate-500 text-sm">No reviews yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map(review => (
            <div key={review.id} className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden shrink-0">
                    {review.reviewer_headshot ? (
                      <img src={review.reviewer_headshot} alt={review.reviewer_name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-bold text-slate-400">
                        {review.reviewer_name?.[0]}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-sm">{review.reviewer_name}</div>
                    <div className="text-xs text-slate-500">{review.reviewer_title}</div>
                  </div>
                </div>
                <div className="text-xs text-slate-400">
                  {moment(review.created_date).fromNow()}
                </div>
              </div>
              
              <div className="flex gap-0.5 mb-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <Star key={star} className={`w-3.5 h-3.5 ${review.rating >= star ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                ))}
              </div>
              
              <p className="text-sm text-slate-700 leading-relaxed mb-3">
                "{review.feedback_text}"
              </p>
              
              {review.endorsement_tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {review.endorsement_tags.map(skill => (
                    <Badge key={skill} variant="secondary" className="text-[10px] bg-slate-100 text-slate-600 hover:bg-slate-200">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}