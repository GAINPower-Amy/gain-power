import React from "react";
import PageMeta from "@/components/shared/PageMeta";

const sections = [
  {
    title: "Who should recommend a provider?",
    body: "Submit a recommendation when you have direct professional knowledge of the provider's work. That may include hiring or paying the provider, working for an organization that hired them, partnering or collaborating on a project, working together as prime and subcontractor, directly observing their work as a colleague, or using their technology or product.",
  },
  {
    title: "What makes a useful recommendation?",
    body: "Tell members what the provider actually did, the kind of project or organization involved, when and where the work happened when relevant, the services you used, what stood out, and what kinds of clients or projects you would recommend them for. Specific professional context is more useful than generic praise.",
  },
  {
    title: "Be accurate about the relationship",
    body: "Do not invent or exaggerate a client relationship, project, role, result, budget, credential, or other material fact. Disclose the kind of relationship you had with the provider. GAIN may ask for additional information to verify the relationship.",
  },
  {
    title: "Choose the visibility that fits",
    body: "Where available, you can choose public attribution, attribution visible only to approved GAIN members, or verified-anonymous publication. GAIN may still retain private identity information necessary to verify and administer the recommendation even when your published recommendation is anonymous.",
  },
  {
    title: "No ratings or pay-to-play",
    body: "GAIN does not use star ratings for professional recommendations. Providers may not buy a higher recommendation ranking, require a positive recommendation as a condition of service, or coordinate fabricated recommendations. GAIN may label or remove content when we find manipulation or undisclosed conflicts.",
  },
  {
    title: "Provider responses and disputes",
    body: "A provider may publish a professional response or privately dispute a factual issue with GAIN. Providers do not approve recommendations and disagreement alone is not a reason for removal. GAIN may correct, limit, reject or remove content when verification fails or when content violates these guidelines or other platform policies.",
  },
  {
    title: "What does not belong in a recommendation",
    body: "Harassment, threats, discriminatory attacks, doxxing, private personal information, knowingly false statements, speculation presented as fact, unrelated political attacks, confidential information you are not authorized to disclose, or complaints from people without relevant professional experience do not belong in recommendations.",
  },
  {
    title: "Concerns, misconduct and safety issues",
    body: "A serious concern does not need to be turned into a public negative review. GAIN maintains separate reporting and dispute processes for allegations of fraud, abuse, safety issues, misconduct, factual disputes and other concerns that may require confidential handling.",
  },
  {
    title: 'What "Verified" means',
    body: "A Verified Experience label means GAIN took steps to confirm the professional relationship or relevant context. It does not mean GAIN independently audited every statement, guarantees the provider's work, or predicts how the provider will perform for someone else.",
  },
];

export default function RecommendationGuidelines() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Recommendation Guidelines | GAIN Power" />

      {/* Hero */}
      <section className="bg-black text-white py-20 md:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-5">PROFESSIONAL TRUST</p>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-[1.05] mb-6">
            Recommendation Guidelines
          </h1>
          <p className="text-xl md:text-2xl text-white/70 leading-relaxed max-w-3xl">
            Professional trust, not popularity.
          </p>
        </div>
      </section>

      {/* Intro */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="border-l-4 border-[#12ccf7] bg-[#12ccf7]/5 pl-6 md:pl-8 py-6 rounded-r-2xl">
            <p className="text-lg md:text-xl text-black/70 leading-relaxed">
              GAIN Power recommendations are designed to help people make better professional decisions. They are not star ratings, a scorecard, or a public complaint board. A useful recommendation explains what you know from direct experience and gives other members enough context to judge whether that experience is relevant to their needs.
            </p>
          </div>
        </div>
      </section>

      {/* Guidelines */}
      <section className="pb-16 md:pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="space-y-10">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="text-xl md:text-2xl font-bold tracking-tight text-black mb-3 flex items-baseline gap-3">
                  <span className="text-[#144fd9] font-black text-sm uppercase tracking-wider shrink-0">›</span>
                  {section.title}
                </h2>
                <p className="text-base md:text-lg text-black/70 leading-relaxed pl-7">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Goal callout */}
      <section className="bg-[#bffa30] py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-4">OUR GOAL</p>
          <p className="text-xl md:text-2xl font-bold text-black leading-relaxed max-w-3xl mx-auto">
            A professional reference network where members can understand who has done the work, what kind of work they have done, who knows their work, and whether that experience is relevant to the decision in front of them.
          </p>
        </div>
      </section>
    </div>
  );
}