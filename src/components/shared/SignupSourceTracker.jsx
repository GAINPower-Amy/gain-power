import { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { getSignupSource } from "@/lib/signupSource";

const MARKER = "gainpower_signup_source_sent";
const NEW_ACCOUNT_MS = 24 * 60 * 60 * 1000;

/**
 * Records where a new member came from, once, as soon as they are signed in.
 * This is what covers Google and SSO signups, which never pass through the
 * registration form. The backend only keeps it for accounts created minutes
 * ago, so existing members are never re-attributed.
 */
export default function SignupSourceTracker() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.id || !user?.email) return;

    // Existing members are never re-attributed, so don't even ask about them.
    const created = new Date(user.created_date || 0).getTime();
    if (!Number.isFinite(created) || Date.now() - created > NEW_ACCOUNT_MS) return;

    const marker = `${MARKER}:${user.id}`;
    try {
      if (sessionStorage.getItem(marker)) return;
      sessionStorage.setItem(marker, "1");
    } catch {
      // No session storage (private mode): the call is idempotent server-side.
    }

    base44.functions
      .invoke("recordSignupSource", { ...getSignupSource(), email: user.email })
      .catch(() => {});
  }, [user?.id, user?.email, user?.created_date]);

  return null;
}