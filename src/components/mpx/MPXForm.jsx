import React, { useState } from "react";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

const FORM_ACTION = "https://forms.zohopublic.com/crmuser436/form/MPXReferralPage/formperma/jqEl7HguXL3K9a0jHbSCcKoE9LOmDZA5rCGvry19ZWc/htmlRecords/submit";
const QR_CODE = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/1c4f69f49_GAINMPXInterestFormQRCode.png";

const inputClass = "w-full px-4 py-3 border border-black/15 rounded-xl text-sm focus:outline-none focus:border-[#12ccf7] transition-colors bg-white";
const labelClass = "block text-xs font-semibold text-black/60 uppercase tracking-wider mb-1.5";

export default function MPXForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-[#12ccf7]/15 flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-[#12ccf7]" />
        </div>
        <h3 className="text-xl font-black uppercase mb-2">You're on the list!</h3>
        <p className="text-black/50 text-sm max-w-sm">
          An MPX representative will be in touch soon. You'll receive a <strong>10% discount on your first 6 months</strong> of MPX services.
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-5 gap-10 items-start">
      {/* Form */}
      <form
        action={FORM_ACTION}
        name="form"
        id="mpx-interest-form"
        method="POST"
        acceptCharset="UTF-8"
        encType="multipart/form-data"
        onSubmit={() => setTimeout(() => setSubmitted(true), 500)}
        className="md:col-span-3 space-y-5"
      >
        <input type="hidden" name="zf_referrer_name" value="GAINPower" />
        <input type="hidden" name="zf_redirect_url" value="" />
        <input type="hidden" name="zc_gad" value="" />

        {/* Org Name */}
        <div>
          <label className={labelClass}>Company / Organization Name <span className="text-red-500">*</span></label>
          <input type="text" name="SingleLine" maxLength={255} required className={inputClass} placeholder="Your organization name" />
        </div>

        {/* Contact Name */}
        <div>
          <label className={labelClass}>Contact Name <span className="text-red-500">*</span></label>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <input type="text" name="Name_First" maxLength={255} required className={inputClass} placeholder="First name" />
            </div>
            <div>
              <input type="text" name="Name_Last" maxLength={255} required className={inputClass} placeholder="Last name" />
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <label className={labelClass}>Email <span className="text-red-500">*</span></label>
          <input type="email" name="Email" maxLength={255} required className={inputClass} placeholder="you@organization.org" />
        </div>

        {/* Phone */}
        <div>
          <label className={labelClass}>Phone</label>
          <div className="flex items-center gap-2">
            <input type="text" name="PhoneNumber_countrycode" maxLength={3} className={`${inputClass} w-20 text-center`} placeholder="1" defaultValue="" />
            <span className="text-black/30">—</span>
            <input type="text" name="PhoneNumber_first" maxLength={3} className={`${inputClass} w-24 text-center`} placeholder="555" defaultValue="" />
            <span className="text-black/30">—</span>
            <input type="text" name="PhoneNumber_second" maxLength={4} className={`${inputClass} w-28 text-center`} placeholder="0100" defaultValue="" />
          </div>
        </div>

        {/* Employees */}
        <div>
          <label className={labelClass}>Number of Employees</label>
          <input type="number" name="Number" maxLength={18} className={inputClass} placeholder="e.g. 12" />
        </div>

        {/* Services */}
        <div>
          <label className={labelClass}>What services are you interested in? <span className="text-red-500">*</span></label>
          <div className="space-y-2">
            {[
              "Payroll & Employment Compliance",
              "Health Insurance & Benefits Packages",
              "W-2 Employment Setup for our Team",
              "Not Sure/Want to Learn More",
            ].map((option) => (
              <label key={option} className="flex items-center gap-3 p-3 border border-black/10 rounded-xl cursor-pointer hover:border-[#12ccf7]/50 hover:bg-[#12ccf7]/5 transition-colors text-sm">
                <input type="checkbox" name="MultipleChoice" value={option} className="accent-black w-4 h-4" />
                {option}
              </label>
            ))}
          </div>
        </div>

        {/* Consent */}
        <label className="flex items-start gap-3 p-4 bg-black/3 rounded-xl cursor-pointer text-sm text-black/70">
          <input type="checkbox" name="DecisionBox" required className="accent-black w-4 h-4 mt-0.5 shrink-0" />
          I agree to be contacted by MPX about PEO and other services that may be better suited for my team. <span className="text-red-500">*</span>
        </label>

        <Button
          type="submit"
          className="w-full bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-xl py-6 text-sm font-bold uppercase tracking-wider"
        >
          Submit & Claim 10% Discount
        </Button>
      </form>

      {/* QR + Sidebar */}
      <div className="md:col-span-2 space-y-6 sticky top-24">
        <div className="border border-black/10 rounded-2xl p-6 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-3">Scan to fill out on mobile</p>
          <img
            src={QR_CODE}
            alt="GAIN × MPX Interest Form QR Code"
            className="w-40 h-40 mx-auto rounded-xl"
          />
          <p className="text-xs text-black/40 mt-3">GAIN × MPX Interest Form</p>
        </div>
        <div className="bg-black text-white rounded-2xl p-6">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#12ccf7] mb-2">Exclusive offer</p>
          <p className="text-2xl font-black uppercase leading-tight mb-2">10% off<br />first 6 months</p>
          <p className="text-white/50 text-xs leading-relaxed">
            Submit this form to unlock an exclusive GAIN Power member discount on MPX's professional employment services.
          </p>
        </div>
      </div>
    </div>
  );
}