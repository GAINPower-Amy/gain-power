import React from "react";
import PageMeta from "../components/shared/PageMeta";

export default function RecommendationGuidelines() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Recommendation Guidelines" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">Recommendation Guidelines</h1>
        <p className="text-black/50 font-medium mb-10">Professional trust, not popularity.</p>
        <div className="prose prose-slate max-w-none">
          <p>GAIN Power recommendations are designed to help people make better professional decisions. They are not star ratings, a scorecard, or a public complaint board. A useful recommendation explains what you know from direct experience and gives other members enough context to judge whether that experience is relevant to their needs.</p>

          <h2>Who should recommend a provider?</h2>
          <p>Submit a recommendation when you have direct professional knowledge of the provider's work. That may include hiring or paying the provider, working for an organization that hired them, partnering or collaborating on a project, working together as prime and subcontractor, directly observing their work as a colleague, or using their technology or product.</p>

          <h2>What makes a useful recommendation?</h2>
          <p>Tell members what the provider actually did, the kind of project or organization involved, when and where the work happened when relevant, the services you used, what stood out, and what kinds of clients or projects you would recommend them for. Specific professional context is more useful than generic praise.</p>

          <h2>Be accurate about the relationship</h2>
          <p>Do not invent or exaggerate a client relationship, project, role, result, budget, credential, or other material fact. Disclose the kind of relationship you had with the provider. GAIN may ask for additional information to verify the relationship.</p>

          <h2>Choose the visibility that fits</h2>
          <p>Where available, you can choose public attribution, attribution visible only to approved GAIN members, or verified-anonymous publication. GAIN may still retain private identity information necessary to verify and administer the recommendation even when your published recommendation is anonymous.</p>

          <h2>No ratings or pay-to-play</h2>
          <p>GAIN does not use star ratings for professional recommendations. Providers may not buy a higher recommendation ranking, require a positive recommendation as a condition of service, or coordinate fabricated recommendations. GAIN may label or remove content when we find manipulation or undisclosed conflicts.</p>

          <h2>Provider responses and disputes</h2>
          <p>A provider may publish a professional response or privately dispute a factual issue with GAIN. Providers do not approve recommendations and disagreement alone is not a reason for removal. GAIN may correct, limit, reject or remove content when verification fails or when content violates these guidelines or other platform policies.</p>

          <h2>What does not belong in a recommendation?</h2>
          <p>Harassment, threats, discriminatory attacks, doxxing, private personal information, knowingly false statements, speculation presented as fact, unrelated political attacks, confidential information you are not authorized to disclose, or complaints from people without relevant professional experience do not belong in recommendations.</p>

          <h2>Concerns, misconduct and safety issues</h2>
          <p>A serious concern does not need to be turned into a public negative review. GAIN maintains separate reporting and dispute processes for allegations of fraud, abuse, safety issues, misconduct, factual disputes and other concerns that may require confidential handling.</p>

          <h2>What “Verified” means</h2>
          <p>A Verified Experience label means GAIN took steps to confirm the professional relationship or relevant context. It does not mean GAIN independently audited every statement, guarantees the provider's work, or predicts how the provider will perform for someone else.</p>

          <h2>Our goal</h2>
          <p>The goal is a professional reference network where members can understand <strong>who has done the work, what kind of work they have done, who knows their work, and whether that experience is relevant to the decision in front of them.</strong></p>
        </div>
      </div>
    </div>
  );
}
