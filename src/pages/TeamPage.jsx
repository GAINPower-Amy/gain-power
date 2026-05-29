import React from "react";
import { Linkedin } from "lucide-react";

const TEAM = [
  { name: "Leadership Coming Soon", title: "CEO", bio: "Team information will be added here. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua." },
  { name: "Director Profile", title: "Operations", bio: "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat." },
  { name: "Manager Profile", title: "Community", bio: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur." },
  { name: "Lead Profile", title: "Events", bio: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum." },
];

export default function TeamPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Our Team</h1>
      <p className="text-black/50 mt-3">The people behind GAINPower</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
        {TEAM.map((member) => (
          <div key={member.name} className="border border-black/8 rounded-xl p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-black/5 mx-auto flex items-center justify-center">
              <span className="text-2xl font-bold text-black/10">{member.name[0]}</span>
            </div>
            <p className="font-semibold mt-4">{member.name}</p>
            <p className="text-sm text-black/50">{member.title}</p>
            <p className="text-xs text-black/40 mt-2">{member.bio}</p>
          </div>
        ))}
      </div>
    </div>
  );
}