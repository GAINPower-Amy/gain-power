import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import PageMeta from "@/components/shared/PageMeta";
import TalentTransitionShell from "@/components/talent/TalentTransitionShell";
import "@/pages/TalentTransition.css";

const ROOT = "/talent-in-transition";

const TYPES = [
  { value: "partner_organization", label: "A partner organization" },
  { value: "resource", label: "A resource or tool" },
  { value: "event", label: "An event or training" },
];

const EMPTY = {
  submitter: "",
  email: "",
  org: "",
  type: "partner_organization",
  title: "",
  url: "",
  description: "",
  event_date: "",
  event_location: "",
  consent: false,
  company: "",
};

export default function TalentTransitionSubmit() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setStatus("saving");
    try {
      const response = await base44.functions.invoke("submitPartnerListing", {
        name: form.submitter,
        email: form.email,
        org: form.org,
        type: form.type,
        title: form.title,
        url: form.url,
        description: form.description,
        event_date: form.event_date,
        event_location: form.event_location,
        consent: form.consent,
        company: form.company,
      });
      const data = response?.data || response;
      if (!data?.success) throw new Error(data?.error || "not_saved");
      setStatus("done");
    } catch (err) {
      setStatus("idle");
      setError(
        err?.message && err.message !== "not_saved"
          ? err.message
          : "We could not save your submission. Please try again, or email info@gainpower.org."
      );
    }
  };

  return (
    <>
      <PageMeta
        title="Submit a partner organization, resource, or event | Talent in Transition"
        description="Suggest a partner organization, resource, tool, event, or training for the Talent in Transition resource center."
      />
      <TalentTransitionShell activeSection="">
        <header className="tt-intro">
          <p className="tt-eyebrow">Partner submissions</p>
          <h1>Share something that helps.</h1>
          <p className="tt-lead">
            If you run a program, offer a resource, or host an event that helps campaign
            professionals through transition, tell us about it. GAIN Power reviews every
            submission before anything is added to the resource center.
          </p>
        </header>

        {status === "done" ? (
          <div className="tt-card tt-form-success" role="status">
            <CheckCircle2 size={42} />
            <h3>Thank you — it is in our review queue.</h3>
            <p>
              A GAIN Power editor will review your submission. Nothing is published
              automatically, and we may follow up at the email you gave us.
            </p>
            <div className="tt-actions">
              <Link className="tt-button tt-button-secondary" to={ROOT}>
                Back to Talent in Transition
              </Link>
              <button
                className="tt-text-button"
                onClick={() => {
                  setStatus("idle");
                  setForm(EMPTY);
                }}
              >
                Submit something else
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="tt-card tt-interest-form">
            <h3>Submit to the resource center</h3>
            <p>
              One form for partner organizations, resources, and events. Share the public
              link and a short description of who it helps and why.
            </p>

            <div className="tt-grid tt-grid-two">
              <div>
                <label htmlFor="ps-name">Your name *</label>
                <input
                  id="ps-name"
                  required
                  maxLength={120}
                  autoComplete="name"
                  value={form.submitter}
                  onChange={(e) => update("submitter", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="ps-email">Email *</label>
                <input
                  id="ps-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
              </div>
            </div>

            <div className="tt-grid tt-grid-two">
              <div>
                <label htmlFor="ps-org">Your organization</label>
                <input
                  id="ps-org"
                  maxLength={160}
                  value={form.org}
                  onChange={(e) => update("org", e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="ps-type">What are you submitting?</label>
                <select
                  id="ps-type"
                  value={form.type}
                  onChange={(e) => update("type", e.target.value)}
                >
                  {TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="ps-title">
                {form.type === "event" ? "Event name *" : "Name *"}
              </label>
              <input
                id="ps-title"
                required
                maxLength={200}
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="ps-url">Public link</label>
              <input
                id="ps-url"
                type="url"
                maxLength={500}
                placeholder="https://"
                value={form.url}
                onChange={(e) => update("url", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="ps-description">What is it, and who does it help? *</label>
              <textarea
                id="ps-description"
                required
                rows={5}
                maxLength={2000}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="A few sentences on what you offer, who it is for, and any cost or eligibility details."
              />
            </div>

            {form.type === "event" && (
              <div className="tt-grid tt-grid-two">
                <div>
                  <label htmlFor="ps-date">Date and time</label>
                  <input
                    id="ps-date"
                    maxLength={80}
                    placeholder="e.g. Nov 17, 2026 · 6:30 pm ET"
                    value={form.event_date}
                    onChange={(e) => update("event_date", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="ps-location">Location or platform</label>
                  <input
                    id="ps-location"
                    maxLength={200}
                    placeholder="e.g. Washington, DC or Zoom"
                    value={form.event_location}
                    onChange={(e) => update("event_location", e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="tt-honeypot" aria-hidden="true">
              <label htmlFor="ps-company">Leave this field empty</label>
              <input
                id="ps-company"
                tabIndex={-1}
                autoComplete="off"
                value={form.company}
                onChange={(e) => update("company", e.target.value)}
              />
            </div>

            <label className="tt-consent">
              <input
                type="checkbox"
                required
                checked={form.consent}
                onChange={(e) => update("consent", e.target.checked)}
              />
              <span>
                I agree that GAIN Power may store this submission and contact me about it.
                Submissions are reviewed by GAIN Power staff and are not published automatically.
              </span>
            </label>

            <p className="tt-small">
              <Link to="/privacy">Privacy policy</Link> · Please do not include confidential
              campaign information.
            </p>
            {error && <p role="alert" className="tt-error">{error}</p>}
            <button className="tt-button" type="submit" disabled={status === "saving"}>
              {status === "saving" ? "Sending…" : "Submit for review"}
              <ArrowRight size={16} />
            </button>
          </form>
        )}

        <section className="tt-section">
          <h2>Looking for something else?</h2>
          <p className="tt-lead">
            Members can also request career support, suggest a correction, or join the
            Talent Task Force from the community page.
          </p>
          <div className="tt-actions">
            <Link className="tt-button tt-button-secondary" to={ROOT + "/community"}>
              Go to the community page
            </Link>
            <Link className="tt-button tt-button-secondary" to={ROOT + "/partners"}>
              Browse partner programs
            </Link>
          </div>
        </section>
      </TalentTransitionShell>
    </>
  );
}