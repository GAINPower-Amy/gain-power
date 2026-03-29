import React from "react";
import { ExternalLink, Building2 } from "lucide-react";

export default function ClientsTab({ clients }) {
  if (clients.length === 0) {
    return (
      <div className="text-center py-12 text-black/30">
        <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">No clients listed yet</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-black/50 mb-6">Organizations and campaigns this vendor has worked with.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {clients.map((c) => (
          <div key={c.id} className="border border-black/8 rounded-xl p-4 flex items-center gap-3 bg-white hover:border-black/20 transition-colors">
            {c.author_headshot ? (
              <img src={c.author_headshot} alt={c.author_org || c.author_name} className="w-10 h-10 rounded-lg object-cover shrink-0 border border-black/5" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-black/5 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5 text-black/20" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm leading-tight truncate">{c.author_org || c.author_name}</p>
              {c.author_org && c.author_name && (
                <p className="text-xs text-black/40 truncate">{c.author_name}{c.author_title ? `, ${c.author_title}` : ""}</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}