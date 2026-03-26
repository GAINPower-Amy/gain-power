import React from "react";
import { Star } from "lucide-react";

export default function RatingDisplay({ count, avgRating, size = "sm", showCount = true }) {
  const textSizes = { xs: "text-xs", sm: "text-sm", md: "text-base", lg: "text-lg" };
  const starSizes = { xs: "w-3 h-3", sm: "w-3.5 h-3.5", md: "w-4 h-4", lg: "w-5 h-5" };
  const textSize = textSizes[size] || textSizes.sm;
  const starSize = starSizes[size] || starSizes.sm;

  if (count === 0) return null;

  const display = avgRating ? avgRating.toFixed(1) : null;

  return (
    <div className="flex items-center gap-1.5">
      {display ? (
        <>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`${starSize} ${
                  s <= Math.round(avgRating) ? "fill-amber-400 text-amber-400" : "text-black/15"
                }`}
              />
            ))}
          </div>
          <span className={`font-semibold ${textSize} text-black/70`}>{display}</span>
        </>
      ) : (
        <Star className={`${starSize} text-amber-400`} />
      )}
      {showCount && (
        <span className={`${textSize} text-black/40`}>({count})</span>
      )}
    </div>
  );
}