import React from "react";
import { Link } from "react-router-dom";
import { Monitor, Calendar, Users, Store, Sprout, UsersRound, Award, Mail, ArrowRight } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";

function Path({ color, icon: Icon, tag, title, children, cta, to }) {
  return (
    <div className={`border border-black/8 rounded-2xl p-6 md:p-8 bg-gradient-to-br from-[${color}]/5 to-transparent flex flex-col md:flex-row md:items-center gap-5 justify-between`}>
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Icon className="w-4 h-4" style={{ color }} />
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color }}>{tag}</span>
        </div>
        <h3 className="text-xl font-bold tracking-tight">{title}</h3>
        <p className="text-black/50 mt-2 max-w-xl leading-relaxed">{children}</p>
      </div>
      <Link to={to} className="shrink-0">
        <Button variant="outline" className="rounded-full px-6 border-black/15 hover:bg-black/5">
          {cta} <ArrowRight className="w-4 h-4 ml-1" />
        </Button>
      </Link>
    </div>
  );
}

export default function WaysToEngage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title="Ways to Engage"
        description="Every current way to plug in with GAIN Power — pick the one that fits."
      />

      {/* Intro */}
      <div className="border border-black/8 rounded-2xl p-8 md:p-12 mb-6 bg-gradient-to-br from-[#144fd9]/5 to-transparent">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Pick the one thing that actually fits right now.
        </h1>
        <p className="text-black/50 mt-3 max-w-2xl leading-relaxed">
          Some of you signed up to help months ago, and we're only now able to put that to real use.
          Others are hearing about this for the first time. Either way — here's exactly what's live,
          what it asks of you, and how to get started. No need to do more than one.
        </p>
        <p className="text-black/70 mt-6 italic">— Amy</p>
      </div>

      {/* Urgent: Career Fair */}
      <div className="border border-black/8 rounded-2xl p-8 md:p-10 mb-8 bg-gradient-to-br from-[#eb00b0]/8 to-transparent">
        <div className="flex items-center gap-2 mb-2">
          <Monitor className="w-4 h-4 text-[#eb00b0]" />
          <span className="text-xs font-semibold uppercase tracking-wide text-[#eb00b0]">Time-sensitive · this week</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Virtual Career Fair</h2>
        <div className="flex items-center gap-1.5 text-black/50 mt-2 text-sm">
          <Calendar className="w-4 h-4" /> Wednesday, September 24 · 12–3pm ET · advisors &amp; hiring managers welcome
        </div>
        <Link to="/ProgramCareerFairs">
          <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6 mt-6">
            Sign up to advise <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </Link>
      </div>

      {/* Ongoing paths */}
      <div className="mb-3">
        <h2 className="text-xl font-bold tracking-tight">Ongoing ways to help</h2>
        <p className="text-black/50 mt-1">
          Set your own pace. Most of these take a couple of hours a month, and if nobody signs up, you've lost nothing.
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-8">
        <Path color="#48f1d0" icon={Users} tag="Career advising" title="Hold your own office hours" cta="Set up a profile" to="/OfficeHours">
          Set a recurring time on your own calendar through the GAIN Power or Democracy University career hub.
          Say what you're good at advising on — a state, a skill, a sector — so we match you with people who actually need that.
        </Path>

        <Path color="#144fd9" icon={Store} tag="Consultant Trust" title="Beta test the political marketplace" cta="Request access" to="/ConsultantsHub">
          We're close to launching a marketplace connecting campaigns with vetted consultants. Get early access
          under NDA, and help shape it — bugs, big ideas, all of it welcome.
        </Path>

        <Path color="#00bf63" icon={Sprout} tag="RootsCamp" title="Join a regional organizing event" cta="See dates" to="/ProgramRootsCamp">
          Six events this Nov–Jan, plus a national gathering in Virginia. Sign up to attend, lead a session, or help plan.
        </Path>

        <Path color="#12ccf7" icon={UsersRound} tag="Working groups" title="Bring your ideas to a specific initiative" cta="Pick a group" to="/People">
          Talent pipeline, Democracy Spaces, cross-sector coordination, fundraising strategy, and more — join the
          group closest to what you already know.
        </Path>
      </div>

      {/* Honorary Advisory */}
      <div className="border border-black/10 rounded-2xl p-8 mb-10 bg-black/[0.02]">
        <div className="flex items-center gap-2 mb-2">
          <Award className="w-4 h-4 text-black/60" />
          <span className="text-xs font-semibold uppercase tracking-wide text-black/60">For senior leaders &amp; elected officials</span>
        </div>
        <p className="text-black/60 max-w-2xl leading-relaxed">
          If your time is limited but your name and credibility would help — the Honorary Advisory Committee is
          built for that. It's a light-touch role: no meetings required, no minimum hours. If this is the right
          fit for you, reach out and we'll follow up directly rather than adding you to a general list.
        </p>
        <Link to="/HonoraryCouncil" className="inline-block mt-4 text-sm font-semibold text-black/70 hover:text-black underline underline-offset-4">
          Learn about the Honorary Advisory Committee →
        </Link>
      </div>

      {/* Closing */}
      <div className="border-t border-black/8 pt-8">
        <h2 className="text-xl font-bold tracking-tight">Questions, or want to talk it through first?</h2>
        <p className="text-black/50 mt-2 max-w-xl leading-relaxed">
          Johnny Lopez and Roberto Nava at Solidarity Strategies are managing follow-up day to day — reach out
          any time. We're also holding a Zoom the first week of October to walk through everything above.
        </p>
        <div className="flex flex-wrap gap-8 mt-5">
          <div>
            <div className="font-semibold">Johnny Lopez</div>
            <div className="text-black/40 text-sm">Solidarity Strategies</div>
          </div>
          <div>
            <div className="font-semibold">Roberto Nava</div>
            <div className="text-black/40 text-sm">Solidarity Strategies · Advisory Board</div>
          </div>
        </div>
      </div>

      <p className="text-black/30 text-xs mt-10 max-w-2xl leading-relaxed flex items-start gap-1.5">
        <Mail className="w-3.5 h-3.5 mt-0.5 shrink-0" />
        GAIN Power is part of the GAINiverse, alongside Global GAIN (a 501(c)(3)) and GAIN Voters. Depending on
        which initiative you engage with, you may be interacting with a different one of these organizations —
        we'll always be clear about which.
      </p>
    </div>
  );
}
