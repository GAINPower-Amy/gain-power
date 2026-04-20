import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle2, Clock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function ClaimOrgButton({ org, user }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  if (!org || !user) return null;

  // Already verified
  if (org.is_verified) return null;

  // Claim already pending
  if (org.claim_status === "pending") {
    if (org.claimed_by_email === user.email) {
      return (
        <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">
          <Clock className="w-3.5 h-3.5" />
          Claim pending admin review
        </div>
      );
    }
    return null; // Someone else has a pending claim
  }

  if (org.claim_status === "approved") return null;

  const handleClaim = async () => {
    setErrorMsg("");
    let domainMatched = false;
    let fallbackReview = false;

    if (!org.website) {
        fallbackReview = true;
    } else {
        try {
            let urlStr = org.website;
            if (!urlStr.startsWith('http')) urlStr = 'https://' + urlStr;
            const orgUrl = new URL(urlStr);
            let orgDomain = orgUrl.hostname.toLowerCase();
            if (orgDomain.startsWith('www.')) orgDomain = orgDomain.substring(4);
            
            const emailDomain = emailInput.split('@')[1]?.toLowerCase();
            
            if (orgDomain !== emailDomain) {
                setErrorMsg(`Please use your work email address at ${orgDomain} to claim this profile. If you need help, contact us.`);
                return;
            }
            domainMatched = true;
        } catch (e) {
            fallbackReview = true;
        }
    }

    setLoading(true);
    await base44.entities.Organization.update(org.id, {
      claim_status: "pending",
      claimed_by_email: emailInput,
      crm_tags: domainMatched ? [...(org.crm_tags || []), "domain-verified"] : org.crm_tags
    });
    toast.success("Claim submitted! " + (fallbackReview ? "An admin will manually review your claim." : "Domain verified. An admin will do a final confirmation."));
    setOpen(false);
    setLoading(false);
  };

  return (
    <>
        <Button
          variant="outline"
          size="sm"
          className="rounded-full border-[#12ccf7] text-[#12ccf7] hover:bg-[#12ccf7]/10"
          onClick={() => { setEmailInput(user.email); setOpen(true); }}
          disabled={loading}
        >
          <Shield className="w-4 h-4 mr-1.5" />
          Claim & Verify This Organization
        </Button>

        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Claim Organization Profile</DialogTitle>
                    <DialogDescription>
                        To claim this organization, please verify your work email address matching the organization's domain.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label>Work Email Address</Label>
                        <Input 
                            type="email" 
                            value={emailInput} 
                            onChange={(e) => setEmailInput(e.target.value)} 
                            placeholder={`e.g. yourname@${org.website ? org.website.replace('https://', '').replace('http://', '').replace('www.', '').split('/')[0] : 'domain.org'}`}
                        />
                        {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleClaim} disabled={loading || !emailInput}>Submit Claim</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    </>
  );
}