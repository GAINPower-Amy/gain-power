import React from "react";
import { ThumbsUp } from "lucide-react";

export default function RatingDisplay({ 
  count, 
  size = "sm", 
  showCount = true 
}) {
  const sizeClasses = {
    xs: "w-3 h-3",
    sm: "w-4 h-4",
    md: "w-5 h-5",
    lg: "w-6 h-6",
  };

  const textSizes = {
    xs: "text-xs",
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const iconSize = sizeClasses[size] || sizeClasses.sm;
  const textSize = textSizes[size] || textSizes.sm;

  if (count === 0) return null;

  return (
    <div className="flex items-center gap-2">
      <ThumbsUp className={`${iconSize} text-[#00bf63]`} />
      {showCount && (
        <span className={`font-medium ${textSize} text-black/70`}>
          {count} {count === 1 ? "endorsement" : "endorsements"}
        </span>
      )}
    </div>
  );
}