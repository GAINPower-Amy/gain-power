import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ExternalLink, GraduationCap } from "lucide-react";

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
    <div>
      <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3 flex items-center gap-2">
        <GraduationCap className="w-4 h-4" /> Trainings & Certifications
      </h2>
      <div className="space-y-4">
        {Object.entries(grouped).map(([provider, items]) => (
          <div key={provider}>
            <p className="text-xs font-bold text-black/50 mb-2">{provider}</p>
            <div className="flex flex-wrap gap-2">
              {items.map(t => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 border border-black/10 rounded-xl px-3 py-2 bg-black/[0.01] hover:border-black/25 transition-all"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#bffa30] shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-black leading-tight">{t.training_title}</p>
                    {t.completed_date && <p className="text-[10px] text-black/35">{t.completed_date}</p>}
                  </div>
                  {t.credential_url && (
                    <a
                      href={t.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-black/30 hover:text-black transition-colors ml-1"
                      title="View credential"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}