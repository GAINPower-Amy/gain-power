import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Building2, Download } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_RUBRIC_CRITERIA } from "@/components/rfp/RubricBuilder";
import { NEW_RFP_SHARE_CONTACT_DEFAULT } from "@/lib/rfpContact";

// Creates a full RFP (rubric-enabled) from the marketplace "Request Proposals"
// flow and notifies the selected vendors by email with a link to submit a
// scored proposal. Replaces the legacy lightweight RFPRequest pipeline so the
// marketplace request flow uses the same scoring rubric, proposal, and review
// system as RFPCreate/RFPDetail.
export default function RFPRequestDialog({ isOpen, onClose, selectedVendors = [] }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [formData, setFormData] = useState({
    requester_org: "",
    requester_website: "",
    project_title: "",
    project_description: "",
    budget_range: "",
    timeline: "",
    deadline: "",
  });
  // Same starting value as RFPCreate, so both creation surfaces follow one policy.
  const [shareContact, setShareContact] = useState(NEW_RFP_SHARE_CONTACT_DEFAULT);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const createRFPMutation = useMutation({
    mutationFn: async (data) => {
      // Matches the server limit in sendRfpRequests; checked before the RFP is posted.
      if (selectedVendors.length > 25) {
        throw new Error("You can invite up to 25 vendors to one RFP. Remove some and try again.");
      }
      const rfp = await base44.entities.RFP.create({
        title: data.project_title,
        description: data.project_description,
        budget_range: data.budget_range,
        timeline: data.timeline,
        deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
        organization_name: data.requester_org,
        contact_name: user.full_name,
        contact_email: user.email,
        share_contact_with_vendors: shareContact,
        invited_vendor_ids: selectedVendors.map((v) => v.id),
        rubric_criteria: DEFAULT_RUBRIC_CRITERIA.map((c) => ({ ...c })),
        rubric_visibility: "public",
        status: "active",
      });

      // Notify the invited vendors by email (server looks up contact emails by
      // org ID and reads project details from the trusted RFP record).
      await base44.functions.invoke("sendRfpRequests", {
        rfp_id: rfp.id,
        vendor_ids: selectedVendors.map((v) => v.id),
      });

      return rfp;
    },
    onSuccess: (rfp) => {
      queryClient.invalidateQueries({ queryKey: ["my-rfps"] });
      queryClient.invalidateQueries({ queryKey: ["invited-rfps"] });
      toast.success(`RFP sent to ${selectedVendors.length} vendor${selectedVendors.length !== 1 ? "s" : ""}`);
      onClose();
      resetForm();
      if (rfp?.id) navigate(`/RFPDetail?id=${rfp.id}`);
    },
    onError: (error) => {
      toast.error("Failed to send RFP: " + error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      requester_org: "",
      requester_website: "",
      project_title: "",
      project_description: "",
      budget_range: "",
      timeline: "",
      deadline: "",
    });
  };

  const handleGeneratePDF = async (e) => {
    e.preventDefault();
    if (!formData.project_title || !formData.project_description) {
      toast.error("Please fill in the required fields (Project Title and Description)");
      return;
    }
    setIsGenerating(true);
    try {
      const response = await base44.functions.invoke("generateRFP", { formData, selectedVendors });
      if (response.data?.pdfDataUri) {
        const downloadLink = document.createElement("a");
        downloadLink.href = response.data.pdfDataUri;
        downloadLink.download = `RFP_${formData.project_title.replace(/\\s+/g, '_')}.pdf`;
        downloadLink.click();
        toast.success("RFP PDF generated successfully");
      } else {
        toast.error("Failed to generate PDF: " + (response.data?.error || "Unknown error"));
      }
    } catch (error) {
      toast.error("Failed to generate PDF: " + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please log in to send RFPs");
      return;
    }
    if (selectedVendors.length === 0) {
      toast.error("Please select at least one vendor");
      return;
    }
    createRFPMutation.mutate(formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="border-b border-slate-100 pb-5">
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="bg-[#12ccf7]/10 p-2 rounded-xl border border-[#12ccf7]/20">
              <Send className="w-5 h-5 text-[#12ccf7]" />
            </div>
            Request Proposals
          </DialogTitle>
          <p className="text-slate-500 text-sm mt-1">Submit a formal request to {selectedVendors.length} selected vendor{selectedVendors.length !== 1 ? "s" : ""}</p>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-2 pt-2">
          {/* Selected Vendors */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <Label className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3 block">
              Recipients ({selectedVendors.length})
            </Label>
            <div className="flex flex-wrap gap-2">
              {selectedVendors.map((vendor) => (
                <div key={vendor.id} className="flex items-center gap-2 bg-white border border-slate-200 shadow-sm px-3 py-1.5 rounded-full text-sm font-medium text-slate-700">
                  {vendor.logo ? (
                    <img src={vendor.logo} alt={vendor.org_name} className="w-4 h-4 rounded-full object-cover border border-slate-100" />
                  ) : (
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  )}
                  <span>{vendor.org_name}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Each vendor is emailed a link to submit a proposal, which your team scores against a standard rubric.
            </p>
          </div>

          {/* Your Organization */}
          <div>
            <Label htmlFor="requester_org">Your Organization/Campaign *</Label>
            <Input
              id="requester_org"
              value={formData.requester_org}
              onChange={(e) => setFormData({ ...formData, requester_org: e.target.value })}
              placeholder="e.g., Smith for Senate"
              required
            />
          </div>

          {/* Website/URL */}
          <div>
            <Label htmlFor="requester_website">Website/URL</Label>
            <Input
              id="requester_website"
              type="url"
              value={formData.requester_website}
              onChange={(e) => setFormData({ ...formData, requester_website: e.target.value })}
              placeholder="https://yourcampaign.org"
            />
          </div>

          {/* Project Title */}
          <div>
            <Label htmlFor="project_title">Project Title *</Label>
            <Input
              id="project_title"
              value={formData.project_title}
              onChange={(e) => setFormData({ ...formData, project_title: e.target.value })}
              placeholder="e.g., Digital Advertising Campaign"
              required
            />
          </div>

          {/* Project Description */}
          <div>
            <Label htmlFor="project_description">Project Description *</Label>
            <Textarea
              id="project_description"
              value={formData.project_description}
              onChange={(e) => setFormData({ ...formData, project_description: e.target.value })}
              placeholder="Describe your project, goals, deliverables, and any specific requirements..."
              rows={6}
              required
            />
          </div>

          {/* Budget Range */}
          <div>
            <Label htmlFor="budget_range">Budget Range (Optional)</Label>
            <Input
              id="budget_range"
              value={formData.budget_range}
              onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
              placeholder="e.g., $10,000 - $25,000"
            />
          </div>

          {/* Timeline */}
          <div>
            <Label htmlFor="timeline">Timeline (Optional)</Label>
            <Input
              id="timeline"
              value={formData.timeline}
              onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
              placeholder="e.g., 3 months starting April 2026"
            />
          </div>

          {/* Deadline */}
          <div>
            <Label htmlFor="deadline">Proposal Deadline (Optional)</Label>
            <Input
              id="deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
            />
          </div>

          {/* Contact sharing */}
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              className="mt-1"
              checked={shareContact}
              onChange={(e) => setShareContact(e.target.checked)}
            />
            <span>
              Share my name and email with the vendors I invite and those who respond. Uncheck to keep them private. Vendors can still submit proposals, but cannot message you directly.
            </span>
          </label>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={onClose} className="sm:w-32 bg-white">
              Cancel
            </Button>
            <div className="flex-1 flex gap-3 justify-end">
              <Button
                type="button"
                variant="outline"
                disabled={isGenerating}
                onClick={handleGeneratePDF}
                className="bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
              >
                {isGenerating ? "Generating..." : <><Download className="w-4 h-4 mr-2" /> Download PDF</>}
              </Button>
              <Button
                type="submit"
                disabled={createRFPMutation.isPending}
                className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white font-semibold shadow-md shadow-[#144fd9]/20 px-8"
              >
                {createRFPMutation.isPending ? (
                  "Sending..."
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Request
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}