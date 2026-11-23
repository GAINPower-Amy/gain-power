import React from "react";
import LegalDocument from "../components/legal/LegalDocument";
import { termsOfUse, TERMS_EFFECTIVE_DATE } from "../content/legal/termsOfUse";

export default function TermsOfService() {
  return (
    <LegalDocument
      title="Terms and Conditions"
      subtitle="Also referred to as our Terms of Use."
      effectiveDate={TERMS_EFFECTIVE_DATE}
      markdown={termsOfUse}
      related={[
        { to: "/privacy", label: "Privacy Policy" },
        { to: "/cookie-policy", label: "Cookie Policy" },
        { to: "/recommendation-guidelines", label: "Recommendation Guidelines" },
      ]}
    />
  );
}