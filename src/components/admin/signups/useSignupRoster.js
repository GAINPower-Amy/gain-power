import { useCallback, useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

const asArray = (result) => (Array.isArray(result) ? result : result?.items || []);

const hostOf = (url) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
};

// One row per person, merging the three places a signup can land:
// an account (User), a waitlist/access application, and a program inquiry form.
export default function useSignupRoster() {
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [users, applications, inquiries, sources] = await Promise.all([
        base44.entities.User.list("-created_date", 500),
        base44.entities.AccessApplication.list("-created_date", 500),
        base44.entities.SiteFeedback.filter({ source: "form" }, "-created_date", 500),
        base44.entities.SignupSource.list("-created_date", 500),
      ]);

      const map = new Map();
      const entryFor = (email, name) => {
        const key = String(email || "").trim().toLowerCase();
        if (!key) return null;
        if (!map.has(key)) {
          map.set(key, {
            email: key,
            name: "",
            account: null,
            application: null,
            inquiries: 0,
            source: "",
            sourceDetail: "",
            first: "",
            last: "",
          });
        }
        const entry = map.get(key);
        if (!entry.name && name) entry.name = name;
        return entry;
      };
      const stamp = (entry, date) => {
        if (!date) return;
        if (!entry.first || date < entry.first) entry.first = date;
        if (!entry.last || date > entry.last) entry.last = date;
      };

      asArray(users).forEach((user) => {
        const entry = entryFor(user.email, user.full_name);
        if (!entry) return;
        entry.account = { role: user.role, created: user.created_date };
        stamp(entry, user.created_date);
      });

      // Recorded at arrival for every signup, so it wins over the application fields.
      asArray(sources).forEach((record) => {
        const entry = entryFor(record.email, "");
        if (!entry) return;
        if (!entry.source) entry.source = record.source_domain || "";
        if (!entry.sourceDetail) {
          entry.sourceDetail = [record.utm_source, record.utm_campaign].filter(Boolean).join(" · ");
        }
      });

      asArray(applications).forEach((app) => {
        const entry = entryFor(app.email, app.full_name);
        if (!entry) return;
        entry.application = {
          status: app.status,
          tier: app.tier,
          created: app.created_date,
          how_heard: app.how_heard,
        };
        if (!entry.source) entry.source = app.utm_source || hostOf(app.referrer_url);
        stamp(entry, app.created_date);
      });

      asArray(inquiries).filter((item) => item.feedback_type !== "bug").forEach((item) => {
        const entry = entryFor(item.user_email, item.user_name);
        if (!entry) return;
        entry.inquiries += 1;
        stamp(entry, item.created_date);
      });

      const rows = Array.from(map.values()).sort((a, b) => (b.last || "").localeCompare(a.last || ""));
      setPeople(rows);
    } catch (e) {
      setError("Could not load signups. Try refreshing.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { people, loading, error, reload: load };
}