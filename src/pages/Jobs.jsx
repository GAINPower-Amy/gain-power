import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";

const SCRIPT_URL = "https://careercenter.gainpower.org/distrib_pages/jobs.cfm?max=10&type=recent";

export default function Jobs() {
  const iframeSrc = `data:text/html;charset=utf-8,${encodeURIComponent(`<!DOCTYPE html><html><head><base target="_blank"></head><body style="margin:0;font-family:sans-serif;font-size:13px"><script language="javascript" type="text/javascript" src="${SCRIPT_URL}"><\/script></body></html>`)}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Jobs</h1>
        <p className="text-black/50 mt-2">Career opportunities across the progressive ecosystem</p>
      </div>
      <iframe src={iframeSrc} style={{width:"100%", minHeight:"600px", border:"none"}} title="Recent Jobs" />
    </div>
  );
}