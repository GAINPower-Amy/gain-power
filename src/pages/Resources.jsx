import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Search, BookOpen, Lightbulb, Wrench, GraduationCap, MessageCircle, PlusCircle, Sparkles } from "lucide-react";
import GuidesTab from "../components/resources/GuidesTab";
import TipsTab from "../components/resources/TipsTab";
import ToolsTab from "../components/resources/ToolsTab";
import TrainingsTab from "../components/resources/TrainingsTab";
import QABoard from "../components/resources/QABoard";

const TABS = [
  { id: "guides", label: "Guides", icon: BookOpen },
  { id: "tips", label: "Tips", icon: Lightbulb },
  { id: "tools", label: "Tools", icon: Wrench },
  { id: "trainings", label: "Trainings", icon: GraduationCap },
  { id: "qa", label: "Give / Get Advice", icon: MessageCircle },
];

export default function Resources() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("guides");
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: guides = [], isLoading: guidesLoading } = useQuery({
    queryKey: ["guides"],
    queryFn: async () => {
      const all = await base44.entities.Guide.filter({ status: "published" }, "-published_at", 100);
      return all.filter((g) => g.category !== "help");
    },
    enabled: activeTab === "guides",
  });

  const { data: tips = [], isLoading: tipsLoading } = useQuery({
    queryKey: ["tips"],
    queryFn: () => base44.entities.Tip.filter({ status: "published" }, "-created_date", 100),
    enabled: activeTab === "tips",
  });

  const { data: tools = [], isLoading: toolsLoading } = useQuery({
    queryKey: ["tools"],
    queryFn: () => base44.entities.Tool.filter({ status: "published" }, "-created_date", 100),
    enabled: activeTab === "tools",
  });

  const { data: trainings = [], isLoading: trainingsLoading } = useQuery({
    queryKey: ["trainings"],
    queryFn: () => base44.entities.Training.filter({ status: "published" }, "-created_date", 100),
    enabled: activeTab === "trainings",
  });

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-black text-white relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-0 right-0 w-[500px] h-[400px] rounded-full bg-[#12ccf7] blur-[180px] opacity-10 pointer-events-none" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-10">
          <div className="inline-flex items-center gap-2 bg-[#12ccf7]/15 text-[#12ccf7] text-xs font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-6">
            <BookOpen className="w-3 h-3" />
            Campaign Resources
          </div>
          <h1 className="font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight leading-tight">
            Learn How to<br />
            <span className="text-[#12ccf7]">Build & Win.</span>
          </h1>
          <p className="mt-4 text-white/50 text-base max-w-lg leading-relaxed">
            Guides, tips, tools, trainings, and a community Q&A — everything you need to make smarter campaign decisions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 items-start">
            <div className="relative flex-1 max-w-xl">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${activeTab}...`}
                className="w-full pl-12 pr-6 py-3.5 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]/50"
              />
            </div>
            <Link to={createPageUrl("SubmitResource")}>
              <button className="flex items-center gap-2 bg-[#bffa30] text-black px-5 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-[#bffa30]/90 transition-colors whitespace-nowrap">
                <PlusCircle className="w-4 h-4" /> Submit a Resource
              </button>
            </Link>
            <Link to={createPageUrl("RequestTraining")}>
              <button className="flex items-center gap-2 bg-white/10 text-white border border-white/20 px-5 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider hover:bg-white/20 transition-colors whitespace-nowrap">
                <Sparkles className="w-4 h-4" /> Request a Training
              </button>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto pb-0 scrollbar-hide">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors rounded-t-lg ${
                  activeTab === tab.id
                    ? "bg-white text-black"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <tab.icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tab content */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 pb-24">
        {activeTab === "guides" && <GuidesTab guides={guides} isLoading={guidesLoading} search={search} />}
        {activeTab === "tips" && <TipsTab tips={tips} isLoading={tipsLoading} search={search} />}
        {activeTab === "tools" && <ToolsTab tools={tools} isLoading={toolsLoading} search={search} />}
        {activeTab === "trainings" && <TrainingsTab trainings={trainings} isLoading={trainingsLoading} search={search} />}
        {activeTab === "qa" && <QABoard user={user} search={search} />}
      </section>
    </div>
  );
}