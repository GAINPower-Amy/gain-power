import React from "react";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import Register from "@/pages/Register";

// Registration lives on the microsite itself (campaignprofessionals.org serves it),
// so the pop-up never sends visitors to a different host. It reuses the platform's
// sign-up flow — Google or email + password with an emailed verification code —
// and returns people to the Talent in Transition experience when they're done.
export default function TalentTransitionRegister() {
  return (
    <TalentTransitionShell activeSection="register">
      <header className="tt-intro">
        <p className="tt-eyebrow">Post-Election Training Series</p>
        <h1>Create your account</h1>
        <p className="tt-lead">
          One account gets you into every session. Sign up with Google or an email and
          password — we send a short verification code, then bring you straight back here.
        </p>
      </header>
      <Register />
    </TalentTransitionShell>
  );
}