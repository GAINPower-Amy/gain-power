import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ReportModal({ contentType, contentId, contentName, contentPreview, user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) return toast.error("Please select a reason for reporting");
    
    setSubmitting(true);
    try {
      let me = user;
      if (!me) { try { me = await base44.auth.me(); } catch (e) {} }
      await base44.entities.Report.create({
        content_type: contentType,
        content_id: contentId,
        reason,
        notes,
        reporter_email: me?.email || "",
        reporter_name: me?.full_name || "",
        content_preview: contentPreview || ""
      });
      toast.success("Report submitted — our team will review it");
      setIsOpen(false);
      setReason("");
      setNotes("");
    } catch (err) {
      toast.error("Failed to submit report");
    }
    setSubmitting(false);
  };

  const REASONS = [
    { id: "spam", label: "Spam or promotional" },
    { id: "impersonation", label: "Impersonation" },
    { id: "harassment", label: "Harassment or hate speech" },
    { id: "misinformation", label: "Misinformation" },
    { id: "values_misalignment", label: "Misalignment with progressive values" },
    { id: "other", label: "Other" }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-black/30 hover:text-red-500 hover:bg-red-50 rounded-full" title="Report">
          <Flag className="w-3.5 h-3.5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Report {contentName ? `"${contentName}"` : "Content"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-black/60">
            Please let us know why you are reporting this content. Our moderation team will review it.
          </p>
          
          <div className="space-y-2">
            {REASONS.map(r => (
              <label key={r.id} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-colors ${reason === r.id ? 'border-red-500 bg-red-50/30' : 'hover:bg-black/5 border-black/10'}`}>
                <input 
                  type="radio" 
                  name="reason" 
                  value={r.id} 
                  checked={reason === r.id} 
                  onChange={() => setReason(r.id)} 
                  className="w-4 h-4 text-red-500" 
                />
                <span className="font-medium text-sm">{r.label}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Additional details (optional)</label>
            <textarea
              className="w-full border border-black/10 rounded-lg p-3 text-sm min-h-[80px]"
              placeholder="Provide more context..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="bg-red-600 hover:bg-red-700 text-white">
              {submitting ? "Submitting..." : "Submit Report"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}