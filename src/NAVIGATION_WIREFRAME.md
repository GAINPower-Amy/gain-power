# GAIN Power — Navigation Wireframe

## ┌─────────────────────────────────────────────────────────────────────────────┐
## │  TOP BAR (sticky, white, border-bottom)                                      │
## │                                                                              │
## │  [⚠️ BETA BANNER — yellow strip, full width]                                │
## │                                                                              │
## │  ┌─────────┐  Community ▾  Organization Network ▾  Careers ▾  Services ▾     │
## │  │ LOGO    │  Learning ▾   Newsletters ▾       About ▾                      │
## │  │ GAIN⚡  │                                                               │
## │  └─────────┘                                            [🌙] [Join] [Donate] │
## │                                          [🔔] [✉️] [User ▾]  [🔍]  [☰ Mobile] │
## └─────────────────────────────────────────────────────────────────────────────┘

### Top Bar Elements

| Element | Link / Action | Visibility |
|---|---|---|
| Logo (fist icon + wordmark) | `/` (Home) | All |
| 🌙 Theme toggle | Dark/light switch | All |
| **Join** button (cyan) | `/Join` | All |
| **Donate** button (lime) | `/Join` | All |
| 🔔 Notification bell | Notifications dropdown | Authed only |
| ✉️ Message bell | `/Messages` | Authed only |
| User dropdown | Account menu (see below) | Authed only |
| 🔍 Global search | Search overlay → `/Directory?q=…` | All |
| ☰ Hamburger | Mobile menu | Mobile only |

---

## PRIMARY NAV MENUS (desktop dropdowns)

### 1. Community ▾

```
┌──────────────────────┐
│ Activity Feed       │ → /ActivityFeed
│ People              │ → /People
│ Advisors            │ → /People?tab=advisors
│ Events              │ → /Events
│ Ecosystem Map       │ → /EcosystemMap
└──────────────────────┘
```

### 2. Organization Network ▾

```
┌──────────────────────────────────────────────┐
│ Consultants & Vendors                        │ → /DirectoryConsultants
│ Nonprofits, PACs, and Party Committees       │ → /DirectoryNonprofits
│ Candidate Campaigns                          │ → /DirectoryCampaigns
└──────────────────────────────────────────────┘
```

### 3. Careers ▾

```
┌────────────────────────┐
│ Find Jobs              │ → /Jobs
│ AI Career Agent        │ → /CareerAgent
│ Interview Simulator    │ → /InterviewSimulator
│ Salary Benchmarking    │ → /SalaryBenchmarking
│ AI Resume Review       │ → /ResumeReview
│ Career Path            │ → /CareerPath
└────────────────────────┘
```

### 4. Services ▾

```
┌────────────────────┐
│ Browse Services    │ → /ServicesHub
│ Sell on GAIN       │ → /GigCreate
│ My Orders          │ → /MyGigOrders
│ Manage Gigs       │ → /GigManage
└────────────────────┘
```

### 5. Learning ▾

```
┌──────────────────────────────────┐
│ Thought Leadership              │ → /ThoughtLeadership
│ Video Hub & Masterclasses       │ → /VideoHub
│ Trainings                        │ → /LearningDashboard
│ Resources Hub                    │ → /Resources
└──────────────────────────────────┘
```

### 6. Newsletters ▾

```
┌──────────────────────────────────┐
│ Democracy Activists News        │ → /DemocracyActivistsNews          (internal)
│ GAIN Power newsletter            │ → https://gainpower.substack.com   (external ↗)
│ JobsThatAreLeft                   │ → https://www.jobsthatareleft.org  (external ↗)
│ RootsCamp                         │ → https://www.rootscamp.com        (external ↗)
│ ConsultantClass                   │ → https://consultantclass.substack.com (external ↗)
│ Democracy University              │ → https://democracyuniversity.substack.com (external ↗)
└──────────────────────────────────┘
```

### 7. About ▾

```
┌──────────────────────┐
│ Our Story            │ → /our-story
│ About GAIN Power     │ → /About
│ Help Center          │ → /Help
│ Contact Us           │ → /Contact
│ Pitch Deck           │ → /deck
└──────────────────────┘
```

---

## AUTHENTICATED DROPDOWNS (desktop, right-aligned, authed only)

### For Individuals ▾  (mega-menu)

