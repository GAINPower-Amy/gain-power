import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import PageMeta from '@/components/shared/PageMeta';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, X } from 'lucide-react';

export default function AdminAdvisors() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(me => {
      if (me?.role !== 'admin') base44.auth.redirectToLogin();
      setUser(me);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: advisors = [] } = useQuery({
    queryKey: ["admin-advisors"],
    queryFn: () => base44.entities.AdvisorProfile.filter({}, "-created_date"),
    enabled: !!user
  });

  const { data: validations = [] } = useQuery({
    queryKey: ["admin-validations"],
    queryFn: () => base44.entities.SkillValidation.filter({}, "-created_date"),
    enabled: !!user
  });

  const updateAdvisorMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.AdvisorProfile.update(id, { status }),
    onSuccess: () => {
      toast.success("Advisor updated");
      queryClient.invalidateQueries(["admin-advisors"]);
    }
  });

  const updateValidationMutation = useMutation({
    mutationFn: ({ id, admin_moderation_status }) => base44.entities.SkillValidation.update(id, { admin_moderation_status }),
    onSuccess: () => {
      toast.success("Validation updated");
      queryClient.invalidateQueries(["admin-validations"]);
    }
  });

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <PageMeta title="Admin - Advisors & Validations" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black text-slate-900 mb-8">Advisor Management</h1>
        
        <Tabs defaultValue="advisors">
          <TabsList className="mb-6">
            <TabsTrigger value="advisors">Advisors ({advisors.length})</TabsTrigger>
            <TabsTrigger value="validations">Validations &amp; Notes ({validations.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="advisors">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Name / Email</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {advisors.map(adv => (
                    <tr key={adv.id} className="hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-bold text-slate-900">{adv.full_name}</p>
                        <p className="text-slate-500">{adv.user_email}</p>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 items-start">
                          <Badge variant="outline">{adv.advisor_type.replace('_', ' ')}</Badge>
                          {adv.is_staff && <Badge className="bg-blue-100 text-blue-800 border-none text-[10px]">Staff</Badge>}
                          {adv.is_honorary_advisory_council && <Badge className="bg-purple-100 text-purple-800 border-none text-[10px]">Honorary Advisory Council</Badge>}
                          {adv.is_advisory_working_group && <Badge className="bg-amber-100 text-amber-800 border-none text-[10px]">Advisory Working Group</Badge>}
                          {adv.is_design_partner && <Badge className="bg-indigo-100 text-indigo-800 border-none text-[10px]">Design Partner</Badge>}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={adv.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}>
                          {adv.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {adv.status !== 'approved' && (
                          <Button size="sm" variant="outline" className="text-green-600 hover:bg-green-50" onClick={() => updateAdvisorMutation.mutate({ id: adv.id, status: 'approved' })}>
                            <Check className="w-4 h-4" /> Approve
                          </Button>
                        )}
                        {adv.status === 'approved' && (
                          <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => updateAdvisorMutation.mutate({ id: adv.id, status: 'rejected' })}>
                            <X className="w-4 h-4" /> Reject
                          </Button>
                        )}
                        
                        <div className="mt-2 flex flex-col gap-1 items-end">
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2" onClick={() => base44.entities.AdvisorProfile.update(adv.id, { is_staff: !adv.is_staff }).then(() => queryClient.invalidateQueries(["admin-advisors"]))}>
                              Toggle Staff
                            </Button>
                            <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2" onClick={() => base44.entities.AdvisorProfile.update(adv.id, { is_verified: !adv.is_verified }).then(() => queryClient.invalidateQueries(["admin-advisors"]))}>
                              Toggle Verified
                            </Button>
                          </div>
                          <div className="flex gap-1 justify-end">
                            <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2" onClick={() => base44.entities.AdvisorProfile.update(adv.id, { is_honorary_advisory_council: !adv.is_honorary_advisory_council }).then(() => queryClient.invalidateQueries(["admin-advisors"]))}>
                              Toggle Honorary Council
                            </Button>
                            <Button size="sm" variant="ghost" className="h-6 text-[10px] px-2" onClick={() => base44.entities.AdvisorProfile.update(adv.id, { is_advisory_working_group: !adv.is_advisory_working_group }).then(() => queryClient.invalidateQueries(["admin-advisors"]))}>
                              Toggle Working Group
                            </Button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
          
          <TabsContent value="validations">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Advisor &amp; Member</th>
                    <th className="p-4 w-1/3">Public Endorsement</th>
                    <th className="p-4 w-1/4">Private Admin Note</th>
                    <th className="p-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {validations.map(val => (
                    <tr key={val.id} className="hover:bg-slate-50">
                      <td className="p-4">
                        <p className="text-xs text-slate-500">From:</p>
                        <p className="font-bold text-slate-900">{val.advisor_name}</p>
                        <p className="text-xs text-slate-500 mt-2">To:</p>
                        <p className="font-bold text-slate-900">{val.member_email}</p>
                      </td>
                      <td className="p-4">
                        <Badge className="mb-2 bg-blue-100 text-blue-800 border-none">{val.skill_category}</Badge>
                        <p className="text-slate-700 italic">"{val.public_endorsement}"</p>
                      </td>
                      <td className="p-4">
                        <p className="text-slate-700 bg-amber-50 p-2 rounded border border-amber-100 text-xs">
                          {val.private_admin_note || "No private note"}
                        </p>
                      </td>
                      <td className="p-4 text-right">
                        {val.admin_moderation_status === 'approved' ? (
                          <Button size="sm" variant="outline" className="text-red-600 hover:bg-red-50" onClick={() => updateValidationMutation.mutate({ id: val.id, admin_moderation_status: 'rejected' })}>
                            Take Down
                          </Button>
                        ) : (
                          <Button size="sm" variant="outline" className="text-green-600 hover:bg-green-50" onClick={() => updateValidationMutation.mutate({ id: val.id, admin_moderation_status: 'approved' })}>
                            Restore
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}