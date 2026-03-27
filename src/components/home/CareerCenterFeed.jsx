import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ArrowRight } from "lucide-react";

const SCRIPT_URL = "https://careercenter.gainpower.org/distrib_pages/jobs.cfm?max=10&type=preferred";

export default function CareerCenterFeed() {

  const css = `
    body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 13px; color: #111; }
    a { color: #111; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    table { width: 100%; border-collapse: collapse; }
    tr { border-bottom: 1px solid #f0f0f0; }
    tr:last-child { border-bottom: none; }
    td { padding: 10px 4px; vertical-align: top; line-height: 1.4; }
    font, .location, .employer { color: #666; font-size: 12px; }
  `;
  const html = `<!DOCTYPE html><html><head><base target="_blank"><style>${css}</style></head><body><script language="javascript" type="text/javascript" src="${SCRIPT_URL}"><\/script></body></html>`;
  const iframeSrc = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;

  return (
    <div>
      <div className="flex items-end justify-between mb-6 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">Open Roles</p>
          <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">Preferred Jobs</h2>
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
      <iframe src={iframeSrc} style={{width:"100%", minHeight:"400px", border:"none"}} title="Preferred Jobs" />
    </div>
  );
}