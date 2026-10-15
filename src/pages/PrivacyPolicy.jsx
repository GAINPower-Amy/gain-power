import React from "react";
import LegalDocument from "../components/legal/LegalDocument";
import { privacyPolicy, PRIVACY_EFFECTIVE_DATE } from "../content/legal/privacyPolicy";

export default function PrivacyPolicy() {
  return (
    <LegalDocument
      title="Privacy Policy"
      effectiveDate={PRIVACY_EFFECTIVE_DATE}
      markdown={privacyPolicy}
      related={[
        { to: "/terms", label: "Terms of Use" },
        { to: "/cookie-policy", label: "Cookie Policy" },
      ]}
    />
  );
}
