import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Calendar, MessageSquare, Check, X, Award } from 'lucide-react';
import PageMeta from '@/components/shared/PageMeta';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MySessions() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.isAuthenticated().then(auth => {
      if (!auth) base44.auth.redirectToLogin();
      else base44.auth.me().then(setUser);
    });
  }, []);

  // Fetch sessions where user is member OR advisor
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["my-sessions", user?.email],
    queryFn: async () => {
      const asMember = await base44.entities.AdviceSession.filter({ member_email: user.email });
      const asAdvisor = await base44.entities.AdviceSession.filter({ advisor_email: user.email });
      // deduplicate if same (shouldn't happen, but safe)
      const all = [...asMember, ...asAdvisor];
      const unique = Array.from(new Map(all.map(item => [item.id, item])).values());
      return unique.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    },
    enabled: !!user
  });

  // Advisor status now lives on the member's own MemberProfile.
  const { data: advisorProfile } = useQuery({
    queryKey: ["my-advisor-profile", user?.email],
    queryFn: async () => {
      const page = await base44.entities.MemberProfile.filter({ user_email: user.email, is_advisor: true });
      const profiles = page.items ?? page;
      return profiles[0] || null;
    },
    enabled: !!user
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.AdviceSession.update(id, { status }),
    onSuccess: () => {
      toast.success("Session updated");
      queryClient.invalidateQueries(["my-sessions"]);
    }
  });

  // Endorsement State
  const [isEndorseOpen, setIsEndorseOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [endorsementData, setEndorsementData] = useState({ skill_category: "", public_endorsement: "", private_admin_note: "" });

  const endorseMutation = useMutation({
    mutationFn: () => base44.entities.SkillValidation.create({
      advisor_email: user.email,
      advisor_name: user.full_name,
      member_email: selectedSession.member_email,
      skill_category: endorsementData.skill_category,
      public_endorsement: endorsementData.public_endorsement,
      private_admin_note: endorsementData.private_admin_note,
      is_approved_by_member: false // member must approve public endorsements
    }),
    onSuccess: () => {
      toast.success("Validation sent! It will appear on their profile once they approve it.");
      setIsEndorseOpen(false);
      setEndorsementData({ skill_category: "", public_endorsement: "", private_admin_note: "" });
    }
  });

  const handleEndorseClick = (session) => {
    setSelectedSession(session);
    setIsEndorseOpen(true);
  };

  const handleEndorseSubmit = (e) => {
    e.preventDefault();
    if (!endorsementData.skill_category) return toast.error("Skill category required");
    endorseMutation.mutate();
  };

  if (!user || isLoading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="animate-pulse">Loading...</div></div>;

  const statusColors = {
    requested: "bg-blue-100 text-blue-800",
    confirmed: "bg-green-100 text-green-800",
    completed: "bg-slate-200 text-slate-800",
    cancelled: "bg-red-100 text-red-800",
    no_show: "bg-orange-100 text-orange-800",
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <PageMeta title="My Sessions & Advising" />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Career Advice Sessions</h1>
            <p className="text-slate-500 mt-2">Manage your upcoming and past office hours and coaching sessions.</p>
          </div>
        </div>

        {advisorProfile && (
          <div className="bg-gradient-to-r from-[#144fd9]/10 to-[#12ccf7]/10 border border-[#144fd9]/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-[#144fd9]" /> You are an Advisor
              </h2>
              <p className="text-sm text-slate-600 mt-1">Thank you for contributing to the community! Your profile status is: <strong className="uppercase">{advisorProfile.advisor_status}</strong>.</p>
            </div>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
          {sessions.length === 0 ? (
            <div className="text-center py-20">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">No sessions yet</h3>
              <p className="text-slate-500 mt-2">You haven't requested or received any session bookings.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sessions.map(session => {
                const isAdvisor = session.advisor_email === user.email;
                const otherPerson = isAdvisor ? session.member_name : session.advisor_name;
                const otherEmail = isAdvisor ? session.member_email : session.advisor_email;
                
                return (
                  <div key={session.id} className="p-6 md:p-8 flex flex-col md:flex-row gap-6 hover:bg-slate-50 transition-colors">
                    <div className="flex-1 space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <Badge className={`${statusColors[session.status]} border-none uppercase tracking-wider text-[10px] font-bold`}>
                              {session.status.replace("_", " ")}
                            </Badge>
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                              {isAdvisor ? "You are the Advisor" : "You are the Advisee"}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold text-slate-900">Session with {otherPerson}</h3>
                          <p className="text-sm text-slate-500">{otherEmail}</p>
                        </div>
                      </div>

                      <div className="bg-slate-100 p-4 rounded-xl text-sm">
                        <strong className="block text-slate-700 mb-1">Intake Notes:</strong>
                        <p className="text-slate-600 italic">"{session.intake_notes}"</p>
                      </div>
                      
                      {session.session_notes && (
                        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-sm mt-4">
                          <strong className="block text-blue-900 mb-1 flex items-center gap-2"><Check className="w-4 h-4" /> Follow-up &amp; Next Steps:</strong>
                          <p className="text-blue-800 whitespace-pre-wrap">{session.session_notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 md:w-64 flex flex-col gap-3">
                      {/* Action buttons based on status and role */}
                      {isAdvisor && session.status === "requested" && (
                        <>
                          <Button onClick={() => updateStatusMutation.mutate({ id: session.id, status: "confirmed" })} size="sm" className="w-full bg-green-600 hover:bg-green-700 text-white">
                            <Check className="w-4 h-4 mr-2" /> Accept &amp; Confirm
                          </Button>
                          <Button onClick={() => updateStatusMutation.mutate({ id: session.id, status: "cancelled" })} size="sm" variant="outline" className="w-full text-red-600 hover:bg-red-50">
                            <X className="w-4 h-4 mr-2" /> Decline
                          </Button>
                        </>
                      )}
                      
                      {session.status === "confirmed" && (
                        <Button onClick={() => updateStatusMutation.mutate({ id: session.id, status: "completed" })} size="sm" variant="outline" className="w-full">
                          Mark as Completed
                        </Button>
                      )}

                      {isAdvisor && session.status === "completed" && (
                        <Button onClick={() => handleEndorseClick(session)} size="sm" className="w-full bg-[#12ccf7] text-slate-900 hover:bg-[#12ccf7]/90 font-bold">
                          <Award className="w-4 h-4 mr-2" /> Validate Skills
                        </Button>
                      )}
                      
                      <Button variant="ghost" size="sm" className="w-full" onClick={() => window.location.href = `mailto:${otherEmail}`}>
                        <MessageSquare className="w-4 h-4 mr-2" /> Email {isAdvisor ? "Advisee" : "Advisor"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <Dialog open={isEndorseOpen} onOpenChange={setIsEndorseOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Validate Professional Skills</DialogTitle>
            <DialogDescription>
              Leave a professional validation for {selectedSession?.member_name}. Public endorsements will appear on their profile once they approve them.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEndorseSubmit} className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">Skill Category *</label>
              <Select value={endorsementData.skill_category} onValueChange={v => setEndorsementData({...endorsementData, skill_category: v})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a skill..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Campaign Management">Campaign Management</SelectItem>
                  <SelectItem value="Digital Strategy">Digital Strategy</SelectItem>
                  <SelectItem value="Organizing">Organizing</SelectItem>
                  <SelectItem value="Fundraising">Fundraising</SelectItem>
                  <SelectItem value="Communications">Communications</SelectItem>
                  <SelectItem value="Leadership">Leadership</SelectItem>
                  <SelectItem value="Data & Analytics">Data &amp; Analytics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">Public Endorsement (Optional)</label>
              <Textarea 
                value={endorsementData.public_endorsement}
                onChange={e => setEndorsementData({...endorsementData, public_endorsement: e.target.value})}
                placeholder="Write a brief, credible observation of their strengths..."
                className="h-24 resize-none"
              />
              <p className="text-[10px] text-slate-500 mt-1">This will be visible on their profile after their approval.</p>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">Private Admin Note (Optional)</label>
              <Textarea 
                value={endorsementData.private_admin_note}
                onChange={e => setEndorsementData({...endorsementData, private_admin_note: e.target.value})}
                placeholder="Notes for GAIN Power admins (e.g. 'Great candidate for the leadership fellowship')..."
                className="h-20 resize-none bg-slate-50"
              />
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsEndorseOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={endorseMutation.isPending} className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
                Submit Validation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}