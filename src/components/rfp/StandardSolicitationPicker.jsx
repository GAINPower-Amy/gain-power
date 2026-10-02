import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";

export default function StandardSolicitationPicker({ adoptedName, questions = [], onQuestionsChange, onAdopt }) {
  const { data: standards = [] } = useQuery({
    queryKey: ["standard-solicitations"],
    queryFn: () => base44.entities.StandardSolicitation.filter({ is_stock: true }, "name"),
  });

  if (!standards.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Post a GAIN standard solicitation</CardTitle>
        <p className="text-sm text-black/60">
          Adopt a standard and the scope scaffold, requirements, common questions and rubric come with it.
          Vendors who have already answered the common questions respond in minutes, and you receive
          proposals you can compare line for line.
        </p>
        <p className="text-xs text-black/40 mt-2">
          GAIN standards are informed by how the most rigorous campaign operations — including the DCCC's
          own vendor intake process — approach evaluation. This isn't an endorsement by or affiliation with
          the DCCC.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {standards.map((standard) => {
          const adopted = adoptedName === standard.name;
          return (
            <div key={standard.id} className="border border-black/10 rounded-lg p-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm">{standard.name}</p>
                    {adopted && (
                      <Badge className="bg-[#12ccf7] text-black hover:bg-[#12ccf7] gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Adopted
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-black/60 mt-1">{standard.summary}</p>
                  <p className="text-xs text-black/40 mt-1">
                    {(standard.questions || []).length} questions · {(standard.rubric_criteria || []).length} rubric
                    criteria
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={adopted ? "outline" : "default"}
                  onClick={() => onAdopt(standard)}
                >
                  {adopted ? "Re-apply" : "Adopt"}
                </Button>
              </div>
            </div>
          );
        })}

        {questions.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-sm font-semibold mb-1">Questions respondents will answer</p>
            <p className="text-xs text-black/50 mb-3">
              Common questions are worded exactly as they are across every GAIN standard, so vendors can answer
              from their library. Edit or remove anything your project doesn't need.
            </p>
            <div className="space-y-2">
              {questions.map((entry, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={entry.question || ""}
                    onChange={(e) =>
                      onQuestionsChange(questions.map((q, i) => (i === index ? { ...q, question: e.target.value } : q)))
                    }
                    placeholder="Question the vendor answers"
                    aria-label={`Question ${index + 1}`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-black/40 hover:text-red-600"
                    onClick={() => onQuestionsChange(questions.filter((_, i) => i !== index))}
                    aria-label={`Remove question ${index + 1}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-2 mt-3"
              onClick={() => onQuestionsChange([...questions, { question: "", hint: "" }])}
            >
              <Plus className="w-4 h-4" />
              Add question
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}