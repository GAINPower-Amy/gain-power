import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2 } from "lucide-react";
import CriterionAnchorsEditor from "@/components/rfp/CriterionAnchorsEditor";

export default function StandardCriteriaEditor({ criteria = [], onChange }) {
  const patch = (index, field, value) =>
    onChange(criteria.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)));
  const total = criteria.reduce((sum, entry) => sum + (Number(entry.max_points) || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <Label>Scoring criteria</Label>
        <Badge variant="outline">{total} points total</Badge>
      </div>
      <p className="text-xs text-black/50 mb-3">
        Every solicitation posted from this standard starts with these criteria and weights. The posting
        organization can still adjust them.
      </p>
      <div className="space-y-3">
        {criteria.map((entry, index) => (
          <div key={index} className="border border-black/10 rounded-lg p-3 space-y-2">
            <div className="flex gap-2">
              <Input
                value={entry.criterion || ""}
                onChange={(e) => patch(index, "criterion", e.target.value)}
                placeholder="Criterion name"
                aria-label={`Criterion ${index + 1} name`}
              />
              <Input
                type="number"
                min="0"
                value={entry.max_points ?? ""}
                onChange={(e) => patch(index, "max_points", e.target.value)}
                placeholder="Pts"
                className="w-24 shrink-0"
                aria-label={`Criterion ${index + 1} points`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-black/40 hover:text-red-600"
                onClick={() => onChange(criteria.filter((_, i) => i !== index))}
                aria-label={`Remove criterion ${index + 1}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <Input
              value={entry.description || ""}
              onChange={(e) => patch(index, "description", e.target.value)}
              placeholder="What a strong answer looks like (optional)"
              aria-label={`Criterion ${index + 1} description`}
            />
            <CriterionAnchorsEditor
              anchors={entry.anchors || []}
              onChange={(anchors) => patch(index, "anchors", anchors)}
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2 mt-3"
        onClick={() => onChange([...criteria, { criterion: "", description: "", max_points: 20 }])}
      >
        <Plus className="w-4 h-4" />
        Add criterion
      </Button>
    </div>
  );
}