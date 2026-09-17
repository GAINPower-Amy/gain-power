import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import VendorAnswerEditor from "@/components/rfp/VendorAnswerEditor";
import { CORE_QUESTIONS, questionKey, answerMap } from "@/lib/standardQuestions";

export default function VendorAnswers() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState({});
  const [savedKeys, setSavedKeys] = useState([]);
  const [saving, setSaving] = useState(false);

  const { data: answers = [] } = useQuery({
    queryKey: ["vendor-answers", user?.email],
    queryFn: () => base44.entities.VendorAnswer.filter({ owner_email: user.email }, "-updated_date"),
    enabled: !!user?.email,
  });

  const { data: standards = [] } = useQuery({
    queryKey: ["standard-solicitations"],
    queryFn: () => base44.entities.StandardSolicitation.filter({ is_stock: true }, "name"),
  });

  const savedAnswers = answerMap(answers);

  useEffect(() => {
    if (!answers.length) return;
    setDrafts((prev) => ({ ...answerMap(answers), ...prev }));
  }, [answers]);

  // Common questions first; anything only certain standards ask is listed with its standards.
  const coreKeys = CORE_QUESTIONS.map((q) => questionKey(q.question));
  const extras = {};
  standards.forEach((standard) =>
    (standard.questions || []).forEach((q) => {
      const key = questionKey(q.question);
      if (coreKeys.includes(key)) return;
      if (!extras[key]) extras[key] = { key, question: q.question, hint: q.hint, standardNames: [] };
      if (!extras[key].standardNames.includes(standard.name)) extras[key].standardNames.push(standard.name);
    })
  );

  const groups = [
    {
      label: "Common to every GAIN standard",
      description:
        "Every GAIN standard solicitation asks these same questions. Answer them once and they follow you into every response.",
      questions: CORE_QUESTIONS.map((q) => ({ ...q, key: questionKey(q.question) })),
    },
    ...(Object.values(extras).length
      ? [
          {
            label: "Asked on specific standards",
            description: "Kept ready so the standards that ask them come pre-filled too.",
            questions: Object.values(extras),
          },
        ]
      : []),
  ];

  const persist = async (key, question, value, quiet = false) => {
    if (!value.trim()) return;
    const existing = answers.find((entry) => (entry.question_key || questionKey(entry.question)) === key);
    if (existing?.answer === value) return;
    try {
      if (existing) {
        await base44.entities.VendorAnswer.update(existing.id, { answer: value, question });
      } else {
        await base44.entities.VendorAnswer.create({
          owner_email: user.email,
          question_key: key,
          question,
          answer: value,
        });
      }
      setSavedKeys((prev) => [...new Set([...prev, key])]);
      queryClient.invalidateQueries({ queryKey: ["vendor-answers"] });
      if (!quiet) toast.success("Saved to your library");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const saveAll = async () => {
    const changed = groups
      .flatMap((group) => group.questions)
      .filter((entry) => {
        const value = drafts[entry.key] || "";
        return value.trim() && value !== (savedAnswers[entry.key] || "");
      });
    if (!changed.length) {
      toast.info("Your answers are already up to date");
      return;
    }
    setSaving(true);
    try {
      for (const entry of changed) {
        await persist(entry.key, entry.question, drafts[entry.key], true);
      }
      toast.success("Saved to your library");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-xs font-bold uppercase tracking-wider text-black/40">Answer library</p>
        <h1 className="text-3xl font-black mt-2">Answer once, respond everywhere</h1>
        <p className="text-black/60 mt-3">
          Keep your standing answers here. Any GAIN standard solicitation you respond to arrives with these
          filled in, so you only write what's specific to that project.
        </p>

        <Card className="mt-8">
          <CardContent className="pt-6">
            <VendorAnswerEditor
              groups={groups}
              drafts={drafts}
              savedKeys={savedKeys}
              onChange={(key, value) => setDrafts((prev) => ({ ...prev, [key]: value }))}
              onSave={persist}
            />

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button onClick={saveAll} disabled={saving}>
                {saving ? "Saving..." : "Save my answers"}
              </Button>
              <p className="text-xs text-black/50">Answers also save when you move to another field.</p>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/standard-solicitations">Browse GAIN standard solicitations</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/ProcurementProjects">View RFPs you're already in</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}