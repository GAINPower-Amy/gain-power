import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProgressCard({ enrollment }) {
  const progress = enrollment.progress_percentage || 0;
  const modulesCount = enrollment.modules_completed?.length || 0;

  return (
    <div className="border border-black/10 rounded-lg p-6 hover:border-[#12ccf7]/40 transition-all">
      <div className="mb-4">
        <h3 className="font-bold text-black text-lg mb-2">{enrollment.program_name}</h3>
        <p className="text-xs text-black/50 uppercase tracking-wider">
          {enrollment.program_type.replace(/_/g, " ")}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-semibold text-black/70">Progress</span>
          <span className="text-sm font-bold text-[#12ccf7]">{progress}%</span>
        </div>
        <div className="w-full bg-black/10 rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-[#12ccf7] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {modulesCount > 0 && (
        <div className="mb-6 p-3 bg-black/5 rounded-lg">
          <p className="text-xs text-black/60">
            <span className="font-semibold text-black">{modulesCount}</span> modules completed
          </p>
        </div>
      )}

      <div className="flex justify-between items-center">
        <span className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${
          enrollment.status === "completed"
            ? "bg-green-100 text-green-700"
            : enrollment.status === "paused"
            ? "bg-yellow-100 text-yellow-700"
            : "bg-blue-100 text-blue-700"
        }`}>
          {enrollment.status === "in_progress" ? "In Progress" : enrollment.status}
        </span>
        <Link to={createPageUrl("Resources")}>
          <Button variant="ghost" size="sm" className="gap-1 text-[#12ccf7] hover:text-[#12ccf7]/80">
            Continue <ArrowRight className="w-3 h-3" />
          </Button>
        </Link>
      </div>
    </div>
  );
}