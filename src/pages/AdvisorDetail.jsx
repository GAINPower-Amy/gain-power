import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { safeUrl } from '@/lib/safeUrl';
import { Calendar, MapPin, Briefcase, Award, CheckCircle2, ChevronLeft, ExternalLink, MessageSquare, ShieldCheck, HeartHandshake, History, FileText } from 'lucide-react';
import PageMeta from '@/components/shared/PageMeta';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";

export default function AdvisorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [intakeNotes, setIntakeNotes] = useState("");

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  // Advisors are now embedded in MemberProfile (is_advisor + advisor_status).
  const { data: advisor, isLoading } = useQuery({
    queryKey: ["advisor-profile", id],
    queryFn: () => base44.entities.MemberProfile.get(id)
  });

  const isOwner = !!user && !!advisor && user.email === advisor.user_email;
  // Accepting = approved (readable to owner/admin); for non-owners, a loadable
  // approved member profile implies the advisor is live.
  const isAcceptingBookings = isOwner
    ? advisor?.advisor_status === "approved"
    : !!advisor && advisor.is_advisor;

  const bookMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Must be logged in");
      return base44.entities.AdviceSession.create({
        advisor_email: advisor.user_email,
        member_email: user.email,
        advisor_name: advisor.full_name,
        member_name: user.full_name,
        intake_notes: intakeNotes,
        status: "requested"
      });
    },
    onSuccess: () => {
      toast.success("Session request submitted successfully!");
      setIsBookingOpen(false);
      if (safeUrl(advisor.calendar_link)) {
        window.open(safeUrl(advisor.calendar_link), '_blank');
      }
    },
    onError: () => toast.error("Failed to book session. Please ensure you are logged in.")
  });

  const handleBook = (e) => {
    e.preventDefault();
    if (!user) {
      base44.auth.redirectToLogin();
      return;
    }
    bookMutation.mutate();
  };

  if (isLoading) return <div className="p-20 text-center text-slate-500 animate-pulse">Loading profile...</div>;
  if (!advisor || !advisor.is_advisor) return <div className="p-20 text-center text-slate-500">Advisor not found.</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageMeta title={`${advisor.full_name} - Career Advice`} />
      
      <div className="bg-slate-900 pt-8 pb-32">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <button onClick={() => navigate('/OfficeHours')} className="text-slate-400 hover:text-white flex items-center gap-2 text-sm font-medium mb-8 transition-colors">
            <ChevronLeft className="w-4 h-4" /> Back to Advisors
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 -mt-24">
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="p-8 md:p-10">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-slate-100 border-4 border-white shadow-lg overflow-hidden shrink-0">
                {advisor.headshot ? (
                  <img src={advisor.headshot} alt={advisor.full_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400 text-4xl font-bold">
                    {advisor.full_name[0]}
                  </div>
                )}
              </div>
              
              <div className="flex-1 w-full">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="text-3xl font-black text-slate-900">{advisor.full_name}</h1>
                      {advisor.advisor_type === "paid_coach" ? (
                        <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none px-2 py-1 uppercase tracking-wider text-[10px] font-bold flex items-center gap-1"><Briefcase className="w-3 h-3" /> Paid Coaching</Badge>
                      ) : (
                        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none px-2 py-1 uppercase tracking-wider text-[10px] font-bold flex items-center gap-1"><HeartHandshake className="w-3 h-3" /> Free Advice</Badge>
                      )}
                      {advisor.is_honorary_advisory_council && (
                        <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 border-none px-2 py-1 uppercase tracking-wider text-[10px] font-bold flex items-center gap-1"><Award className="w-3 h-3" /> Advisory Council</Badge>
                      )}
                    </div>
                    <p className="text-xl text-slate-700 font-medium">{advisor.current_title}</p>
                    <p className="text-lg text-slate-500">{advisor.current_employer}</p>
                  </div>
                  
                  {isAcceptingBookings ? (
                    <Button
                      onClick={() => {
                        const url = safeUrl(advisor.calendar_link);
                        if (url) {
                          window.open(url, '_blank', 'noopener,noreferrer');
                        } else {
                          setIsBookingOpen(true);
                        }
                      }}
                      className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white rounded-full px-8 py-6 shadow-md w-full md:w-auto"
                    >
                      <Calendar className="w-5 h-5 mr-2" /> {advisor.calendar_link ? "Book on Calendar" : "Book a Session"}
                    </Button>
                  ) : (
                    <Button disabled variant="outline" className="rounded-full px-8 py-6 w-full md:w-auto">
                      Not currently accepting bookings
                    </Button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-6 mt-6 text-sm text-slate-600">
                  {advisor.location && (
                    <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" /> {advisor.location}</span>
                  )}
                  {advisor.advisor_years_experience ? (
                    <span className="flex items-center gap-2"><Briefcase className="w-4 h-4 text-slate-400" /> {advisor.advisor_years_experience}+ Years Experience</span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 bg-slate-50/50 p-8 md:p-10 grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-2 space-y-10">
              <section>
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-[#12ccf7]" /> About Me
                </h3>
                <div className="prose prose-slate prose-sm max-w-none text-slate-600 leading-relaxed">
                  {(advisor.advisor_bio || advisor.bio)?.split('\n').map((para, i) => <p key={i}>{para}</p>)}
                </div>
              </section>

              {advisor.advisor_expertise_areas?.length > 0 && (
                <section>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#00bf63]" /> Areas of Expertise
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {advisor.advisor_expertise_areas.map(area => (
                      <span key={area} className="bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm shadow-sm">
                        {area}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {advisor.advisor_session_themes?.length > 0 && (
                <section>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-[#144fd9]" /> Common Session Themes
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {advisor.advisor_session_themes.map(theme => (
                      <div key={theme} className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex items-start gap-3">
                        <CheckCircle2 className="w-4 h-4 text-[#144fd9] shrink-0 mt-0.5" />
                        <span className="text-sm font-medium text-slate-800">{theme}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {advisor.bio && advisor.advisor_bio && (
                <section>
                  <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <History className="w-5 h-5 text-purple-500" /> Background
                  </h3>
                  <div className="bg-purple-50/50 border border-purple-100 rounded-xl p-6 text-slate-700 text-sm leading-relaxed">
                    {advisor.bio}
                  </div>
                </section>
              )}
            </div>

            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                <h4 className="font-bold text-slate-900 mb-4 uppercase tracking-wider text-xs text-slate-500">Session Information</h4>
                
                <div className="space-y-4 text-sm">
                  <div>
                    <span className="block text-slate-500 mb-1">Session Type</span>
                    {advisor.advisor_type === "paid_coach" ? (
                      <div className="bg-amber-50 border border-amber-200 text-amber-900 p-3 rounded-lg">
                        <strong className="block mb-1">Paid Coaching</strong>
                        <span className="text-xs text-amber-800">This advisor offers professional, paid coaching services. Sessions booked here may be introductory discovery calls.</span>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 text-blue-900 p-3 rounded-lg">
                        <strong className="block mb-1">Free Career Advice</strong>
                        <span className="text-xs text-blue-800">This advisor volunteers their time to support emerging talent in the ecosystem.</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="block text-slate-500 mb-1">Availability</span>
                    <span className="font-medium text-slate-900">
                      {advisor.advisor_monthly_session_cap ? `Up to ${advisor.advisor_monthly_session_cap} sessions/month` : "Flexible"}
                    </span>
                  </div>
                  {advisor.advisor_offers_trainings && (
                    <div className="pt-4 border-t border-slate-100 flex items-start gap-3">
                      <Award className="w-5 h-5 text-[#eb00b0] shrink-0" />
                      <p className="text-slate-600 text-xs">This advisor is also available for panels, webinars, and group trainings.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={isBookingOpen} onOpenChange={setIsBookingOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Request Session with {advisor.full_name}</DialogTitle>
            <DialogDescription>
              {advisor.calendar_link 
                ? "Fill out this quick intake form, then you'll be redirected to their calendar to pick a time."
                : "Submit a request and the advisor will follow up to coordinate a time."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBook} className="space-y-4 py-4">
            <div>
              <label className="text-sm font-semibold text-slate-900 mb-2 block">What would you like to discuss? *</label>
              <Textarea 
                value={intakeNotes}
                onChange={e => setIntakeNotes(e.target.value)}
                placeholder="E.g., I'm looking to transition from field organizing to digital strategy and would love your advice on building my portfolio..."
                className="h-32 resize-none"
                required
              />
              <p className="text-xs text-slate-500 mt-2">Providing context helps the advisor prepare for your session.</p>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
              <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2"><FileText className="w-4 h-4 text-slate-500" /> Pre-Session Best Practices</h4>
              <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc">
                <li>Be specific about your goals.</li>
                <li>Respect the advisor's time boundaries.</li>
                <li>Come prepared with 2-3 targeted questions.</li>
              </ul>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsBookingOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={bookMutation.isPending} className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
                {advisor.calendar_link ? (
                  <span className="flex items-center gap-2">Continue to Calendar <ExternalLink className="w-4 h-4" /></span>
                ) : (
                  "Submit Request"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}