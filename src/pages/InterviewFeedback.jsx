import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star } from "lucide-react";

const CATEGORIES = [
  { key: "technical_skills", label: "Technical Skills" },
  { key: "communication", label: "Communication" },
  { key: "cultural_fit", label: "Cultural Fit" }
];

function StarRating({ value, onChange, label }) {
  return (
    <div>
      <label className="text-sm font-semibold mb-2 block">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => onChange(star)}
            className="p-2 hover:bg-black/5 rounded transition-colors"
            title={`${star} stars`}
          >
            <Star
              className={`w-5 h-5 ${
                star <= value ? "fill-amber-400 text-amber-400" : "text-black/20"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function InterviewFeedback() {
  const [user, setUser] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [rating, setRating] = useState(0);
  const [technicalSkills, setTechnicalSkills] = useState(0);
  const [communication, setCommunication] = useState(0);
  const [culturalFit, setCulturalFit] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [recommendation, setRecommendation] = useState("maybe");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    loadInterviews();
  }, []);

  const loadInterviews = async () => {
    const me = await base44.auth.me();
    setUser(me);

    // Restrict the feedback workspace to interviews owned by organizations
    // managed by this permanent GAIN identity.
    const response = await base44.functions.invoke("getMyOrganizations", {});
    const authorizedOrgIds = new Set((response?.data?.organizations || []).map(item => item.organization?.id).filter(Boolean));
    const allInterviews = await base44.entities.Interview.filter(
      { status: "scheduled" },
      "-scheduled_date",
      50
    );
    setInterviews(allInterviews.filter((interview) => authorizedOrgIds.has(interview.org_id)));
  };

  const handleSubmit = async () => {
    if (!selectedInterview || rating === 0) {
      alert("Please select an interview and provide an overall rating");
      return;
    }

    setLoading(true);

    await base44.entities.InterviewFeedback.create({
      interview_id: selectedInterview.id,
      job_application_id: selectedInterview.job_application_id,
      org_id: selectedInterview.org_id,
      candidate_name: selectedInterview.candidate_name,
      position: selectedInterview.job_title || "Position",
      interviewer_email: user.email,
      rating,
      technical_skills: technicalSkills,
      communication,
      cultural_fit: culturalFit,
      feedback,
      recommendation
    });

    setLoading(false);
    setSubmitted(true);

    // Reset form
    setTimeout(() => {
      setSelectedInterview(null);
      setRating(0);
      setTechnicalSkills(0);
      setCommunication(0);
      setCulturalFit(0);
      setFeedback("");
      setRecommendation("maybe");
      setSubmitted(false);
      loadInterviews();
    }, 2000);
  };

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-4xl mb-4">✅</div>
        <h2 className="text-2xl font-bold mb-2">Feedback Submitted</h2>
        <p className="text-black/50">Thank you for providing your interview feedback.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Interview Feedback</h1>
        <p className="text-black/50 text-sm">Share your feedback on recent interviews</p>
      </div>

      <div className="space-y-6 bg-white border rounded-xl p-6">
        {/* Interview Selection */}
        <div>
          <label className="text-sm font-semibold mb-2 block">Select Interview</label>
          <select
            value={selectedInterview?.id || ""}
            onChange={(e) => setSelectedInterview(interviews.find(i => i.id === e.target.value))}
            className="w-full border rounded-lg px-3 py-2 text-sm"
          >
            <option value="">Choose an interview...</option>
            {interviews.map(interview => (
              <option key={interview.id} value={interview.id}>
                {interview.candidate_name} - {new Date(interview.scheduled_date).toLocaleDateString()}
              </option>
            ))}
          </select>
        </div>

        {selectedInterview && (
          <>
            {/* Interview Details */}
            <div className="bg-slate-50 rounded-lg p-4 space-y-2">
              <div>
                <p className="text-xs text-black/50">Candidate</p>
                <p className="font-semibold text-sm">{selectedInterview.candidate_name}</p>
              </div>
              <div>
                <p className="text-xs text-black/50">Scheduled</p>
                <p className="text-sm">
                  {new Date(selectedInterview.scheduled_date).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Overall Rating */}
            <StarRating
              value={rating}
              onChange={setRating}
              label="Overall Rating"
            />

            {/* Detailed Ratings */}
            <div className="space-y-4 border-t pt-4">
              {CATEGORIES.map(cat => (
                <StarRating
                  key={cat.key}
                  value={cat.key === "technical_skills" ? technicalSkills : cat.key === "communication" ? communication : culturalFit}
                  onChange={(val) => {
                    if (cat.key === "technical_skills") setTechnicalSkills(val);
                    else if (cat.key === "communication") setCommunication(val);
                    else setCulturalFit(val);
                  }}
                  label={cat.label}
                />
              ))}
            </div>

            {/* Recommendation */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Recommendation</label>
              <div className="flex gap-2 flex-wrap">
                {[
                  { value: "strong_yes", label: "Strong Yes" },
                  { value: "yes", label: "Yes" },
                  { value: "maybe", label: "Maybe" },
                  { value: "no", label: "No" }
                ].map(rec => (
                  <button
                    key={rec.value}
                    onClick={() => setRecommendation(rec.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      recommendation === rec.value
                        ? "bg-black text-white"
                        : "bg-black/5 text-black hover:bg-black/10"
                    }`}
                  >
                    {rec.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback */}
            <div>
              <label className="text-sm font-semibold mb-2 block">Detailed Feedback</label>
              <Textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Share your thoughts on the candidate's strengths, areas for growth, and any other observations..."
                rows={4}
                className="text-sm"
              />
            </div>

            {/* Submit */}
            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-black text-white hover:bg-black/90 py-3"
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </Button>
          </>
        )}
      </div>
    </div>
  );
}