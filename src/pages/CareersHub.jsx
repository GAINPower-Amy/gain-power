import { useEffect } from "react";

// Career Center content now lives at the external GAIN Career Center.
// Redirect any in-app link or bookmark to it.
const CAREER_CENTER_URL = "https://careercenter.gainpower.org/";

export default function CareersHub() {
  useEffect(() => {
    window.location.href = CAREER_CENTER_URL;
  }, []);

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
    </div>
  );
}