import React from "react";
import { Star } from "lucide-react";

export default function RatingDisplay({ 
  rating, 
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

  const starSize = sizeClasses[size] || sizeClasses.sm;
  const textSize = textSizes[size] || textSizes.sm;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} ${
              star <= Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
      <span className={`font-semibold ${textSize}`}>
        {rating.toFixed(1)}
      </span>
      {showCount && count > 0 && (
        <span className={`text-black/60 ${textSize}`}>
          ({count} {count === 1 ? "review" : "reviews"})
        </span>
      )}
    </div>
  );
}