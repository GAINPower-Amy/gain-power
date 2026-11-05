import React from "react";

const GROUPS = [
  {
    title: "HAPPENING NOW",
    cards: [
      {
        name: "TALENT IN TRANSITION",
        bar: "#12ccf7",
        body: "A free 14-part post-election training series in partnership with the DNC and Arena, with workshops, job search support, and networking.",
        status: "Nov–Dec 2026",
        cta: "See the series →",
        href: "https://campaignprofessionals.org/program/2026-post-election-training-series-in-partnership-with-dnc-arena",
      },
      {
        name: "CAREER CENTER",
        bar: "#12ccf7",
        body: "Jobs across campaigns, nonprofits, PACs, and party committees.",
        status: "Open now",
        cta: "Browse jobs →",
        href: "https://careercenter.gainpower.org",
      },
    ],
  },
  {
    title: "COMING IN JANUARY",
    cards: [
      {
        name: "ROOTSCAMP",
        bar: "#bffa30",
        body: "The movement's unconference, returning in early January 2027 with programs and events for people doing democracy work.",
        status: "Tentative: early January 2027",
        cta: "Follow RootsCamp →",
        href: "https://rootscamp.app",
      },
    ],
  },
  {
    title: "IN THE WORKS",
    cards: [
      {
        name: "DEMOCRACY UNIVERSITY",
        bar: "#144fd9",
        body: "Training and courses for organizers, candidates, staff, and movement leaders, plus a 12-part manual series in draft.",
        status: "In draft",
        cta: "Explore training →",
        href: "https://democracy.university",
      },
      {
        name: "CONSULTANT CLASS AND TRUST",
        bar: "#eb00b0",
        body: "A newsletter and trusted-provider marketplace for consultants and vendors.",
        status: "In the works",
        cta: "Read Consultant Class →",
        href: "https://consultantclass.substack.com",
      },
      {
        name: "POWERFUL IDEA AWARDS",
        bar: "#00bf63",
        body: "Nominations, voting, and recognition for the field.",
        status: "In the works",
        cta: "Learn more →",
        href: "https://powerfulidea.org",
      },
    ],
  },
];

function PlannedCard({ card }) {
  return (
    <div
      className="overflow-hidden rounded-[14px] bg-white border-2 border-[#131a4a] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(19,26,74,0.12)]"
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: card.bar }} />
      <div className="p-4">
        <h3 className="font-display uppercase text-[15px] tracking-wide text-[#0b0b0b] leading-tight">{card.name}</h3>
        <p className="font-body text-[13px] leading-relaxed text-[#4a5180] mt-2">{card.body}</p>
        <span
          className="inline-block mt-3 rounded-full px-2.5 py-1 text-[11px] font-semibold text-[#131a4a]"
          style={{ backgroundColor: `${card.bar}1a` }}
        >
          {card.status}
        </span>
        <div className="mt-3">
          <a
            href={card.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-[13px] font-semibold text-[#131a4a] underline-offset-4 hover:underline"
          >
            {card.cta}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function WhatsPlanned() {
  return (
    <div className="rounded-[20px] bg-white border border-[#e4e7f4] p-5 sm:p-7">
      <h2 className="font-display uppercase text-xl sm:text-2xl tracking-wide text-[#0b0b0b]">What's planned</h2>
      <p className="font-body text-sm text-[#4a5180] mt-2 leading-relaxed">
        Programs, events, and training for the people who power democracy.
      </p>

      <div className="mt-6 space-y-6">
        {GROUPS.map((group) => (
          <div key={group.title}>
            <h3 className="font-display uppercase text-sm tracking-[0.12em] text-[#0b0b0b] mb-3">{group.title}</h3>
            <div className="space-y-3">
              {group.cards.map((card) => (
                <PlannedCard key={card.name} card={card} />
              ))}
            </div>
          </div>
        ))}
      </div>

      <p className="font-body text-[13px] text-center text-[#4a5180] leading-relaxed mt-7">
        More programs are in development. Join the waitlist to hear about each launch first.
      </p>
    </div>
  );
}