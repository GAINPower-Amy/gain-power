import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";

export default function StandardQuestionsEditor({ questions = [], onChange }) {
  const patch = (index, field, value) =>
    onChange(questions.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)));

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <Label>Questions respondents answer</Label>
        <span className="text-xs text-black/50">{questions.length} questions</span>
      </div>
      <p className="text-xs text-black/50 mb-3">
        Write the common questions the same way as the other standards — identical wording is what lets one
        standing answer cover them all.
      </p>
      <div className="space-y-3">
        {questions.map((entry, index) => (
          <div key={index} className="border border-black/10 rounded-lg p-3 space-y-2">
            <div className="flex gap-2">
              <Input
                value={entry.question || ""}
                onChange={(e) => patch(index, "question", e.target.value)}
                placeholder="Question the vendor answers"
                aria-label={`Question ${index + 1}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0 text-black/40 hover:text-red-600"
                onClick={() => onChange(questions.filter((_, i) => i !== index))}
                aria-label={`Remove question ${index + 1}`}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <Input
              value={entry.hint || ""}
              onChange={(e) => patch(index, "hint", e.target.value)}
              placeholder="What a strong answer covers (optional)"
              aria-label={`Hint ${index + 1}`}
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-2 mt-3"
        onClick={() => onChange([...questions, { question: "", hint: "" }])}
      >
        <Plus className="w-4 h-4" />
        Add question
      </Button>
    </div>
  );
}