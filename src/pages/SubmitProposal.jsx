import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { FileText, Send, ChevronLeft, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function SubmitProposal() {
  const [searchParams] = useSearchParams();
  const rfpId = searchParams.get("rfp_id");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    vendor_org_id: "",
    proposed_budget: "",
    cover_letter: ""
  });

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: rfp, isLoading: loadingRFP } = useQuery({
    queryKey: ["rfp", rfpId],
    queryFn: () => base44.entities.RFP.get(rfpId),
    enabled: !!rfpId,
  });

  const { data: myMemberships = [] } = useQuery({
    queryKey: ["my-memberships", user?.email],
    queryFn: () => base44.entities.OrgMembership.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const { data: myOrgs = [] } = useQuery({
    queryKey: ["my-orgs", myMemberships],
    queryFn: () => base44.entities.Organization.filter({ id: { $in: myMemberships.map(m => m.org_id) } }),
    enabled: myMemberships.length > 0,
  });

  const submitMutation = useMutation({
    mutationFn: async (data) => {
      let attachments = [];
      if (file) {
        setIsUploading(true);
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        attachments.push({ url: file_url, name: file.name });
        setIsUploading(false);
      }
      
      const org = myOrgs.find(o => o.id === data.vendor_org_id);
      
      await base44.entities.Proposal.create({
        rfp_id: rfpId,
        vendor_org_id: org.id,
        vendor_org_name: org.org_name,
        vendor_email: user.email,
        vendor_contact_name: user.full_name,
        cover_letter: data.cover_letter,
        proposed_budget: data.proposed_budget,
        attachments
      });
    },
    onSuccess: () => {
      toast.success("Proposal submitted successfully!");
      navigate(createPageUrl("VendorDashboard"));
    },
    onError: (error) => {
      toast.error(error.message);
      setIsUploading(false);
    }
  });

  if (!rfpId) return <div className="p-10 text-center text-red-500">RFP ID missing</div>;
  if (loadingRFP || !user) return <div className="flex justify-center p-20"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-4">
        <ChevronLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <div className="bg-white border border-black/10 rounded-2xl overflow-hidden p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-black/10">
          <div className="w-12 h-12 bg-black/5 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-black/60" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Submit Proposal</h1>
            <p className="text-black/50">For RFP: {rfp?.title}</p>
          </div>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); submitMutation.mutate(formData); }} className="space-y-6">
          <div>
            <Label>Submitting Organization</Label>
            <Select 
              value={formData.vendor_org_id} 
              onValueChange={(val) => setFormData({...formData, vendor_org_id: val})}
              required
            >
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="Select your organization" />
              </SelectTrigger>
              <SelectContent>
                {myOrgs.map(org => (
                  <SelectItem key={org.id} value={org.id}>{org.org_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Proposed Bid / Budget</Label>
            <Input 
              type="text" 
              placeholder="e.g. $5,000 - $10,000" 
              className="mt-1.5"
              value={formData.proposed_budget}
              onChange={(e) => setFormData({...formData, proposed_budget: e.target.value})}
              required
            />
          </div>

          <div>
            <Label>Cover Letter / Message</Label>
            <Textarea 
              placeholder="Introduce your team and explain why you're the best fit..." 
              className="mt-1.5 h-32"
              value={formData.cover_letter}
              onChange={(e) => setFormData({...formData, cover_letter: e.target.value})}
              required
            />
          </div>

          <div>
            <Label>Proposal PDF Document</Label>
            <div className="mt-1.5 border-2 border-dashed border-black/10 rounded-xl p-6 text-center hover:bg-black/[0.02] transition-colors relative">
              <Input 
                type="file" 
                accept=".pdf"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(e) => setFile(e.target.files?.[0])}
                required
              />
              <Upload className="w-8 h-8 text-black/20 mx-auto mb-2" />
              <p className="font-medium">{file ? file.name : 'Click or drag PDF file here'}</p>
              <p className="text-xs text-black/40 mt-1">Maximum file size: 10MB</p>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full bg-black text-white hover:bg-black/80 rounded-full h-12"
            disabled={submitMutation.isPending || isUploading}
          >
            {submitMutation.isPending || isUploading ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</>
            ) : (
              <><Send className="w-4 h-4 mr-2" /> Submit Proposal</>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}