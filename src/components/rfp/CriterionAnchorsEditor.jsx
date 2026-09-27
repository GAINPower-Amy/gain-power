import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, ChevronDown, ChevronRight } from "lucide-react";

// Repeatable points+label anchor list for a single rubric criterion.
// Anchors are optional per criterion, so this stays collapsed and quiet
// until the author adds one — criteria without anchors never look broken.
export default function CriterionAnchorsEditor({ anchors = [], onChange }) {
  const [open, setOpen] = useState(anchors.length > 0);

  const patch = (index, field, value) =>
    onChange(anchors.map((a, i) => (i === index ? { ...a, [field]: value } : a)));
  const add = () => {
    setOpen(true);
    onChange([...anchors, { points: "", label: "" }]);
  };
  const remove = (index) => onChange(anchors.filter((_, i) => i !== index));

  const count = anchors.filter((a) => String(a.points).trim() !== "" || String(a.label).trim() !== "").length;

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="text-xs text-black/50 hover:text-black/80 flex items-center gap-1"
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        Scoring anchors{count > 0 ? ` (${count})` : ""}
        <span className="text-black/30">— optional</span>
      </button>
      {open && (
        <div className="mt-2 space-y-2">
          <p className="text-xs text-black/40">
            Describe what each score level means so reviewers score consistently.
          </p>
          {anchors.map((anchor, index) => (
            <div key={index} className="flex gap-2 items-center">
              <Input
                type="number"
                min="0"
                value={anchor.points ?? ""}
                onChange={(e) => patch(index, "points", e.target.value)}
                placeholder="Pts"
                className="w-20 shrink-0"
                aria-label={`Anchor ${index + 1} points`}
              />
              <Input
                value={anchor.label || ""}
                onChange={(e) => patch(index, "label", e.target.value)}
                placeholder="e.g. Vague, no specifics"
                aria-label={`Anchor ${index + 1} label`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-black/40 hover:text-red-600"
                onClick={() => remove(index)}
                aria-label={`Remove anchor ${index + 1}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" className="gap-1" onClick={add}>
            <Plus className="w-3.5 h-3.5" />
            Add anchor
          </Button>
        </div>
      )}
    </div>
  );
}