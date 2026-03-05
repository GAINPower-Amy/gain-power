import React, { useEffect } from "react";

export default function YMJobsWidget() {
  useEffect(() => {
    // Set the widget config
    window.JTWidget = { code: "qjSMhySpRybvkITW1xnkvV0Ke85lTFEc" };

    // Load the script
    const script = document.createElement("script");
    script.src = "//careercenter.gainpower.org/distrib/jobs/widget.js";
    script.type = "text/javascript";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div className="mt-10 border-t border-black/10 pt-8">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-4">From the GAIN Career Center</p>
      <div id="JTWidget" />
    </div>
  );
}