```
┌───────────────────────────────────────────┐
│  YOUR ORGANIZER HUB                       │
│                                           │
│  👤 Update Profile      → /CandidateProfile
│  👥 My Allies           → /MyConnections
│  📅 Coaching             → /MySessions
│                                           │
│  TAKE ACTION                              │
│  Find a Campaign        → /Jobs
│  Level Up Skills        → /LearningDashboard
└───────────────────────────────────────────┘
```

### For Organizations ▾  (mega-menu)

```
┌──────────────────────────────────────────────┐
│  ORGANIZATION TOOLS                           │
│  👥 Find Consultants       → /DirectoryConsultants
│  💼 Employer Dashboard     → /OrgJobDashboard
│  📁 Procurement Projects   → /ProcurementProjects
│  🏢 Manage Organization    → /OrgDashboard
│                                              │
│  EXPLORE MORE                                 │
│  Post a Job                 → /JobProducts
│  Pricing & Plans            → /RateSheet
│  Get Featured               → /SubmitSpotlight
│  Why Join GAIN?             → /WhyListYourOrg
│  ─────────────────────                       │
│  Create an Organization Page → /Apply?intent=org
└──────────────────────────────────────────────┘
```

---

## USER ACCOUNT DROPDOWN ▾  (authed only)

```
┌──────────────────────────────────────────────┐
│  MY ACCOUNT                                   │
│  📊 My Dashboard           → /UserDashboard
│  🔖 Profile & Bookmarks    → /CandidateProfile
│  👥 My Network             → /MyConnections
│  📅 Sessions & Advising    → /MySessions
│  📚 Tools & Resources      → /MyDigitalProducts
│                                              │
│  SETTINGS & MORE                              │
│  👑 Membership             → /MembershipManagement
│  🎫 My Tickets             → /MyTickets
│  🔗 Refer & Earn           → /Referral
│  ⚙️ Settings               → /UserSettings
│                                              │
│  🛡️ ADMIN CENTER  (admin role only)          │
│     Admin Dashboard        → /AdminDashboard
│     CRM & Users ▾          → AdminMembers, AdminOrgs, AdminApplications,
│                              AdminAdvisors, RecruiterDashboard
│     Content & Site ▾       → AdminHomepage, AdminDigitalResources,
│                              AdminContentTemplates, AdminAds, AdminBadges,
│                              AdminPolls, AdminEmailTemplates, etc.
│     System & Security ▾    → AdminAccessCodes, AdminDomainAllowlist,
│                              AdminSpamLog, AdminFeedback
│  ─────────────────────                       │
│  🚪 Sign Out               → logout()
└──────────────────────────────────────────────┘
```

---

## MOBILE BOTTOM NAV  (visible on small screens)

```
┌────────┬────────┬────────┬────────┐
│  🏠    │  💼    │  👥    │  ☰     │
│ Home   │ Jobs   │ Network│  More  │
└────────┴────────┴────────┴────────┘
```

## MOBILE HAMBURGER MENU  (slides down)

