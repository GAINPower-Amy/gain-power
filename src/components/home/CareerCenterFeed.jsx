import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ArrowRight } from "lucide-react";

export default function CareerCenterFeed() {
  const containerRef = useRef(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://careercenter.gainpower.org/distrib_pages/employers.cfm?max=10&d=b&all=0";
    script.type = "text/javascript";
    script.async = true;
    if (containerRef.current) {
      containerRef.current.appendChild(script);
    }
    return () => {
      if (containerRef.current && containerRef.current.contains(script)) {
        containerRef.current.removeChild(script);
      }
    };
  }, []);

  return (
    <div>
      <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Open Roles</p>
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Jobs</h2>
        </div>
        <a
          href="https://careercenter.gainpower.org"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
        >
          All Jobs <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
      <div ref={containerRef} className="career-center-feed text-sm" />
    </div>
  );
}