import React from "react";
import { Link } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { LibraryBig } from "lucide-react";

export default function StandardQuestionFields({ questions = [], answers = {}, reusedKeys = [], onChange }) {
  if (!questions.length) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-sm">Standard questions</p>
          <p className="text-xs text-black/50">
            Filled from your <Link to="/VendorAnswers" className="underline font-medium">answer library</Link> — edit
            anything that's specific to this project.
          </p>
        </div>
        {reusedKeys.length > 0 && (
          <Badge variant="outline" className="gap-1 shrink-0">
            <LibraryBig className="w-3 h-3" />
            {reusedKeys.length} from your library
          </Badge>
        )}
      </div>

      {questions.map((entry) => (
        <div key={entry.key}>
          <Label className="mb-1 block">{entry.question}</Label>
          {entry.hint && <p className="text-xs text-black/50 mb-1">{entry.hint}</p>}
          <Textarea
            value={answers[entry.key] || ""}
            onChange={(e) => onChange(entry.key, e.target.value)}
            rows={3}
            placeholder="Your answer"
            aria-label={entry.question}
          />
          {reusedKeys.includes(entry.key) && <p className="text-xs text-green-700 mt-1">Reused from your library</p>}
        </div>
      ))}
    </div>
  );
}