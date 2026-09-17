import React from "react";
import { Badge } from "@/components/ui/badge";
import { Eye, Lock } from "lucide-react";
import { totalRubricPoints } from "./RubricBuilder";

export default function RubricView({ criteria = [], visibility = "public" }) {
  if (!criteria.length) return null;

  return (
    <div className="border-t pt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold">How proposals are scored</h3>
        <Badge variant="outline">{totalRubricPoints(criteria)} points</Badge>
      </div>
      <div className="space-y-2">
        {criteria.map((criterion, index) => (
          <div
            key={`${criterion.criterion}-${index}`}
            className="flex items-baseline justify-between gap-4 border-b border-black/5 pb-2 last:border-0"
          >
            <div>
              <p className="text-sm font-medium">{criterion.criterion}</p>
              {criterion.description && <p className="text-xs text-black/50">{criterion.description}</p>}
            </div>
            <span className="text-sm font-semibold shrink-0">{criterion.max_points || 0} pts</span>
          </div>
        ))}
      </div>
      <p className="text-xs text-black/50 mt-3 flex items-center gap-1.5">
        {visibility === "public" ? <Eye className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
        {visibility === "public"
          ? "After review you'll receive your own score and any feedback."
          : "Scores are kept inside the reviewing organization."}
      </p>
    </div>
  );
}