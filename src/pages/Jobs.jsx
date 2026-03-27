import React, { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";

export default function Jobs() {
  const containerRef = useRef(null);

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => { if (!auth) base44.auth.redirectToLogin(); });
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const script = document.createElement("script");
    script.language = "javascript";
    script.type = "text/javascript";
    script.src = "https://careercenter.gainpower.org/distrib_pages/employers.cfm?max=10&d=b&all=0";
    containerRef.current.appendChild(script);
    return () => {
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Jobs</h1>
        <p className="text-black/50 mt-2">Career opportunities across the progressive ecosystem</p>
      </div>
      <div ref={containerRef} />
    </div>
  );
}