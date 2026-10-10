import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";

const PROMPTS = [
  "What's the best piece of campaign advice you've ever received?",
  "Share a tool or resource that made your organizing work easier this year.",
  "What's one thing you wish you knew when you started in politics?",
  "Who's a progressive leader more people should know about?",
  "What's the most effective voter contact technique you've used?",
  "How do you prevent burnout during election season?",
  "What book or article changed how you think about organizing?",
  "Share a small win from this week — no victory is too small.",
  "What's your best fundraising tip for first-time candidates?",
  "How has AI or new tech changed your campaign or advocacy work?",
  "What's the biggest challenge facing field organizers right now?",
  "Recommend one newsletter every progressive should subscribe to.",
  "How do you build real community in a remote or hybrid team?",
  "What's a campaign tactic from 2024 that you're still thinking about?",
  "What skill are you currently trying to learn or improve?",
  "Share a moment when a volunteer or supporter surprised you.",
  "What's the most underrated job in political campaigns?",
  "How do you stay hopeful when the news is discouraging?",
  "What's your go-to method for recruiting and keeping volunteers?",
  "Name a vendor or consultant who exceeded your expectations.",
  "What's something the progressive movement needs to do differently?",
  "How do you measure success beyond just winning or losing?",
  "Share a digital organizing tactic that worked surprisingly well.",
  "What's your advice for someone applying to their first campaign job?",
  "How do you handle difficult conversations across political differences?",
  "What's a lesson you learned from a campaign you lost?",
  "Recommend a training or workshop that leveled up your skills.",
  "What's the best way to onboard new team members during a sprint?",
  "How do you balance data-driven decisions with gut instinct?",
  "Share a moment when coalition-building made the difference.",
  "What's one change you'd make to how campaigns are run?",
];

export default function DailyPrompt({ onUsePrompt, className = "" }) {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const prompt = PROMPTS[dayOfYear % PROMPTS.length];

  return (
    <div className={`bg-gradient-to-r from-[#12ccf7]/15 via-[#bffa30]/15 to-[#eb00b0]/15 rounded-xl border-2 border-black p-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] ${className}`}>
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#12ccf7] to-[#eb00b0] flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-black uppercase tracking-widest text-[#eb00b0] mb-1">Daily Prompt</p>
          <p className="text-sm font-semibold text-black leading-snug mb-2">{prompt}</p>
          {onUsePrompt && (
            <button
              onClick={() => onUsePrompt(prompt)}
              className="text-xs font-bold text-[#144fd9] hover:text-[#144fd9]/70 flex items-center gap-1 transition-colors"
            >
              Respond to this <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}