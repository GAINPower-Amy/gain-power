import React from "react";
import { Link } from "react-router-dom";
import PageMeta from "../components/shared/PageMeta";

export default function TermsOfService() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Terms of Service" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">Terms of Service</h1>
        <p className="text-black/50 font-medium mb-10">Last updated: September 17, 2026</p>
        <div className="prose prose-slate max-w-none">
          <p>These Terms govern use of GAIN Power. By creating an account or using the platform, you agree to use it lawfully, professionally and consistently with these Terms and our published policies.</p>

          <h2>1. Accounts and professional identity</h2>
          <p>You are responsible for information submitted through your account and for keeping your access credentials secure. Do not impersonate another person or organization, misrepresent authority to manage an organization page, or provide materially false verification information.</p>

          <h2>2. Platform roles</h2>
          <p>GAIN Power includes professional profiles, organization pages, jobs, services, resources, events, recommendations, references, procurement and other community features. Access to particular features may depend on account approval, organization permissions, membership level, payment, or verification.</p>

          <h2>3. User and organization content</h2>
          <p>You retain responsibility for content you submit. You grant GAIN Power the permissions reasonably necessary to host, display, format, distribute and operate that content within the service according to the visibility and feature choices you make. You represent that you have the right to submit the content and that doing so does not violate another person's rights.</p>

          <h2>4. Recommendations</h2>
          <p>Recommendations are professional statements based on direct experience. They are not star ratings and are not a popularity score. A recommender must accurately describe their relationship and must not fabricate a client relationship, project, role or material fact.</p>
          <p>GAIN may verify professional relationships, moderate submissions, request additional context, reject content that does not meet our standards, or remove content that violates these Terms or our Recommendation Guidelines. A provider may respond to a published recommendation and may privately dispute factual inaccuracies, but a provider does not have a unilateral right to approve, suppress or remove a recommendation.</p>
          <p>Recommendations express the experience and professional judgment of the person who submitted them. GAIN's verification of a relationship means we took steps to confirm relevant context; it is not a guarantee of the provider, recommendation, outcome, accuracy of every statement, or suitability for another engagement.</p>

          <h2>5. Private reports and disputes</h2>
          <p>Safety issues, alleged misconduct, fraud, factual disputes and other concerns may be reported privately to GAIN. A private report is distinct from a public recommendation. We may investigate, request information, restrict accounts or content, or take other action we consider appropriate under our policies.</p>

          <h2>6. Marketplace, procurement and hiring</h2>
          <p>GAIN Power helps people and organizations discover and evaluate potential employers, candidates, consultants, vendors, products, services and partners. Unless expressly stated otherwise, GAIN is not a party to contracts between users and does not guarantee pricing, availability, qualifications, performance, employment, procurement outcomes or results.</p>
          <p>Users are responsible for their own diligence, contracting, legal compliance, insurance, tax, campaign-finance and other obligations associated with an engagement.</p>

          <h2>7. Payments and paid services</h2>
          <p>Certain services may require payment. Prices, billing periods, cancellation terms and other purchase details will be presented in the applicable checkout or order flow. Third-party payment processors may process transactions. Additional terms may apply to specific products or subscriptions.</p>

          <h2>8. Prohibited conduct</h2>
          <p>You may not use GAIN Power to harass, threaten or retaliate against another user; manipulate recommendations; submit fabricated professional relationships; scrape or harvest personal information in violation of law or platform controls; access another user's account without authorization; upload malicious code; abuse messaging or communication systems; interfere with security controls; or use the platform for unlawful activity.</p>

          <h2>9. Automated access, crawling and data extraction</h2>
          <p>Access to GAIN Power is provided to people for legitimate professional use. You may not use bots, crawlers, scrapers, browser automation, headless browsers or similar tools to access, copy, index, harvest, mirror or bulk-download the service or its content, including member and organization profiles, contact details, recommendations, job postings, event information and directory records.</p>
          <p>You may not use automated means to create accounts, submit forms, probe or overwhelm our systems, or extract platform content for use in training or improving machine-learning models. You may not resell, republish, redistribute or make available platform data to third parties, whether for payment or not, without our prior written permission.</p>
          <p>We use technical measures to detect and block automated access, including rate limits, bot detection and blocking of known collection agents. We may block IP addresses, restrict or terminate accounts, and pursue available legal remedies for violations of this section. Ordinary indexing by established search engines, for the purpose of displaying links to pages we make public, is permitted and remains subject to our published robots.txt and any noindex directives we set.</p>

          <h2>10. Moderation and account action</h2>
          <p>GAIN may review content and accounts for trust, safety, quality, security and compliance. We may limit visibility, remove content, suspend features or accounts, or take other proportionate action when we reasonably believe these Terms or other policies have been violated, or when necessary to protect the platform and its users.</p>

          <h2>11. Intellectual property</h2>
          <p>GAIN Power's software, branding, original platform design and other materials owned by GAIN are protected by applicable intellectual-property laws. These Terms do not grant users ownership of GAIN intellectual property or of content owned by other users.</p>

          <h2>12. Disclaimers</h2>
          <p>GAIN Power is provided on an as-available basis. We work to make platform information useful and trustworthy, but directory records, user-submitted content, recommendations, job listings, service information and other materials may be incomplete, outdated or inaccurate. Users should independently evaluate important professional, financial and legal decisions.</p>

          <h2>13. Limitation and changes</h2>
          <p>To the extent permitted by applicable law, GAIN Power is not responsible for indirect or consequential losses arising from use of the service or from transactions or relationships between users. We may update these Terms as the platform changes and will update the date above when we do.</p>

          <h2>14. Contact</h2>
          <p>Questions about these Terms can be submitted through our <Link className="text-blue-700 underline" to="/contact">Contact page</Link>.</p>

        </div>
      </div>
    </div>
  );
}