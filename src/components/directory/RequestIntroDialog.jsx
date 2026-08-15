import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";

export default function RequestIntroDialog({ isOpen, onClose, vendor, service, user }) {
  const [formData, setFormData] = useState({
    needs: "",
    orgName: "",
    budget: "",
    timeline: "",
    email: user?.email || ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.needs || !formData.email) return toast.error("Please fill in required fields.");
    if (!vendor?.id) return toast.error("Provider information is missing.");
    try {
      const detail = [
        formData.needs,
        formData.orgName ? `Organization: ${formData.orgName}` : null,
        formData.budget ? `Budget: ${formData.budget}` : null,
        formData.timeline ? `Timeline: ${formData.timeline}` : null,
      ].filter(Boolean).join("\n\n");
      await base44.entities.ServiceInquiry.create({
        service_id: service?.id || "general-intro",
        org_id: vendor.id,
        sender_email: formData.email,
        sender_name: user?.full_name || user?.name || "",
        message: detail,
        description: formData.needs,
        status: "unread",
      });
      toast.success(`Request sent to ${vendor?.org_name || "this provider"}.`);
      setFormData({ needs: "", orgName: "", budget: "", timeline: "", email: user?.email || "" });
      onClose();
    } catch (error) {
      toast.error(error?.message || "Could not send your request.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Request Introduction</DialogTitle>
          <DialogDescription>
            Tell us what you're looking for, and we'll connect you directly with the team at <strong>{vendor?.org_name}</strong>.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <label className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1 block">What do you need help with? *</label>
            <Textarea 
              value={formData.needs} 
              onChange={e => setFormData({...formData, needs: e.target.value})} 
              placeholder="Briefly describe your project or needs..."
              className="resize-none h-24"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1 block">Your Organization</label>
            <Input 
              value={formData.orgName} 
              onChange={e => setFormData({...formData, orgName: e.target.value})} 
              placeholder="Campaign or organization name"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1 block">Budget (Optional)</label>
              <select 
                className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm"
                value={formData.budget} 
                onChange={e => setFormData({...formData, budget: e.target.value})}
              >
                <option value="">Select range...</option>
                <option value="Under $5k">Under $5k</option>
                <option value="$5k - $20k">$5k - $20k</option>
                <option value="$20k - $50k">$20k - $50k</option>
                <option value="$50k+">$50k+</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1 block">Timeline</label>
              <select 
                className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm"
                value={formData.timeline} 
                onChange={e => setFormData({...formData, timeline: e.target.value})}
              >
                <option value="">Select timeline...</option>
                <option value="ASAP">ASAP (Urgent)</option>
                <option value="1-3 Months">1-3 Months</option>
                <option value="3-6 Months">3-6 Months</option>
                <option value="Exploring">Just exploring</option>
              </select>
            </div>
          </div>
          {!user && (
            <div>
              <label className="text-xs font-semibold text-black/60 uppercase tracking-wider mb-1 block">Your Email *</label>
              <Input 
                type="email"
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                placeholder="you@example.com"
              />
            </div>
          )}
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 font-bold">Send Request</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}