import React from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Building2, AlertTriangle, RefreshCw } from "lucide-react";

export default function FirmImportRow({ row, onToggle, onNameChange, onToggleUpdate }) {
  const isDuplicate = !!row.existing_org_id;
  const isError = row.status === "error";

  return (
    <div className="flex items-start gap-4 border border-black/8 rounded-xl p-4 bg-white">
      <div className="pt-1">
        <Checkbox checked={row.checked} onCheckedChange={() => onToggle(row)} disabled={isError} />
      </div>

      <div className="w-12 h-12 rounded-lg bg-black/5 border border-black/8 overflow-hidden shrink-0 flex items-center justify-center">
        {row.logo ? (
          <img src={row.logo} alt="" className="w-full h-full object-contain p-1" />
        ) : (
          <Building2 className="w-5 h-5 text-black/20" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Input
            value={row.name}
            onChange={(e) => onNameChange(row, e.target.value)}
            className="h-8 max-w-xs text-sm font-semibold"
            disabled={isError}
          />
          {isDuplicate && (
            <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700">
              Already listed
            </Badge>
          )}
          {isError && (
            <Badge variant="outline" className="text-[10px] bg-red-50 text-red-700">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {row.error}
            </Badge>
          )}
          {row.warning && (
            <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700">
              {row.warning}
            </Badge>
          )}
        </div>

        <a
          href={row.website || "#"}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-[#144fd9] hover:underline break-all"
        >
          {row.domain || row.input}
        </a>

        {row.tagline && <p className="text-xs text-black/50 mt-1 line-clamp-2">{row.tagline}</p>}

        <div className="flex items-center gap-3 mt-2 text-[11px] text-black/40">
          <span>{row.logo ? "Logo found" : "No logo found"}</span>
          <span>·</span>
          <span>{row.cover ? "Cover image found" : "No cover image found"}</span>
        </div>

        {isDuplicate && (
          <label className="flex items-center gap-2 mt-2 text-xs text-black/60 cursor-pointer">
            <Checkbox
              checked={row.updateExisting}
              onCheckedChange={() => onToggleUpdate(row)}
              aria-label="Update images on the existing listing"
            />
            <RefreshCw className="w-3 h-3" />
            Update images on the existing “{row.existing_org_name}” listing instead of skipping
          </label>
        )}
      </div>

      {row.cover && (
        <div className="hidden sm:block w-32 h-16 rounded-lg overflow-hidden border border-black/8 shrink-0">
          <img src={row.cover} alt="" className="w-full h-full object-cover" />
        </div>
      )}
    </div>
  );
}