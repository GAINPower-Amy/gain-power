#!/usr/bin/env node
// GAIN Power site color check. Enforces the "Site color rules" in the
// GAINiverse Design System README. Exits 1 if a forbidden color appears
// outside the documented exceptions.
//
// Run: npm run check:colors

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../src", import.meta.url).pathname;
const EXTENSIONS = /\.(jsx?|tsx?|css)$/;

// Documented exceptions (see design system README). Keep this list short.
const ALLOWED_FILES = [
  "components/shared/MobileBottomNav.jsx",      // notification badges
  "components/shared/NotificationBell.jsx",     // message notification icon
  "components/messages/MessageNotificationBell.jsx",
  "components/messages/ConversationList.jsx",
  "components/awards/NominationShareCard.jsx",  // IDEA Awards category colors
  "components/landing/RootsCampEmbed.jsx",      // RootsCamp embed
];

// Forbidden: retired pinks, lilac tints, and warm page backgrounds.
const RULES = [
  { name: "retired hot pink", re: /#eb00b0|#f720bb|#ff00d4/i },
  { name: "lilac tint", re: /#ffaffc/i },
  { name: "sand/cream background", re: /#(f7f4ef|fbf8f3|fcfbf8|f4f1eb|f3f2ef|f0ede8|f3f1ec|efe9de)\b/i },
  { name: "Tailwind pink/fuchsia class", re: /\b(bg|text|border|from|via|to|ring|fill|stroke)-(pink|fuchsia)-\d+/ },
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXTENSIONS.test(name)) out.push(p);
  }
  return out;
}

const violations = [];
for (const file of walk(ROOT)) {
  const rel = relative(ROOT, file);
  if (ALLOWED_FILES.includes(rel)) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const rule of RULES) {
      if (rule.re.test(line)) {
        violations.push(`src/${rel}:${i + 1}  [${rule.name}]  ${line.trim().slice(0, 140)}`);
      }
    }
  });
}

if (violations.length) {
  console.error(`Site color check failed: ${violations.length} violation(s).\n`);
  console.error(violations.join("\n"));
  console.error("\nUse a design token instead, or add a documented exception to the design system README first.");
  process.exit(1);
}
console.log("Site color check passed.");
