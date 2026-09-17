import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Building2, Download, Loader2, Sparkles, Upload, Wand2 } from "lucide-react";
import FirmImportRow from "@/components/admin/FirmImportRow";

const ORG_TYPE_OPTIONS = [
  ["political_consulting", "Political Consulting"],
  ["tech_data_vendor", "Technology / Data Vendor"],
  ["creative_media_vendor", "Creative / Media Vendor"],
  ["legal_compliance_accounting", "Legal, Compliance & Accounting"],
  ["fundraising_vendor", "Fundraising Vendor"],
  ["field_organizing_vendor", "Field & Organizing Vendor"],
  ["training_coaching", "Training & Coaching"],
  ["nonprofit_advocacy", "Nonprofit / Advocacy"],
  ["academic_institute", "Academic / Institute"],
  ["other", "Other"],
];

const EXAMPLE = `Name, Website, Type (optional), Services (optional, separated by ;)
SoSha, https://www.sosha.ai/, tech_data_vendor, Social Amplification Platform; Word-of-Mouth Analytics
Arabella Advisors, https://www.arabellaadvisors.com/, political_consulting`;

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const splitCells = (line) =>
  line.includes("\t") ? line.split("\t") : line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/);

const cleanCell = (value) => String(value ?? "").trim().replace(/^"(.*)"$/s, "$1").trim();

function parseInput(text) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^(name|firm|organization|org)\b.*\b(website|url|site|link)\b/i.test(line))
    .map((line) => {
      const cells = splitCells(line).map(cleanCell);
      let name = cells[0] || "";
      let website = cells[1] || "";
      if (cells.length === 1) {
        const single = cells[0];
        if (!/\s/.test(single) && (/^(https?:\/\/|www\.)/i.test(single) || /\.[a-z]{2,}(\/|$)/i.test(single))) {
          website = single;
          name = "";
        }
      } else if (/^(https?:\/\/|www\.)/i.test(name) && !/^(https?:\/\/|www\.)/i.test(website)) {
        const swap = name;
        name = website;
        website = swap;
      }
      return { name, website, org_type: (cells[2] || "").toLowerCase(), services: cells[3] || "" };
    })
    .filter((row) => row.website);
}

