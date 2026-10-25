import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import { Button } from "@/components/ui/button";
import {
  ArrowRight, Building2, Check, Circle, UserRound, Search, Briefcase,
  Users, BookOpen, Calendar, Store, UserPlus, ShieldCheck, Sparkles
} from "lucide-react";

const ActionCard = ({ icon: Icon, title, description, to, color = "#12ccf7" }) => {
  const isExternal = /^https?:\/\//i.test(to || "");
  const Wrapper = isExternal ? "a" : Link;
  const wrapperProps = isExternal ? { href: to, target: "_blank", rel: "noopener noreferrer" } : { to };
  return (
    <Wrapper {...wrapperProps} className="group border-2 border-black rounded-2xl p-5 bg-white shadow-[4px_4px_0_#000] hover:-translate-y-0.5 transition-transform">
      <div className="w-10 h-10 rounded-xl border-2 border-black flex items-center justify-center mb-4" style={{ backgroundColor: color }}>
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-black text-base">{title}</h3>
      <p className="text-xs text-black/55 mt-1 leading-relaxed">{description}</p>
      <span className="inline-flex items-center gap-1 text-xs font-bold mt-4 group-hover:gap-2 transition-all">Go <ArrowRight className="w-3 h-3" /></span>
    </Wrapper>
  );
};

