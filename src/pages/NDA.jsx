import React from "react";
import { Link } from "react-router-dom";
import PageMeta from "../components/shared/PageMeta";

export default function NDA() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Non-Disclosure Agreement (Private Beta)" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">Non-Disclosure Agreement</h1>
        <p className="text-black/50 font-medium mb-2">GAIN Power Private Beta</p>
        <p className="text-black/50 font-medium mb-10">Last updated: August 29, 2026</p>
        <div className="prose prose-slate max-w-none">
          <p>This Non-Disclosure Agreement ("NDA") is between you ("you" or "Member") and GAIN Power ("we," "us," or "GAIN"). It applies to your access to and participation in the private beta of the GAIN Power platform. By checking the NDA box on your application, you agree to its terms.</p>

          <h2>1. Background</h2>
          <p>GAIN Power is currently in a private beta. Access is limited to invited or approved members for the purpose of testing, evaluating, and giving feedback before the platform is publicly launched. Much of what you will see is unfinished, confidential, and not yet public.</p>

          <h2>2. What is confidential</h2>
          <p>"Confidential Information" means any non-public information you access through the beta, including: (a) platform features, designs, roadmaps, unreleased product details, code, data, and metrics; (b) the personal or professional information of other members shared within the community; (c) pre-launch materials, invitations, screenshots, recordings, or screen captures; and (d) anything marked confidential or that a reasonable person would understand to be confidential given the private-beta context.</p>

          <h2>3. Your obligations</h2>
          <p>You agree that you will not disclose, publish, post, screenshot, share, republish, or otherwise distribute Confidential Information to anyone outside GAIN Power. You will not reverse engineer, decompile, scrape, or use automated tools to extract data from the platform. You will use Confidential Information only to participate in the beta, and you will protect it with at least the same care you use for your own confidential information.</p>

          <h2>4. Other members' information</h2>
          <p>Profiles, contact details, and contributions of other members may be visible to you within the beta. That visibility exists to support a private professional community. You will not export, scrape, or share other members' information outside the platform, or use it for purposes other than connecting through GAIN Power.</p>

          <h2>5. What is not confidential</h2>
          <p>This NDA does not cover information that is or becomes public through no fault of yours, that you independently developed without using Confidential Information, that you rightfully received from another source without breach of obligation, or that you are legally required to disclose (in which case you will notify us first where lawful).</p>

          <h2>6. Term</h2>
          <p>Your confidentiality obligations begin when you receive beta access and continue during the beta and for two (2) years after it ends, except that other members' personal information remains subject to applicable privacy law and this NDA regardless of the two-year period.</p>

          <h2>7. No license</h2>
          <p>This NDA grants you access to use the beta for evaluation and feedback only. It does not transfer any intellectual property or grant any license to GAIN Power's software, branding, designs, or data.</p>

          <h2>8. Reporting and remedies</h2>
          <p>You will notify GAIN of any actual or suspected breach of this NDA that you become aware of. Because a breach may cause irreparable harm, GAIN may seek injunctive relief in addition to other remedies, and will close the account of any member who breaches this NDA.</p>

          <h2>9. Contact</h2>
          <p>Questions about this NDA can be submitted through our <Link className="text-blue-700 underline" to="/contact">Contact page</Link>.</p>
        </div>
      </div>
    </div>
  );
}