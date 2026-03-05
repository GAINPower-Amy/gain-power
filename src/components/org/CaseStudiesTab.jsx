import React from "react";
import { BookOpen, Quote } from "lucide-react";

export default function CaseStudiesTab({ caseStudies }) {
  if (caseStudies.length === 0) {
    return (
      <div className="text-center py-12 text-black/30">
        <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">No case studies yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {caseStudies.map((cs) => (
        <div key={cs.id} className="border border-black/8 rounded-2xl overflow-hidden">
          {cs.featured_image && (
            <img src={cs.featured_image} alt={cs.title} className="w-full h-48 object-cover" />
          )}
          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
              <div>
                <h3 className="font-bold text-lg">{cs.title}</h3>
                {cs.client_name && (
                  <p className="text-sm text-black/40 mt-0.5">Client: {cs.client_name}</p>
                )}
              </div>
              {cs.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {cs.tags.map((t) => (
                    <span key={t} className="text-[10px] bg-black/5 px-2.5 py-1 rounded-full font-medium">{t}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {cs.challenge && (
                <div className="bg-red-50/50 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-2">Challenge</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.challenge}</p>
                </div>
              )}
              {cs.solution && (
                <div className="bg-[#12ccf7]/5 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0a8fb0] mb-2">Solution</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.solution}</p>
                </div>
              )}
              {cs.result && (
                <div className="bg-green-50/50 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-green-700 mb-2">Result</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.result}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}