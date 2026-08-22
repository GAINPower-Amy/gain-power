import React from "react";
import { Link } from "react-router-dom";
import PageMeta from "../components/shared/PageMeta";

export default function PrivacyPolicy() {
  return (
    <div className="bg-white min-h-screen">
      <PageMeta title="Privacy Policy" />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight mb-3">Privacy Policy</h1>
        <p className="text-black/50 font-medium mb-10">Last updated: August 21, 2026</p>
        <div className="prose prose-slate max-w-none">
          <p>GAIN Power is a professional community, career platform, organization directory, and marketplace for people and organizations working to strengthen democracy and civic life. This policy explains the information we collect, how we use it, and the choices available to you.</p>

          <h2>1. Information we collect</h2>
          <p>Depending on how you use GAIN Power, we may collect account and GAIN ID information such as your name, email addresses, login and verification status; profile information such as your professional history, skills, resume, availability and preferences; organization information and organization-management relationships; marketplace, procurement and RFP activity; job applications and recruiting activity; messages and other content you choose to submit; transaction and subscription information; and technical or usage information needed to operate, secure and improve the service.</p>
          <p>Some information is intentionally public because you choose to publish it on a member, organization, provider, job, event or resource page. Other information is available only to signed-in members, organization managers, GAIN staff, or another audience you select.</p>

          <h2>2. Recommendations and professional references</h2>
          <p>GAIN Power uses professional recommendations and verified experience rather than star ratings. When you submit a recommendation, we may collect both publishable context and private verification information.</p>
          <p>Publishable context may include the nature of your professional relationship, services used, project or campaign type, year or cycle, geography, engagement size, strengths, repeat-client status, reference availability, and the recommendation you write. You may be offered visibility choices such as public attribution, attribution visible to approved GAIN members, or a verified-anonymous recommendation.</p>
          <p>Your account email, internal identity identifiers, verification notes and any evidence supplied for verification are not part of the public recommendation. GAIN keeps recommendation verification information separately from the publishable recommendation and restricts access to it.</p>
          <p>Providers may respond to a published recommendation or privately dispute a factual issue with GAIN. They do not control whether a recommendation is approved or published.</p>

          <h2>3. Verification information</h2>
          <p>We may ask for information reasonably necessary to verify an identity, email address, organization relationship, professional role, client relationship or recommendation. If we request supporting evidence, we use it for verification, trust and safety, fraud prevention, or dispute resolution. We do not publish private verification evidence as part of a recommendation.</p>
          <p>We aim to retain sensitive verification evidence only as long as reasonably necessary for the purpose for which it was collected. Where we establish a specific automatic deletion period for a verification workflow, we will disclose that period in the workflow itself.</p>

          <h2>4. How we use information</h2>
          <p>We use information to provide and personalize GAIN Power; authenticate users and maintain GAIN ID; connect people with organizations, jobs, services, resources and opportunities; operate directories and marketplaces; process organization claims and permissions; facilitate recommendations, references, procurement and recruiting; communicate about accounts and transactions; prevent abuse and fraud; enforce our policies; analyze and improve the service; and comply with legal obligations.</p>

          <h2>5. Information sharing</h2>
          <p>GAIN Power does not sell or rent your personal information. We may share information with service providers that help us host, secure, communicate, process payments, analyze or otherwise operate the platform; with another user or organization when you direct us to share information or use a feature that requires it; in connection with a business reorganization or transfer subject to appropriate protections; or when disclosure is required by law or reasonably necessary to protect rights, safety, security, or prevent fraud and abuse.</p>
          <p>Service providers may process information only as necessary to provide services to GAIN Power and are subject to their own contractual and legal obligations.</p>

          <h2>6. Legal requests</h2>
          <p>When we receive legal process requesting private user information, we evaluate the request and seek to disclose only information we reasonably believe we are legally required to provide. Where legally permitted and appropriate, we may notify the affected user before disclosure.</p>

          <h2>7. Payments</h2>
          <p>Payment transactions may be processed by third-party payment providers. GAIN Power may receive transaction identifiers, payment status, billing contact information and related records needed to administer purchases, subscriptions, refunds or accounting. Payment providers handle payment credentials according to their own terms and privacy practices.</p>

          <h2>8. Connected services and GAIN applications</h2>
          <p>GAIN Power may offer connections to other GAIN applications or third-party services. When a connection requires your permission, we use consent and access controls appropriate to that connection. Information shared through a connected service is also subject to the privacy practices of that service.</p>

          <h2>9. Data retention and deletion</h2>
          <p>We retain account and platform records for as long as reasonably necessary to provide the service, maintain legitimate business and security records, resolve disputes, comply with law and enforce agreements. You may contact us to request access, correction or deletion of personal information, subject to legal, security, fraud-prevention and recordkeeping obligations.</p>
          <p>If an account associated with a published recommendation is deleted, GAIN may preserve the professional recommendation in anonymized form when appropriate while removing account linkage and private identity information, unless law or our policies require a different result.</p>

          <h2>10. Security</h2>
          <p>We use administrative, technical and organizational safeguards designed to protect personal information, including access controls and separation of sensitive information where appropriate. No online service can guarantee absolute security. Please protect your login credentials and report suspected unauthorized access promptly.</p>

          <h2>11. Your choices and privacy rights</h2>
          <p>You can control many profile and recommendation visibility choices within the service. Depending on where you live, applicable law may give you additional rights to access, correct, delete or obtain certain personal information, or to object to or restrict certain processing. We will respond to valid requests as required by applicable law.</p>

          <h2>12. Children</h2>
          <p>GAIN Power is a professional platform and is not intended for children under 13. We do not knowingly collect personal information from children under 13.</p>

          <h2>13. Changes to this policy</h2>
          <p>We may update this policy as GAIN Power evolves. We will update the date above and provide additional notice when a change is material and notice is appropriate.</p>

          <h2>14. Contact us</h2>
          <p>For privacy questions or requests, please use our <Link className="text-blue-700 underline" to="/contact">Contact page</Link>.</p>

          <div className="mt-10 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <strong>Launch note:</strong> This policy is intended to accurately describe the current GAIN Power product and should be reviewed by legal counsel before final production launch, particularly for state-specific privacy requirements and any future evidence-retention commitments.
          </div>
        </div>
      </div>
    </div>
  );
}