```
┌──────────────────────────────┐
│ 📱 Install App  → /AddToHomeScreen
│ 🔥 Swipe Jobs  → /MobileJobDiscover
│ Post a Job     → /JobProducts
├──────────────────────────────┤
│ COMMUNITY                     │
│   Activity Feed  → /ActivityFeed
│   People         → /People
│   Advisors       → /People?tab=advisors
│   Events         → /Events
│   Ecosystem Map  → /EcosystemMap
├──────────────────────────────┤
│ ORGANIZATION NETWORK          │
│   Consultants & Vendors  → /DirectoryConsultants
│   Nonprofits, PACs…     → /DirectoryNonprofits
│   Candidate Campaigns   → /DirectoryCampaigns
├──────────────────────────────┤
│ CAREERS                       │
│   Find Jobs         → /Jobs
│   AI Career Agent   → /CareerAgent
│   Interview Sim     → /InterviewSimulator
│   Salary Benchmark  → /SalaryBenchmarking
│   AI Resume Review  → /ResumeReview
│   Career Path       → /CareerPath
├──────────────────────────────┤
│ SERVICES                      │
│   Browse Services  → /ServicesHub
│   Sell on GAIN     → /GigCreate
│   My Orders        → /MyGigOrders
│   Manage Gigs      → /GigManage
├──────────────────────────────┤
│ LEARNING                     │
│   Thought Leadership → /ThoughtLeadership
│   Video Hub          → /VideoHub
│   Trainings          → /LearningDashboard
│   Resources Hub      → /Resources
├──────────────────────────────┤
│ NEWSLETTERS                   │
│   Democracy Activists News → /DemocracyActivistsNews
│   GAIN Power newsletter    → external ↗
│   JobsThatAreLeft          → external ↗
│   RootsCamp                → external ↗
│   ConsultantClass          → external ↗
│   Democracy University     → external ↗
├──────────────────────────────┤
│ ABOUT                        │
│   Our Story       → /our-story
│   About GAIN Power → /About
│   Help Center     → /Help
│   Contact Us      → /Contact
│   Pitch Deck      → /deck
├──────────────────────────────┤
│ FOR INDIVIDUALS  (authed)    │
│   Update Profile  → /CandidateProfile
│   My Allies       → /MyConnections
│   Coaching        → /MySessions
│   Find a Campaign → /Jobs
│   Level Up Skills → /LearningDashboard
│   Browse Services → /ServicesHub
│   Sell on GAIN    → /GigCreate
├──────────────────────────────┤
│ FOR ORGANIZATIONS  (authed)  │
│   Find Consultants    → /DirectoryConsultants
│   Employer Dashboard  → /OrgJobDashboard
│   Procurement Projects → /ProcurementProjects
│   Manage Organization → /OrgDashboard
│   Post a Job          → /JobProducts
│   Pricing & Plans     → /RateSheet
│   Why Join GAIN?      → /WhyListYourOrg
│   Create Org Page     → /Apply?intent=org
├──────────────────────────────┤
│ MY ACCOUNT  (authed)         │
│   My Dashboard     → /UserDashboard
│   Profile & Bookmarks → /CandidateProfile
│   My Network       → /MyConnections
│   Sessions & Advising → /MySessions
│   Tools & Resources → /MyDigitalProducts
│   Membership       → /MembershipManagement
│   My Tickets       → /MyTickets
│   Refer & Earn     → /Referral
│   Settings         → /UserSettings
│   Admin Dashboard  → /AdminDashboard  (admin)
│   Sign Out         → logout()
└──────────────────────────────┘
```

---

## FOOTER  (dark, full-width)

```
┌──────────┬──────────┬──────────┬──────────┬──────────┐
│ LOGO     │ Explore  │ Programs │ Help     │ Org      │
│ + tagline│ Org Net  │ RootsCamp│ Create   │ About    │
│          │ Jobs     │ Career   │ Profile  │ Why List │
│          │ Events   │ Fairs    │ Post Job │ Contact  │
│          │ Posts    │ Employer │ Find     │ Pricing  │
│          │ Services │ Services │ Cons.    │ Rate Sh. │
│          │          │          │ Networking│ Join     │
│          │          │          │ Report   │ Prospectus│
└──────────┴──────────┴──────────┴──────────┴──────────┘
│ © 2026 GAINPower    Terms · Privacy · Cookie Policy       │
└────────────────────────────────────────────────────────────┘
```

### Footer Links

| Column | Label | Link |
|---|---|---|
| Explore | Organization Network | `/DirectoryConsultants` |
| Explore | Jobs | `/Jobs` |
| Explore | Events | `/Events` |
| Explore | Posts | `/Posts` |
| Explore | Services Marketplace | `/ServicesHub` |
| Programs | RootsCamp | `/Programs/RootsCamp` |
| Programs | Career Fairs | `/ProgramCareerFairs` |
| Programs | Employer Services | `/ProgramMPX` |
| Help | Create Your Profile | `/Apply` |
| Help | Create an Organization | `/Apply?intent=org` |
| Help | Post a Job | `/JobProducts` |
| Help | Find Consultants | `/DirectoryConsultants` |
| Help | Networking Guide | `/People` |
| Help | Report a Bug / Feedback | `/SubmitFeedback` |
| Organization | About | `/About` |
| Organization | Why List Your Org | `/WhyListYourOrg` |
| Organization | Contact | `/Contact` |
| Organization | Pricing | `/Pricing` |
| Organization | Rate Sheet | `/RateSheet` |
| Organization | Join / Donate | `/Join` |
| Organization | Prospectus (Private) | `/FunderPlan2026` |
| Bottom | Terms | `/About` |
| Bottom | Privacy | `/About` |
| Bottom | Cookie Policy | `/CookiePolicy` |