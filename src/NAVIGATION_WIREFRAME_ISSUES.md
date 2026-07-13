# Navigation Wireframe — Issue Tracker

Companion to `NAVIGATION_WIREFRAME.md`. Check items off as they're fixed.
Last updated: 2026-07-12 (initial audit by Claude)

## 🔴 Exposure / correctness

- [ ] **Terms and Privacy both link to `/About`** — placeholder links in the footer; need real Terms of Service and Privacy Policy pages (Cookie Policy already has its own route, so these two are the odd ones out)
- [ ] **"Prospectus (Private)" → `/FunderPlan2026` is in the public footer** — a private funder document should not be linked from a public nav surface; move behind auth/role gate or remove from footer
- [ ] **Pitch Deck → `/deck` in the public About menu** — confirm this is meant to be publicly discoverable
- [ ] **Donate button → `/Join`** — Donate and Join go to the same place; if donations are a distinct flow (nonprofit side), it needs its own destination

## 🟠 Duplicate / inconsistent destinations

- [ ] **Same page, different labels across menus:**
  - "Update Profile" and "Profile & Bookmarks" → both `/CandidateProfile`
  - "My Allies" and "My Network" → both `/MyConnections`
  - "Coaching" and "Sessions & Advising" → both `/MySessions`
  - "Find a Campaign" and "Find Jobs" → both `/Jobs`
  - Pick one label per destination or intentionally differentiate
- [ ] **Pricing confusion:** org mega-menu "Pricing & Plans" → `/RateSheet`, but footer lists both "Pricing" → `/Pricing` AND "Rate Sheet" → `/RateSheet` — two pricing pages, three entry points
- [ ] **Two onboarding entry points:** Join button → `/Join` vs footer "Create Your Profile" → `/Apply` — clarify relationship between Join and Apply flows
- [ ] **Footer "Networking Guide" → `/People`** — label promises a guide, link goes to the People directory

## 🟡 Route & naming hygiene

- [ ] **Route casing inconsistency:** `/our-story` and `/deck` are lowercase/kebab; everything else is PascalCase (`/ActivityFeed`, `/Jobs`)
- [ ] **"© 2026 GAINPower"** — brand is "GAIN Power" (two words) elsewhere
- [ ] **Mobile bottom nav has no routes specified** — Home/Jobs/Network/More lack destinations; "Network" is ambiguous (People? MyConnections?)
- [ ] **Admin "Content & Site" list ends in "etc."** — incomplete spec; enumerate all admin pages before this goes to Polito
- [ ] ✉️ icon labeled "Message bell" — minor wording

## 🔵 Wireframe vs. Polito brief gaps

Things in the nav that are NOT in the project brief (decide: add to brief, or mark prototype-only):

- [ ] **Services / gig marketplace** (ServicesHub, GigCreate, GigManage, MyGigOrders) — Fiverr-style module, distinct from the RFP marketplace and digital products in the brief
- [ ] **Swipe Jobs** (`/MobileJobDiscover`) and **Install App / PWA** (`/AddToHomeScreen`)
- [ ] **Ecosystem Map** (`/EcosystemMap`)
- [ ] **AI Resume Review** and **Career Path** — brief lists Career Agent, Interview Simulator, Salary Benchmarking only
- [ ] **Newsletters section** — entire nav dropdown (5 of 6 links external) not mentioned in brief
- [ ] **Programs** (RootsCamp, Career Fairs, Employer Services / MPX) — footer-only, not in brief

Things in the brief with no clear nav home (decide: where do these live?):

- [ ] **Digital Marketplace browse page** — brief §3.8 describes public listings (reports, templates, toolkits); nav only has `/MyDigitalProducts` (purchased items) and `/Resources`; where does a member browse/buy?
- [ ] **Org comparison tool** (brief §3.3) — no nav entry
- [ ] **Saved lists & bookmarks** (brief §3.2) — folded into `/CandidateProfile`? confirm

## ⚪ Production-readiness reminders

- [ ] Beta banner removal at launch
- [ ] `/FunderPlan2026` — year-stamped route will age; consider `/Prospectus` with access control