export default function AdminFirmImport() {
  const [csvText, setCsvText] = useState("");
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [importing, setImporting] = useState(false);
  const [summary, setSummary] = useState(null);
  const [defaults, setDefaults] = useState({
    org_type: "political_consulting",
    categorySlug: "",
    listPublicly: true,
  });

  useEffect(() => {
    base44.entities.ServiceCategory
      .list("sort_order", 500)
      .then((list) => {
        const sorted = [...list].sort((a, b) => {
          if (a.level !== b.level) return a.level === "marketplace_category" ? -1 : 1;
          return (a.sort_order || 0) - (b.sort_order || 0);
        });
        setCategories(sorted);
      })
      .catch(() => setCategories([]));
  }, []);

  const handleFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result || ""));
    reader.readAsText(file);
    event.target.value = "";
  };

  const runScan = async () => {
    const parsed = parseInput(csvText);
    if (!parsed.length) return toast.error("Add at least one firm with a website address.");
    setSummary(null);
    setScanning(true);
    const collected = [];
    try {
      for (let i = 0; i < parsed.length; i += 10) {
        const chunk = parsed.slice(i, i + 10);
        const response = await base44.functions.invoke("fetchProviderBrandAssets", {
          targets: chunk.map(({ name, website }) => ({ name, website })),
        });
        const results = response?.data?.results || [];
        results.forEach((result, index) => {
          const source = chunk[index] || {};
          collected.push({
            ...result,
            name: result.name || source.name || result.domain || "",
            org_type: source.org_type,
            services: source.services,
            checked: result.status === "ok" && !result.existing_org_id,
            updateExisting: false,
          });
        });
      }
      setRows(collected);
      const usable = collected.filter((row) => row.status === "ok").length;
      toast.success(`Read ${usable} of ${collected.length} site(s)`);
    } catch (error) {
      toast.error("Could not read those websites: " + (error?.response?.data?.error || error?.message || "error"));
    }
    setScanning(false);
  };

  const toggleRow = (row) =>
    setRows((prev) => prev.map((r) => (r === row ? { ...r, checked: !r.checked } : r)));
  const toggleUpdate = (row) =>
    setRows((prev) => prev.map((r) => (r === row ? { ...r, updateExisting: !r.updateExisting } : r)));
  const renameRow = (row, name) =>
    setRows((prev) => prev.map((r) => (r === row ? { ...r, name } : r)));

  const runImport = async () => {
    const selected = rows.filter((row) => row.status === "ok" && (row.existing_org_id ? row.updateExisting : row.checked));
    if (!selected.length) return toast.error("Nothing selected — tick the firms you want to add.");
    setImporting(true);
    const result = { created: 0, updated: 0, services: 0, failures: [] };
    for (const row of selected) {
      try {
        if (row.existing_org_id) {
          const patch = {};
          if (row.logo) patch.logo = row.logo;
          if (row.cover) patch.cover_image = row.cover;
          if (Object.keys(patch).length) {
            await base44.entities.Organization.update(row.existing_org_id, patch);
            result.updated += 1;
          }
          continue;
        }
        const payload = {
          org_name: row.name,
          slug: slugify(row.name) || row.domain,
          org_type: row.org_type || defaults.org_type,
          website: row.website,
          organization_status: "active",
          claim_status: "unclaimed",
          is_verified: false,
          verification_status: "unverified",
          join_marketplace: true,
          open_to_selling_online: true,
          availability_status: "accepting_clients",
          listing_status: defaults.listPublicly ? "public" : "unlisted",
          status: defaults.listPublicly ? "approved" : "pending_approval",
        };
        if (row.logo) payload.logo = row.logo;
        if (row.cover) payload.cover_image = row.cover;
        if (row.tagline) payload.tagline = row.tagline;

        const org = await base44.entities.Organization.create(payload);
        result.created += 1;

        const titles = String(row.services || "")
          .split(";")
          .map((title) => title.trim())
          .filter(Boolean);
        if (titles.length && defaults.categorySlug) {
          await base44.entities.ProviderService.bulkCreate(
            titles.map((title) => ({
              provider_type: "organization",
              provider_org_id: org.id,
              provider_name: org.org_name,
              service_category_slug: defaults.categorySlug,
              title,
              status: "active",
              request_quote_enabled: true,
              contact_enabled: true,
              classification_status: "self_reported",
              classification_source: "directory_import",
              evidence_url: row.website,
            }))
          );
          result.services += titles.length;
        }
      } catch (error) {
        result.failures.push(`${row.name}: ${error?.response?.data?.error || error?.message || "failed"}`);
      }
    }
    setSummary(result);
    setImporting(false);
    toast.success(`Added ${result.created} firm(s)${result.updated ? `, refreshed ${result.updated}` : ""}`);
  };

  const okCount = rows.filter((row) => row.status === "ok").length;
  const selectedCount = rows.filter((row) => row.status === "ok" && (row.existing_org_id ? row.updateExisting : row.checked)).length;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-2">
        <Building2 className="w-6 h-6 text-[#144fd9]" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Bulk Import Firms</h1>
      </div>
      <p className="text-black/50 text-sm mb-8 max-w-2xl">
        Paste or upload a list of firms and we’ll read each firm’s own website to pull their logo, cover image, name
        and one-line description. Nothing is saved until you review the results and import.
      </p>

      <div className="border border-black/8 rounded-2xl p-5 bg-white mb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-semibold flex items-center gap-2">
            <Upload className="w-4 h-4" /> 1. Your list
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer text-[#144fd9]">
            <Upload className="w-3 h-3" /> Upload CSV
            <input type="file" accept=".csv,.txt,text/csv,text/plain" className="hidden" onChange={handleFile} />
          </label>
        </div>
        <Textarea
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          rows={7}
          aria-label="Firm list"
          placeholder={EXAMPLE}
          className="font-mono text-xs"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
          <p className="text-[11px] text-black/40">
            One firm per line: Name, Website, and optionally Type and Services. Columns can be comma or tab separated.
          </p>
          <Button onClick={runScan} disabled={scanning} className="rounded-full">
            {scanning ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Wand2 className="w-4 h-4 mr-2" />}
            {scanning ? "Reading websites…" : "Read websites"}
          </Button>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="border border-black/8 rounded-2xl p-5 bg-white mb-6">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4" /> 2. Review what we found ({okCount} of {rows.length} readable)
          </h2>
          <div className="space-y-3">
            {rows.map((row, index) => (
              <FirmImportRow
                key={`${row.website || row.input}-${index}`}
                row={row}
                onToggle={toggleRow}
                onToggleUpdate={toggleUpdate}
                onNameChange={renameRow}
              />
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 mt-6 pt-5 border-t border-black/8">
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">
              Default firm type
              <select
                value={defaults.org_type}
                onChange={(e) => setDefaults({ ...defaults, org_type: e.target.value })}
                className="mt-1 w-full h-9 rounded-md border border-black/15 bg-white px-2 text-sm font-normal text-black"
              >
                {ORG_TYPE_OPTIONS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide">
              Service category for listed services
              <select
                value={defaults.categorySlug}
                onChange={(e) => setDefaults({ ...defaults, categorySlug: e.target.value })}
                className="mt-1 w-full h-9 rounded-md border border-black/15 bg-white px-2 text-sm font-normal text-black"
              >
                <option value="">— none —</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.level === "service_family" ? "    " : ""}
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-black/50 uppercase tracking-wide flex flex-col justify-end">
              <span className="flex items-center gap-2 text-sm font-normal text-black mb-1">
                <input
                  type="checkbox"
                  checked={defaults.listPublicly}
                  onChange={(e) => setDefaults({ ...defaults, listPublicly: e.target.checked })}
                  className="w-4 h-4"
                />
                List publicly straight away
              </span>
              <span className="text-[11px] font-normal normal-case text-black/40">
                Off means they’re saved but hidden until you approve them.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6">
            <Badge variant="outline" className="text-[10px]">{selectedCount} selected</Badge>
            <Button onClick={runImport} disabled={importing} className="rounded-full">
              {importing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
              {importing ? "Importing…" : `Import ${selectedCount} firm(s)`}
            </Button>
          </div>
        </div>
      )}

      {summary && (
        <div className="border border-black/8 rounded-2xl p-5 bg-white">
          <h2 className="font-semibold mb-3">Done</h2>
          <p className="text-sm text-black/60">
            Added {summary.created} firm(s)
            {summary.updated ? `, refreshed images on ${summary.updated} existing listing(s)` : ""}
            {summary.services ? `, created ${summary.services} service(s)` : ""}.
          </p>
          {summary.failures.length > 0 && (
            <ul className="mt-3 space-y-1 text-xs text-red-500">
              {summary.failures.map((failure) => (
                <li key={failure}>{failure}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}