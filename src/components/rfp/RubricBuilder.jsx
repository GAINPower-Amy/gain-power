import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Eye, Lock } from "lucide-react";
import CriterionAnchorsEditor from "./CriterionAnchorsEditor";

export const DEFAULT_RUBRIC_CRITERIA = [
  { criterion: "Relevant experience", description: "Track record on comparable work", max_points: 30 },
  { criterion: "Approach & methodology", description: "Quality and clarity of the proposed plan", max_points: 30 },
  { criterion: "Team & capacity", description: "Who does the work and their available bandwidth", max_points: 20 },
  { criterion: "Budget & value", description: "Cost relative to the scope described", max_points: 20 },
];

export function totalRubricPoints(criteria = []) {
  return criteria.reduce((sum, c) => sum + (Number(c.max_points) || 0), 0);
}

export default function RubricBuilder({ rubric, onChange }) {
  const { data: templates = [] } = useQuery({
    queryKey: ["rubric-templates"],
    queryFn: () => base44.entities.RubricTemplate.list("-created_date"),
  });

  const criteria = rubric.criteria || [];
  const total = totalRubricPoints(criteria);

  const applyTemplate = (name) => {
    const template = templates.find((t) => t.name === name);
    if (!template) return;
    onChange({ criteria: (template.criteria || []).map((c) => ({ ...c })), template_name: template.name });
  };

  const patchCriterion = (index, patch) => {
    onChange({ criteria: criteria.map((c, i) => (i === index ? { ...c, ...patch } : c)) });
  };

  const addCriterion = () => {
    onChange({ criteria: [...criteria, { criterion: "", description: "", max_points: 10 }] });
  };

  const removeCriterion = (index) => {
    onChange({ criteria: criteria.filter((_, i) => i !== index) });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Scoring Rubric</CardTitle>
        <p className="text-sm text-black/60">
          Publish how proposals will be judged. Reviewers score each proposal against these criteria, and the
          rubric is shown to every vendor who reads this solicitation.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Start from a template */}
        <div>
          <Label className="mb-2 block">Start from a template</Label>
          <div className="flex flex-wrap gap-2">
            {templates.map((template) => (
              <Button
                key={template.id}
                type="button"
                variant={rubric.template_name === template.name ? "default" : "outline"}
                size="sm"
                onClick={() => applyTemplate(template.name)}
              >
                {template.name}
              </Button>
            ))}
            {templates.length === 0 && (
              <p className="text-sm text-black/50">No templates available yet — build your criteria below.</p>
            )}
          </div>
          <p className="text-xs text-black/50 mt-2">
            Loading a template replaces the criteria below. Adjust anything — weights and wording are yours.
          </p>
        </div>

        {/* Criteria */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label>Criteria</Label>
            <Badge variant="outline">{total} points total</Badge>
          </div>
          <div className="space-y-3">
            {criteria.map((criterion, index) => (
              <div key={index} className="border border-black/10 rounded-lg p-3 space-y-2">
                <div className="flex gap-3 items-start">
                  <Input
                    value={criterion.criterion || ""}
                    onChange={(e) => patchCriterion(index, { criterion: e.target.value })}
                    placeholder="Criterion name, e.g. Field track record"
                    aria-label={`Criterion ${index + 1} name`}
                  />
                  <Input
                    type="number"
                    min="1"
                    value={criterion.max_points ?? ""}
                    onChange={(e) => patchCriterion(index, { max_points: e.target.value })}
                    placeholder="Pts"
                    className="w-24 shrink-0"
                    aria-label={`Criterion ${index + 1} points`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-black/40 hover:text-red-600"
                    onClick={() => removeCriterion(index)}
                    aria-label={`Remove criterion ${index + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <Input
                  value={criterion.description || ""}
                  onChange={(e) => patchCriterion(index, { description: e.target.value })}
                  placeholder="What a strong answer looks like (optional)"
                  aria-label={`Criterion ${index + 1} description`}
                />
                <CriterionAnchorsEditor
                  anchors={criterion.anchors || []}
                  onChange={(anchors) => patchCriterion(index, { anchors })}
                />
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" size="sm" className="gap-2 mt-3" onClick={addCriterion}>
            <Plus className="w-4 h-4" />
            Add criterion
          </Button>
        </div>

        {/* Who sees the score */}
        <div>
          <Label className="mb-2 block">Who sees the scores?</Label>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChange({ visibility: "public" })}
              className={`text-left border rounded-lg p-3 transition-colors ${
                rubric.visibility === "public"
                  ? "border-black bg-black/5"
                  : "border-black/10 hover:border-black/30"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Eye className="w-4 h-4" />
                Share each vendor their score
                <Badge className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]">Recommended</Badge>
              </div>
              <p className="text-xs text-black/60 mt-1">
                Each vendor sees their own result and your overall feedback. It shows the process is fair and
                lifts the quality of the proposals you get next time.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onChange({ visibility: "private" })}
              className={`text-left border rounded-lg p-3 transition-colors ${
                rubric.visibility === "private"
                  ? "border-black bg-black/5"
                  : "border-black/10 hover:border-black/30"
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Lock className="w-4 h-4" />
                Keep scores internal
              </div>
              <p className="text-xs text-black/60 mt-1">
                Scores and feedback stay inside your organization. Use this when the shortlist decision is
                sensitive.
              </p>
            </button>
          </div>
        </div>

        {/* Thresholds */}
        <div>
          <Label className="mb-2 block">Decide from the score (optional)</Label>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs text-black/60 mb-1 block">Shortlist at or above (%)</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={rubric.shortlist ?? ""}
                onChange={(e) => onChange({ shortlist: e.target.value })}
                placeholder="e.g. 75"
                aria-label="Shortlist threshold"
              />
            </div>
            <div>
              <Label className="text-xs text-black/60 mb-1 block">Decline below (%)</Label>
              <Input
                type="number"
                min="1"
                max="100"
                value={rubric.decline ?? ""}
                onChange={(e) => onChange({ decline: e.target.value })}
                placeholder="e.g. 40"
                aria-label="Decline threshold"
              />
            </div>
          </div>
          <p className="text-xs text-black/50 mt-2">
            Leave these blank to decide every proposal yourself. A proposal that has already been decided is
            never changed by a threshold.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}