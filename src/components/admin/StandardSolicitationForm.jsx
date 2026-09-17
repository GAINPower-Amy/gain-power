import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Save, X } from "lucide-react";
import StandardQuestionsEditor from "./StandardQuestionsEditor";
import StandardCriteriaEditor from "./StandardCriteriaEditor";

export default function StandardSolicitationForm({ value, onChange, onSave, onCancel, saving }) {
  const patch = (fields) => onChange({ ...value, ...fields });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{value.id ? "Edit standard" : "Publish a new GAIN standard"}</CardTitle>
        <p className="text-sm text-black/60">
          A published standard appears on every organization's RFP form. Adopting it fills their scope scaffold,
          requirements, questions and rubric — and its questions become reusable in every vendor's answer library.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <Label>Standard name *</Label>
            <Input
              value={value.name || ""}
              onChange={(e) => patch({ name: e.target.value })}
              placeholder="GAIN Standard: Direct Mail"
            />
          </div>
          <div>
            <Label>Category</Label>
            <Input
              value={value.category || ""}
              onChange={(e) => patch({ category: e.target.value })}
              placeholder="e.g. mail"
            />
          </div>
        </div>

        <div>
          <Label>Summary</Label>
          <Input
            value={value.summary || ""}
            onChange={(e) => patch({ summary: e.target.value })}
            placeholder="One sentence on when an organization should use this standard"
          />
        </div>

        <div>
          <Label>Scope prompts</Label>
          <p className="text-xs text-black/50 mb-1">
            One per line. These become the scope scaffold in the solicitation the organization publishes.
          </p>
          <Textarea
            value={(value.scope_prompts || []).join("\n")}
            onChange={(e) => patch({ scope_prompts: e.target.value.split("\n") })}
            rows={4}
            placeholder={"The outcome we're buying\nThe audience we need to reach\nThe budget available"}
            aria-label="Scope prompts"
          />
        </div>

        <div>
          <Label>Requirements</Label>
          <Textarea
            value={value.requirements || ""}
            onChange={(e) => patch({ requirements: e.target.value })}
            rows={4}
            placeholder="Standard expectations, compliance and reporting requirements..."
            aria-label="Requirements"
          />
        </div>

        <div>
          <Label>Services this standard targets</Label>
          <p className="text-xs text-black/50 mb-1">
            Comma separated. Use the RFP form's service names (Digital Ads, Field Organizing, Polling, Data
            Analytics, Texting, ...) so the match and notify automation reaches the right vendors.
          </p>
          <Input
            value={(value.service_tags || []).join(", ")}
            onChange={(e) => patch({ service_tags: e.target.value.split(",") })}
            placeholder="Digital Ads, Data Analytics"
          />
        </div>

        <StandardQuestionsEditor
          questions={value.questions || []}
          onChange={(questions) => patch({ questions })}
        />

        <StandardCriteriaEditor
          criteria={value.rubric_criteria || []}
          onChange={(rubric_criteria) => patch({ rubric_criteria })}
        />

        <div className="flex gap-3">
          <Button onClick={onSave} disabled={saving} className="gap-2">
            <Save className="w-4 h-4" />
            {saving ? "Saving..." : value.id ? "Save standard" : "Publish standard"}
          </Button>
          <Button variant="outline" onClick={onCancel} disabled={saving} className="gap-2">
            <X className="w-4 h-4" />
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}