import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

// Optional tiered-award structure for an RFP (e.g. HDAF's "one caucus partner
// + a preferred vendor bench"). Collapsed and quiet when empty, so RFPs that
// keep the standard shortlist/decline/awarded flow see nothing different.
export default function AwardTiersEditor({ tiers = [], onChange }) {
  const [open, setOpen] = useState(tiers.length > 0);

  const patch = (index, field, value) =>
    onChange(tiers.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
  const add = () => {
    setOpen(true);
    onChange([...tiers, { name: "", description: "", max_winners: "" }]);
  };
  const remove = (index) => onChange(tiers.filter((_, i) => i !== index));

  const count = tiers.filter((t) => String(t.name || "").trim()).length;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="text-sm font-medium text-black/70 flex items-center gap-1"
      >
        {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        Award tiers{count > 0 ? ` (${count})` : ""}
        <span className="text-xs text-black/40">— optional</span>
      </button>
      {!open && (
        <p className="text-xs text-black/45 mt-1">
          For tiered awards (e.g. one caucus partner + a preferred vendor bench). Leave empty for the
          standard shortlist / decline / awarded flow.
        </p>
      )}
      {open && (
        <div className="mt-3 space-y-3">
          <p className="text-xs text-black/50">
            Awarded proposals are assigned to one of these tiers. Leave “Max winners” blank for an
            unlimited bench.
          </p>
          {tiers.map((tier, index) => (
            <div key={index} className="border border-black/10 rounded-lg p-3 space-y-2">
              <div className="flex gap-2 items-center">
                <Input
                  value={tier.name || ""}
                  onChange={(e) => patch(index, "name", e.target.value)}
                  placeholder="Tier name (e.g. Caucus Partner)"
                  aria-label={`Tier ${index + 1} name`}
                />
                <Input
                  type="number"
                  min="0"
                  value={tier.max_winners ?? ""}
                  onChange={(e) => patch(index, "max_winners", e.target.value)}
                  placeholder="Max winners"
                  className="w-44 shrink-0"
                  aria-label={`Tier ${index + 1} max winners`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0 text-black/40 hover:text-red-600"
                  onClick={() => remove(index)}
                  aria-label={`Remove tier ${index + 1}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <Input
                value={tier.description || ""}
                onChange={(e) => patch(index, "description", e.target.value)}
                placeholder="What this tier means (optional)"
                aria-label={`Tier ${index + 1} description`}
              />
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
            <Plus className="w-4 h-4" />
            Add tier
          </Button>
        </div>
      )}
    </div>
  );
}