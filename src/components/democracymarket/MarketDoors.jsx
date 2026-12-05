import React from "react";
import { Link } from "react-router-dom";
import { Building2, Cpu, Scale } from "lucide-react";

const DOORS = [
  {
    title: "Firms & Consultants",
    body: "Political consulting, creative, fundraising, field, legal, and everything in between.",
    icon: Building2,
    to: "/democracydirectory/marketplace",
  },
  {
    title: "Technology & Tools",
    body: "Campaign software, data platforms, and the vendors who support them.",
    icon: Cpu,
    anchor: "technology",
  },
  {
    title: "Compare & Shortlist",
    body: "Line up providers side by side and keep a shortlist for your next RFP.",
    icon: Scale,
    to: "/marketplace/compare",
  },
];

const CARD = "block h-full bg-white border-2 border-[#131a4a] rounded-[14px] overflow-hidden hover:shadow-lg transition-shadow";

function CardBody({ door }) {
  const Icon = door.icon;
  return (
    <>
      <div className="h-1.5 bg-[#bffa30]" aria-hidden="true" />
      <div className="p-6">
        <Icon className="w-6 h-6 text-[#131a4a]" aria-hidden="true" />
        <h3 className="font-display uppercase text-xl mt-4">{door.title}</h3>
        <p className="mt-2 text-sm text-black/60 leading-relaxed">{door.body}</p>
      </div>
    </>
  );
}

export default function MarketDoors() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
      <div className="grid gap-5 sm:grid-cols-3">
        {DOORS.map((door) =>
          door.anchor ? (
            <a key={door.title} href={`#${door.anchor}`} className={CARD}>
              <CardBody door={door} />
            </a>
          ) : (
            <Link key={door.title} to={door.to} className={CARD}>
              <CardBody door={door} />
            </Link>
          )
        )}
      </div>
    </section>
  );
}