import React from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2 } from "lucide-react";

// The standing answers a vendor keeps, replayed on every GAIN standard solicitation.
export default function VendorAnswerEditor({ groups = [], drafts = {}, savedKeys = [], onChange, onSave }) {
  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.label}>
          <h3 className="font-semibold text-lg">{group.label}</h3>
          {group.description && <p className="text-sm text-black/55 mt-1 mb-4">{group.description}</p>}
          <div className="space-y-5 mt-3">
            {group.questions.map((entry) => (
              <div key={entry.key}>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <Label className="mb-0">{entry.question}</Label>
                  {savedKeys.includes(entry.key) && (
                    <Badge variant="outline" className="gap-1 text-green-700 border-green-200">
                      <CheckCircle2 className="w-3 h-3" /> Saved
                    </Badge>
                  )}
                  {(entry.standardNames || []).map((name) => (
                    <Badge key={name} variant="secondary" className="text-xs">
                      {name}
                    </Badge>
                  ))}
                </div>
                {entry.hint && <p className="text-xs text-black/50 mb-1">{entry.hint}</p>}
                <Textarea
                  value={drafts[entry.key] || ""}
                  onChange={(e) => onChange(entry.key, e.target.value)}
                  onBlur={() => onSave(entry.key, entry.question, drafts[entry.key] || "")}
                  rows={3}
                  placeholder="Your standing answer — saved when you click away"
                  aria-label={entry.question}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}