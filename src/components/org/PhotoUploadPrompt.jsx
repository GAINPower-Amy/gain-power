import React from "react";
import { Link } from "react-router-dom";
import { ImagePlus, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPageUrl } from "../../utils";

export default function PhotoUploadPrompt({ org }) {
  const missingLogo = !org.logo;
  const missingCover = !org.cover_image;

  if (!missingLogo && !missingCover) return null;

  return (
    <div className="mt-4 flex items-start gap-3 bg-[#12ccf7]/5 border border-[#12ccf7]/20 rounded-xl p-3">
      <div className="p-1.5 bg-[#12ccf7]/10 text-[#12ccf7] rounded-lg shrink-0">
        <ImagePlus className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-black">
          {missingLogo && missingCover
            ? "Add a logo and cover photo"
            : missingLogo
              ? "Add a logo"
              : "Add a cover photo"}
        </p>
        <p className="text-xs text-black/50 mt-0.5">
          Profiles with photos get significantly more views and clicks.
        </p>
      </div>
      <Link to={createPageUrl("OrgEdit") + `?id=${org.id}`}>
        <Button size="sm" className="rounded-full text-xs bg-[#12ccf7] text-black hover:bg-[#12ccf7]/80 shrink-0">
          Upload Now
        </Button>
      </Link>
    </div>
  );
}