export default function GettingStarted() {
  const { user, gainAccount, isLoadingAuth, checkAppState } = useAuth();
  const [managedOrgs, setManagedOrgs] = useState([]);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const profile = gainAccount?.profile || null;
  const profileReady = Boolean(profile?.onboarding_complete);

  useEffect(() => {
    if (!user || !profileReady) return;
    base44.functions.invoke("getMyOrganizations", {})
      .then((res) => setManagedOrgs((res?.data?.organizations || []).map((item) => item.organization).filter(Boolean)))
      .catch(() => setManagedOrgs([]));
  }, [user, profileReady]);

  if (isLoadingAuth || !user) {
    return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-8 h-8 border-2 border-black/15 border-t-black rounded-full animate-spin" /></div>;
  }

  const accountReady = Boolean(user);
  const orgReady = managedOrgs.length > 0;

  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      {showOnboarding && (
        <OnboardingWizard
          user={user}
          memberProfile={profile}
          allowSkip={false}
          onComplete={async () => {
            setShowOnboarding(false);
            await checkAppState();
            window.location.reload();
          }}
        />
      )}

      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-18">
          <p className="text-[#bffa30] text-[10px] font-black uppercase tracking-[0.3em]">Start here</p>
          <h1 className="text-4xl sm:text-5xl font-black mt-2">Getting Started with GAIN Power</h1>
          <p className="text-white/65 max-w-3xl mt-4 leading-relaxed">
            GAIN is built around people first. Your personal identity is the foundation. Once that is set up, you can connect to organizations, manage their pages, post jobs and events, participate in the Marketplace, and use the rest of the network.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
        <section>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-[10px] uppercase tracking-[0.25em] font-black text-[#144fd9]">Required foundation</p>
              <h2 className="text-2xl font-black mt-1">Do these in this order</h2>
            </div>
            <span className="text-xs font-bold text-black/45">{profileReady ? "Personal setup complete" : "Setup in progress"}</span>
          </div>

          <div className="bg-white border-2 border-black rounded-3xl shadow-[6px_6px_0_#000] overflow-hidden">
            <div className="divide-y-2 divide-black/10">
              <div className="p-5 sm:p-6 flex gap-4 items-start">
                <div className="mt-0.5">{accountReady ? <Check className="w-6 h-6 text-green-600" /> : <Circle className="w-6 h-6" />}</div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 items-center"><span className="font-black">1. Create or sign in to your personal GAIN account</span><span className="text-[10px] uppercase font-black bg-green-100 text-green-800 px-2 py-1 rounded-full">Done</span></div>
                  <p className="text-sm text-black/55 mt-1">Your login establishes the authenticated account that connects to your permanent GAIN identity.</p>
                  <p className="text-xs text-black/40 mt-2">Signed in as {user.email}</p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex gap-4 items-start">
                <div className="mt-0.5">{profileReady ? <Check className="w-6 h-6 text-green-600" /> : <Circle className="w-6 h-6 text-[#144fd9]" />}</div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 items-center"><span className="font-black">2. Set up your personal profile</span>{profileReady && <span className="text-[10px] uppercase font-black bg-green-100 text-green-800 px-2 py-1 rounded-full">Done</span>}</div>
                  <p className="text-sm text-black/55 mt-1">Tell us who you are, your experience, skills, and what you want to do on GAIN. Organization permissions attach to this person—not to an email address alone.</p>
                  {!profileReady ? (
                    <Button onClick={() => setShowOnboarding(true)} className="mt-4 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full font-bold">Set Up My Profile <ArrowRight className="w-4 h-4 ml-2" /></Button>
                  ) : (
                    <Link to="/MemberProfileEdit" className="inline-flex items-center gap-1 text-xs font-bold mt-3 hover:underline">Edit my full profile <ArrowRight className="w-3 h-3" /></Link>
                  )}
                </div>
              </div>

              <div className={`p-5 sm:p-6 flex gap-4 items-start ${!profileReady ? "opacity-55" : ""}`}>
                <div className="mt-0.5">{orgReady ? <Check className="w-6 h-6 text-green-600" /> : <Building2 className="w-6 h-6 text-[#eb00b0]" />}</div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="font-black">3. If you represent an organization, create or claim it</span>
                    <span className="text-[10px] uppercase font-black bg-black/5 px-2 py-1 rounded-full">Optional for individuals</span>
                    {orgReady && <span className="text-[10px] uppercase font-black bg-green-100 text-green-800 px-2 py-1 rounded-full">{managedOrgs.length} managed</span>}
                  </div>
                  <p className="text-sm text-black/55 mt-1">Search first. If the organization already has a GAIN page, claim it. Create a new page only when no canonical listing exists.</p>
                  {profileReady && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Link to="/democracydirectories"><Button variant="outline" className="rounded-full border-black"><Search className="w-4 h-4 mr-2" /> Search for my organization</Button></Link>
                      <Link to="/OrgEdit"><Button className="rounded-full bg-[#eb00b0] hover:bg-[#eb00b0]/90 text-white">Create a new organization</Button></Link>
                      {orgReady && <Link to="/OrgDashboard"><Button variant="outline" className="rounded-full border-black">Manage my organizations</Button></Link>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#12ccf7]/10 border border-[#12ccf7]/30 rounded-2xl p-5 flex gap-3">
          <ShieldCheck className="w-6 h-6 shrink-0" />
          <div>
            <h3 className="font-black text-sm">Why does GAIN work this way?</h3>
            <p className="text-sm text-black/60 mt-1 leading-relaxed">People are the identity. Organizations are pages and relationships that people may be authorized to manage. One person can manage multiple organizations, organizations can have multiple managers, and organization management is separate from whether someone is publicly listed as staff.</p>
          </div>
        </section>

        <section>
          <p className="text-[10px] uppercase tracking-[0.25em] font-black text-[#eb00b0]">Then choose your path</p>
          <h2 className="text-2xl font-black mt-1 mb-2">What can I do on GAIN?</h2>
          <p className="text-sm text-black/55 mb-6 max-w-3xl">You do not need to do everything. Once your personal setup is complete, use the parts of GAIN that fit your work.</p>

          <h3 className="font-black mb-4 flex items-center gap-2"><UserRound className="w-5 h-5" /> As an individual</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <ActionCard icon={Users} title="Meet people" description="Build your professional network and find collaborators, mentors, and peers." to="/People" color="#12ccf7" />
            <ActionCard icon={Briefcase} title="Find jobs" description="Explore opportunities across campaigns, advocacy organizations, firms, and the broader democracy ecosystem." to="/Jobs" color="#bffa30" />
            <ActionCard icon={BookOpen} title="Learn & train" description="Build skills with trainings, resources, thought leadership, and Democracy University content." to="/LearningDashboard" color="#48f1d0" />
            <ActionCard icon={Calendar} title="Join events" description="Find community events, convenings, trainings, and networking opportunities." to="/Events" color="#ffaffc" />
          </div>

          <h3 className="font-black mb-4 flex items-center gap-2"><Building2 className="w-5 h-5" /> If you represent an organization</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ActionCard icon={Building2} title="Manage your page" description="Update your organization’s canonical GAIN presence and add authorized managers." to="/OrgDashboard" color="#eb00b0" />
            <ActionCard icon={UserPlus} title="Build your team" description="Connect team members and manage organization permissions separately from public staff roles." to="/OrgDashboard" color="#12ccf7" />
            <ActionCard icon={Briefcase} title="Hire & post jobs" description="Post openings, manage applicants, and use GAIN’s recruiting tools." to="https://careercenter.gainpower.org/" color="#bffa30" />
            <ActionCard icon={Store} title="Sell services" description="If your firm sells consulting, technology, products, or services, add those separately to the Marketplace." to="/democracydirectories/marketplace" color="#ffaffc" />
          </div>
        </section>

        <section className="bg-black text-white rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row gap-5 sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[#bffa30]"><Sparkles className="w-4 h-4" /><span className="text-[10px] uppercase tracking-[0.2em] font-black">Remember</span></div>
            <h2 className="text-2xl font-black mt-2">You are not choosing between “person” and “organization.”</h2>
            <p className="text-white/60 text-sm mt-2 max-w-2xl">You always join GAIN as yourself. Organization access is something connected to your identity afterward.</p>
          </div>
          <Link to="/UserDashboard" className="shrink-0"><Button className="bg-white text-black hover:bg-white/90 rounded-full font-bold">Go to My Dashboard <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
        </section>
      </main>
    </div>
  );
}