import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Upload, X, FileText, Send } from "lucide-react";
import { toast } from "sonner";

export default function RFPResponseDialog({ isOpen, onClose, rfp, vendorOrg }) {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [contactEmail, setContactEmail] = useState(vendorOrg?.contact_email || "");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  const submitResponseMutation = useMutation({
    mutationFn: async (data) => {
      const response = await base44.entities.RFPResponse.create({
        ...data,
        submitted_at: new Date().toISOString(),
      });

      // Notify the requester
      await base44.integrations.Core.SendEmail({
        to: rfp.requester_email,
        subject: `Proposal Received: ${rfp.project_title}`,
        body: `
Hello ${rfp.requester_name},

${vendorOrg.org_name} has submitted a proposal for your project: "${rfp.project_title}"

**From:** ${vendorOrg.org_name}
**Contact:** ${data.vendor_email}

**Message:**
${data.message}

${data.proposal_files?.length > 0 ? `\n**Attached Files:** ${data.proposal_files.length} document${data.proposal_files.length !== 1 ? 's' : ''}` : ''}

Please reply directly to ${data.vendor_email} to discuss next steps.

---
Sent via GAINPower Vendor Portal
        `.trim(),
      });

      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rfp-responses"] });
      toast.success("Proposal submitted successfully!");
      onClose();
      resetForm();
    },
    onError: (error) => {
      toast.error("Failed to submit proposal: " + error.message);
    },
  });

  const resetForm = () => {
    setMessage("");
    setContactEmail(vendorOrg?.contact_email || "");
    setFiles([]);
  };

  const handleFileUpload = async (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    setUploading(true);
    try {
      const uploadedFiles = await Promise.all(
        selectedFiles.map(async (file) => {
          const { file_url } = await base44.integrations.Core.UploadFile({ file });
          return {
            url: file_url,
            name: file.name,
            size: file.size,
          };
        })
      );
      setFiles([...files, ...uploadedFiles]);
      toast.success(`${uploadedFiles.length} file${uploadedFiles.length !== 1 ? 's' : ''} uploaded`);
    } catch (error) {
      toast.error("Failed to upload files: " + error.message);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!contactEmail || !message) {
      toast.error("Please fill in all required fields");
      return;
    }

    submitResponseMutation.mutate({
      rfp_id: rfp.id,
      vendor_id: vendorOrg.id,
      vendor_name: vendorOrg.org_name,
      vendor_email: contactEmail,
      message,
      proposal_files: files,
      status: "submitted",
    });
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Submit Proposal</DialogTitle>
        </DialogHeader>

        <div className="mb-4 p-4 bg-slate-50 rounded-lg border border-black/5">
          <h4 className="font-semibold mb-1">{rfp.project_title}</h4>
          <p className="text-sm text-black/50">
            From: {rfp.requester_name}
            {rfp.requester_org && ` • ${rfp.requester_org}`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Contact Email */}
          <div>
            <Label htmlFor="contact_email">Your Contact Email *</Label>
            <Input
              id="contact_email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="email@example.com"
              required
            />
            <p className="text-xs text-black/40 mt-1">
              The requester will use this email to contact you
            </p>
          </div>

          {/* Message */}
          <div>
            <Label htmlFor="message">Cover Message *</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce your proposal, highlight your relevant experience, and explain your approach..."
              rows={8}
              required
            />
          </div>

          {/* File Upload */}
          <div>
            <Label>Proposal Documents (Optional)</Label>
            <div className="mt-2">
              <label className="flex items-center justify-center gap-2 w-full px-4 py-6 border-2 border-dashed border-black/10 rounded-lg hover:border-black/20 cursor-pointer transition-colors">
                <Upload className="w-5 h-5 text-black/40" />
                <span className="text-sm text-black/50">
                  {uploading ? "Uploading..." : "Click to upload files (PDF, DOC, PPT, etc.)"}
                </span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
                />
              </label>
            </div>

            {/* Uploaded Files List */}
            {files.length > 0 && (
              <div className="mt-3 space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-black/5"
                  >
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <FileText className="w-4 h-4 text-black/40 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-black/40">
                          {(file.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="p-1.5 hover:bg-black/5 rounded-full transition-colors shrink-0"
                    >
                      <X className="w-4 h-4 text-black/40" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitResponseMutation.isPending || uploading}
              className="flex-1 bg-[#144fd9] hover:bg-[#144fd9]/90 text-white"
            >
              {submitResponseMutation.isPending ? (
                "Submitting..."
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Proposal
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}