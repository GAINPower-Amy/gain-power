import React from "react";
import { Mic, Calendar, ArrowRight } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";

export default function ProgramRootsCamp() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="RootsCamp" description="An unconference bringing together progressive organizers, technologists, and campaigners for peer-to-peer learning and collaboration." />
      <div className="border border-black/8 rounded-2xl p-8 md:p-12 mb-8 bg-gradient-to-br from-[#22b370]/5 to-transparent">
        <Mic className="w-12 h-12 text-[#22b370]" />
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-4">RootsCamp</h1>
        <p className="text-black/50 mt-3 max-w-2xl leading-relaxed">
          An unconference bringing together progressive organizers, technologists, and campaigners for peer-to-peer learning and collaboration.
        </p>
        <div className="flex items-center gap-4 mt-6">
          <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
            Learn More <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <span className="text-sm text-black/40 flex items-center gap-1">
            <Calendar className="w-4 h-4" /> Annual event
          </span>
        </div>
      </div>
      <div className="prose prose-sm max-w-none text-black/60">
        <h2>What is RootsCamp?</h2>
        <p>RootsCamp is a participant-driven event where attendees propose and lead sessions. Topics range from digital organizing and data strategy to campaign management and civic tech.</p>
        <h2>Upcoming Sessions</h2>
        <p>Details about the next RootsCamp will be announced here.</p>
        <p className="mt-8 text-black/40 italic">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        </p>
        <p className="text-black/40 italic">
          Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris.
        </p>
      </div>
    </div>
  );
}