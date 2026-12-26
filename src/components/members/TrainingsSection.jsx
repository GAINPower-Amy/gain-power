import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ExternalLink, GraduationCap } from "lucide-react";

// Self-contained card: it renders nothing at all when the member has no
// trainings, so the profile never shows an empty bordered box.
export default function TrainingsSection({ memberEmail }) {
  const { data: trainings = [] } = useQuery({
    queryKey: ["member-trainings-view", memberEmail],
    queryFn: () => base44.entities.MemberTraining.filter({ member_email: memberEmail }),
    enabled: !!memberEmail,
  });

  if (!trainings.length) return null;

  // Group by provider
  const grouped = trainings.reduce((acc, t) => {
    const key = t.provider || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(t);
    return acc;
  }, {});

  return (
    <section
      aria-label="Trainings and certifications"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
    >
      <h2 className="mb-4 flex items-center gap-2 text-base font-bold tracking-tight text-slate-900">
        <GraduationCap aria-hidden="true" className="w-4 h-4 text-[#144fd9]" /> Trainings &amp; certifications
      </h2>
      <div className="space-y-4">
        {Object.entries(grouped).map(([provider, items]) => (
          <div key={provider}>
            <p className="text-xs font-bold text-slate-500 mb-2">{provider}</p>
            <div className="flex flex-wrap gap-2">
              {items.map(t => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2 bg-slate-50/60 hover:border-slate-300 transition-colors"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#bffa30] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900 leading-tight">{t.training_title}</p>
                    {t.completed_date && <p className="text-[10px] text-slate-500">{t.completed_date}</p>}
                  </div>
                  {t.credential_url && (
                    <a
                      href={t.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-slate-400 hover:text-slate-900 transition-colors ml-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2"
                      title="View credential"
                    >
                      <ExternalLink aria-hidden="true" className="w-3 h-3" />
                      <span className="sr-only">View credential for {t.training_title}</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}