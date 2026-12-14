import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { loadOrgForEditor } from "@/lib/orgLoad";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { FileText, Download, Building2, Calendar, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import { toast } from "sonner";

export default function OrgInvoices() {
  const [searchParams] = useSearchParams();
  const orgId = searchParams.get("org_id");
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: org, isLoading: loadingOrg } = useQuery({
    queryKey: ["org", orgId],
    queryFn: () => loadOrgForEditor(orgId),
    enabled: !!orgId,
  });

  const { data: response, isLoading: loadingInvoices } = useQuery({
    queryKey: ["org-invoices", orgId],
    queryFn: () => base44.functions.invoke("getStripeInvoices", { orgId }),
    enabled: !!orgId && !!user,
  });

  const payments = response?.data?.payments || [];

  const handleManageBilling = async () => {
    setPortalLoading(true);
    try {
      const res = await base44.functions.invoke("createStripePortalSession", { orgId });
      if (res.data.url) {
        window.location.href = res.data.url;
      } else {
        toast.error(res.data.error || "Could not open billing portal.");
      }
    } catch (e) {
      toast.error("Failed to connect to billing portal.");
    }
    setPortalLoading(false);
  };

  if (!orgId) return <div className="p-10 text-center text-red-500">Organization ID missing</div>;
  if (loadingOrg || !user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center text-sm font-medium text-black/50 hover:text-black mb-6">
        <ChevronLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>
      
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center shrink-0">
          <FileText className="w-6 h-6 text-black/60" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Invoices & Billing</h1>
          <p className="text-black/50 text-sm mt-1">{org?.org_name}</p>
        </div>
      </div>

      <div className="bg-white border border-black/10 rounded-2xl overflow-hidden mb-8">
        <div className="p-6 border-b border-black/10 bg-black/[0.02]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="w-5 h-5 text-black/40" />
            Current Plan
          </h2>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-black/50 font-medium uppercase tracking-wider mb-1">Membership Tier</p>
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold capitalize">{org?.membership_plan === 'none' ? 'Free' : org?.membership_plan}</span>
                {org?.membership_plan !== 'none' && <Badge className="bg-green-500 text-white">Active</Badge>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {org?.membership_plan && org.membership_plan !== 'none' && (
                <Button 
                  onClick={handleManageBilling} 
                  disabled={portalLoading}
                  className="rounded-full bg-[#144fd9] hover:bg-[#144fd9]/90 text-white"
                >
                  {portalLoading ? 'Loading...' : 'Manage Billing & Cards'}
                </Button>
              )}
              <Link to={createPageUrl("OrgMembershipUpgrade") + `?org_id=${orgId}`}>
                <Button variant="outline" className="rounded-full">Change Plan</Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-black/10 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-black/10 bg-black/[0.02]">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Calendar className="w-5 h-5 text-black/40" />
            Payment History
          </h2>
        </div>
        
        {loadingInvoices ? (
          <div className="p-10 text-center text-black/40 flex flex-col items-center justify-center">
            <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin mb-3" />
            Loading invoices...
          </div>
        ) : payments.length === 0 ? (
          <div className="p-10 text-center text-black/40">
            <FileText className="w-10 h-10 mx-auto text-black/20 mb-3" />
            <p>No past payments found for this organization.</p>
          </div>
        ) : (
          <div className="divide-y divide-black/5">
            {payments.map((payment) => (
              <div key={payment.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/[0.01] transition-colors">
                <div>
                  <h3 className="font-semibold text-base mb-1">{payment.description}</h3>
                  <div className="flex items-center gap-3 text-sm text-black/50">
                    <span>{new Date(payment.created * 1000).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    <span className="w-1 h-1 rounded-full bg-black/20" />
                    <span className="uppercase">{payment.id.startsWith('cs_') ? 'Checkout' : 'Invoice'}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-bold text-lg">${(payment.amount / 100).toFixed(2)}</p>
                    <Badge variant="outline" className={payment.status === 'paid' ? 'border-green-200 text-green-700 bg-green-50' : 'border-black/10 text-black/60 capitalize'}>
                      {payment.status}
                    </Badge>
                  </div>
                  
                  {payment.receipt_url ? (
                    <a href={payment.receipt_url} target="_blank" rel="noreferrer">
                      <Button variant="outline" size="icon" className="rounded-full shrink-0" title="Download Receipt">
                        <Download className="w-4 h-4" />
                      </Button>
                    </a>
                  ) : (
                    <Button variant="ghost" size="icon" className="rounded-full shrink-0 opacity-30 cursor-not-allowed" disabled title="No receipt available">
                      <Download className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}