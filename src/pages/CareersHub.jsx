import { useEffect } from "react";

// Job listings live in the app now: this old route forwards to the jobs page.
const CAREER_CENTER_URL = "/jobs";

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