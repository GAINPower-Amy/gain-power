/**
 * Help Center content — single source of truth for /Help and /Help/:topicId.
 *
 * Rules for editing:
 * - Every question has a stable `id`. It becomes the URL anchor
 *   (/Help/jobs#post-job), so do NOT change an id when you reword a question.
 * - Content here is static, trusted text. Do not render user-generated HTML.
 * - Keep sign-in and account-creation answers method-neutral. Do not name a
 *   specific login provider or claim a specific recovery flow unless it is confirmed.
 * - Do not describe a feature as live unless it works in production today.
 */

// Groups follow the platform's primary user paths. "learn" is intentionally last
// (Democracy.University is the primary training platform).
export const HELP_GROUPS = [
  { id: "start", label: "Getting started & account", blurb: "Join, get approved, and manage your account." },
  { id: "connect", label: "Make connections", blurb: "Profiles, people, and professional relationships." },
  { id: "jobs", label: "Find jobs", blurb: "Search, save, apply, and post jobs." },
  { id: "marketplace", label: "Organizations & marketplace", blurb: "Directories, providers, recommendations, and proposals." },
  { id: "learn", label: "Events & learning", blurb: "Events, resources, and programs." },
];

export const HELP_TOPICS = [
  {
    slug: "getting-started",
    group: "start",
    icon: "user",
    color: "#144fd9",
    label: "Getting started",
    summary: "What GAIN Power is, how to join, and what happens after you apply.",
    questions: [
      {
        id: "what-is-gain-power",
        q: "What is GAIN Power?",
        a: "GAIN Power is a leadership network for pro-democracy professionals — connecting organizers, consultants, campaign workers, vendors, and advocacy organizations who share a commitment to democratic values. It's a place to find jobs, discover vendors, learn, and build your professional network.",
      },
      {
        id: "create-account",
        q: "How do I create an account?",
        a: "Click 'Join' in the top navigation or the 'Join' button on the homepage and follow the prompts to create your account. Once you're signed in, you'll be prompted to complete your member profile. Start with your own profile before creating or claiming an organization.",
      },
      {
        id: "approval",
        q: "Do I need to be approved to access the platform?",
        a: "Yes — GAIN Power is a vetted community. After you create an account and submit your member profile, an admin will review your application. You'll receive an email once you're approved. The review typically takes 1–3 business days.",
      },
      {
        id: "free-to-join",
        q: "Is GAIN Power free to join?",
        a: "Yes, basic membership is free. We also offer paid individual memberships (monthly and annual) that unlock premium features such as enhanced visibility, priority access to job postings, and more. Organizations can also purchase membership tiers for additional benefits.",
      },
      {
        id: "cant-sign-in",
        q: "I registered but can't sign in — what should I do?",
        a: "Go back to the sign-in page and use the account recovery options shown there. If your profile is still pending approval, you'll see a notice instead of full access. If you're still stuck, use the Contact page and we'll help.",
      },
    ],
  },
  {
    slug: "navigating-the-site",
    group: "start",
    icon: "compass",
    color: "#12ccf7",
    label: "Navigating the site",
    summary: "Get around GAIN Power: the top menus, your account menu, search, and mobile.",
    questions: [
      {
        id: "site-overview",
        q: "How is the site organized?",
        a: "GAIN Power has five top-level menus — Jobs & Careers, Directories, Community, Resources, and About — plus your account menu (the person icon, top right). Most drop-down menus group related pages so you can jump straight to what you need. The same menus appear on mobile inside the hamburger (three-line) button. There's also a global search icon in the header that searches across jobs, people, and organizations.",
      },
      {
        id: "jobs-menu",
        q: "Where do I find jobs and career tools?",
        a: "Open 'Jobs & Careers' in the top navigation. It links to the Career Center (the main job board where you search, save, and apply to jobs) and to the Talent in Transition hub for people between roles. Your own saved and applied jobs live under your account menu → 'My Dashboard' and 'Bookmarks'.",
      },
      {
        id: "directories-menu",
        q: "What's in the Directories menu?",
        a: "The Directories menu helps you browse the community by organization type: Directory Home (the entry point), Political Parties/Candidates & Committees, Nonprofits, and Consultants & Service Providers. Each directory is a separate listing with its own filters. Service providers and firms live in the consultants directory; nonprofits, campaigns, and committees have their own categories.",
      },
      {
        id: "community-menu",
        q: "What can I do in the Community menu?",
        a: "Community is where the network lives: the Activity Feed (posts and updates), People (the member directory), Advisors (members offering career advice or coaching), Become an Advisor (to opt in), Office Hours, Talent Taskforce, MPX Employer Services, Events, and the Ecosystem Map. Use People to find and connect with members, and Events to find upcoming gatherings.",
      },
      {
        id: "resources-menu",
        q: "What's in the Resources menu?",
        a: "Resources points to the Resources Hub (guides, trainings, tools, tips, and Q&A), Standard RFPs (ready-to-use solicitation templates), and this Help Center. The GAIN Power newsletter link opens our Substack in a new tab.",
      },
      {
        id: "about-menu",
        q: "What's in the About menu?",
        a: "About holds our story, the About GAIN Power overview, our Diversity & Anti-Racism commitment, Pricing & Plans, the Help Center, Contact Us, the Pitch Deck, and Advertise on GAIN. Use Contact Us from here any time you need to reach a human.",
      },
      {
        id: "account-menu",
        q: "What's in my account menu?",
        a: "Click the person icon (top right) to open your account menu. It links to My Dashboard (overview of your activity), Edit Profile, Bookmarks (saved jobs and content), My Network (connections), Sessions & Advising, Tools & Resources, the Answer Library (for vendors), and Your Organization(s). The lower 'Settings & More' section has Getting Started, Membership, Refer & Earn, and Settings. Admins see an additional Admin Center section. Sign out is at the bottom.",
      },
      {
        id: "global-search",
        q: "How does search work?",
        a: "The magnifying glass icon in the header opens global search, which searches across jobs, people, and organizations. On directory and jobs pages there are also page-level filters and a search box to narrow results by keyword, location, category, or type.",
      },
      {
        id: "dashboard-shortcut",
        q: "How do I get back to my dashboard?",
        a: "Your dashboard is always one click away: open the account menu (person icon, top right) and choose 'My Dashboard'. If you're signed out, you'll be sent to sign in first. The dashboard is your home base for activity, recommendations, saved items, and your profile.",
      },
      {
        id: "notifications-messages",
        q: "Where are my notifications and messages?",
        a: "The bell icon in the header shows platform notifications; the message icon next to it opens your private conversations. Both are visible when you're signed in. You can also reach messages from the account menu.",
      },
      {
        id: "mobile-nav",
        q: "How do I get around on my phone?",
        a: "On mobile, tap the hamburger (three-line) button to see all five menus plus account shortcuts. A bottom navigation bar stays visible while you browse, with quick access to Home, Feed, Jobs, Explore (search), and Profile. You can also install GAIN Power to your home screen for an app-like experience from the mobile menu.",
      },
      {
        id: "cant-find-page",
        q: "I can't find a page — what should I do?",
        a: "Try global search from the header first. If you still can't find it, check the Help Center topics here, or use 'Contact Us' on the About menu and we'll point you to the right place.",
      },
    ],
  },
  {
    slug: "membership",
    group: "start",
    icon: "heart",
    color: "#eb00b0",
    label: "Membership & billing",
    summary: "Paid membership benefits, upgrades, discounts, and cancellation.",
    questions: [
      {
        id: "paid-benefits",
        q: "What are the benefits of a paid individual membership?",
        a: "Paid individual members get enhanced profile visibility, access to premium content and trainings, priority display in member search results, and support GAIN Power's mission to strengthen the pro-democracy movement.",
      },
      {
        id: "upgrade",
        q: "How do I upgrade my membership?",
        a: "Go to 'Membership' from the top-right user menu, or visit the Join page. Choose your plan and complete the checkout. Your benefits will be activated immediately.",
      },
      {
        id: "discounts",
        q: "Do you offer discounts or scholarships?",
        a: "Yes — GAIN Power periodically offers coupon codes for discounted memberships. Enter a promo code on the Join page to apply a discount. Reach out via the Contact page if you need assistance with access.",
      },
      {
        id: "cancel",
        q: "How do I cancel my membership?",
        a: "You can manage your membership from the Membership page in your dashboard. If you need further assistance with cancellation or billing, please contact us through the Contact page.",
      },
    ],
  },
  {
    slug: "account-privacy",
    group: "start",
    icon: "settings",
    color: "#48f1d0",
    label: "Account & privacy",
    summary: "Sign-in credentials, reporting content, your data, and account deletion.",
    questions: [
      {
        id: "update-credentials",
        q: "How do I update my email or password?",
        a: "If you need to change your email or password and can't find the option on the sign-in screen or in your account settings, use the Contact page and we'll help.",
      },
      {
        id: "report-content",
        q: "How do I report inappropriate content or a user?",
        a: "Use the 'Report' option available on posts, profiles, and listings. Our admin team reviews all reports and takes appropriate action within 1–2 business days.",
      },
      {
        id: "data-sharing",
        q: "Is my data shared with third parties?",
        a: "GAIN Power does not sell your personal data. Your profile information is visible to other approved members within the platform. Please review our Privacy Policy for full details.",
      },
      {
        id: "delete-account",
        q: "How do I delete my account?",
        a: "To request account deletion, contact us through the Contact page. We'll process your request and remove your data in accordance with our privacy policy.",
      },
    ],
  },
  {
    slug: "profiles",
    group: "connect",
    icon: "user",
    color: "#00bf63",
    label: "Profiles & connections",
    summary: "Set up your profile, endorse skills, connect, and message other members.",
    questions: [
      {
        id: "set-up-profile",
        q: "How do I set up my member profile?",
        a: "After signing in, go to 'My Dashboard' from the top-right user menu and click 'Edit Profile'. Fill in your name, bio, current role, skills, and social links. A complete profile helps others find and connect with you.",
      },
      {
        id: "what-to-include",
        q: "What should I include in my profile?",
        a: "Include a professional headshot, your current title and employer, a short bio, and the skills you have. You can also list your values alignment and what you're here to do — whether that's networking, finding a job, hiring, or collaborating.",
      },
      {
        id: "who-sees-profile",
        q: "Can I control who sees my profile?",
        a: "Your profile is visible to other approved GAIN Power members. Your contact email is not displayed publicly unless you choose to share it. Social media links you add will be clickable on your profile.",
      },
      {
        id: "endorse-skills",
        q: "How do I endorse a member's skills?",
        a: "Visit any member's profile page and scroll to the Skills section. Click the 'Endorse' button next to a skill to add your endorsement. Your name and photo will appear as an endorser.",
      },
      {
        id: "connect",
        q: "How do I connect with another member?",
        a: "Visit the member's profile and click the 'Connect' button. They'll receive a connection request notification. Once they accept, you'll both appear in each other's network under 'My Network'.",
      },
      {
        id: "direct-message",
        q: "Can I send a direct message to another member?",
        a: "Yes — visit their profile and click 'Message', or use the Messages section accessible from the top navigation bell icon. You can have private conversations with any member.",
      },
    ],
  },
  {
    slug: "become-advisor",
    group: "connect",
    icon: "message",
    color: "#12ccf7",
    label: "Become an advisor",
    summary: "Step-by-step guide to opting in, getting approved, and offering career advice or coaching.",
    questions: [
      {
        id: "advisor-overview",
        q: "What is a GAIN Power advisor?",
        a: "An advisor is an approved member who offers career guidance to the community. There are two types: Career Advisors (free) volunteer time for informational interviews and casual advice, and Professional Coaches (paid) offer formal, paid coaching booked through their own scheduling link. Advisors appear in a filtered view of People so members can find and book them.",
      },
      {
        id: "advisor-step-1",
        q: "Step 1 — Complete your member profile",
        a: "Before you can advise, your personal profile must be set up. From the top-right user menu choose 'Edit Profile' and complete the Basics, Work, and Skills tabs at minimum — your name, headshot, current title, and location are used on your advisor card. Your profile must be approved by GAIN before your advisor opt-in is reviewed.",
      },
      {
        id: "advisor-step-2",
        q: "Step 2 — Opt in as an advisor",
        a: "In 'Edit Profile', open the Advisor tab and turn on 'I want to be an advisor'. This adds you to the review queue (your advisor status starts as 'pending') but does not publish anything yet.",
      },
      {
        id: "advisor-step-3",
        q: "Step 3 — Choose your type and add details",
        a: "Pick 'Career Advisor (Free)' or 'Professional Coach (Paid)'. Then fill in your advisor bio, areas of expertise, suggested session themes, years of experience, and a monthly session cap that fits your availability. These details tell members what you can help with and what to ask you.",
      },
      {
        id: "advisor-step-4",
        q: "Step 4 — Add your calendar link",
        a: "Add a personal scheduling link (for example Calendly) in the Availability tab. This link is required to make the advising option live on your profile — without it, members can't book you, so your advisor listing stays hidden until you add one.",
      },
      {
        id: "advisor-step-5",
        q: "Step 5 — Save and submit for review",
        a: "Save your profile. Your advisor opt-in is sent to GAIN for review. An admin approves your advisor status, after which you appear in the advisor directory. You'll be able to see your status ('pending', 'approved', or 'paused') on the Advisor tab of your profile.",
      },
      {
        id: "advisor-where-shown",
        q: "Where do I appear as an advisor?",
        a: "Once approved, you're listed in the advisor directory — a filtered view of People found under Community → Advisors. Members browse by expertise and theme, then book a session through your calendar link.",
      },
      {
        id: "advisor-pause",
        q: "Can I pause or stop advising?",
        a: "Yes. Open the Advisor tab in 'Edit Profile' and turn the advisor toggle off, or contact GAIN to pause your status. Turning it off removes you from the advisor directory until you opt back in.",
      },
      {
        id: "advisor-payment",
        q: "Do advisors get paid through GAIN Power?",
        a: "Free Career Advisors are not paid. Professional Coaches set their own rates and handle their own bookings and payments through their scheduling link — GAIN Power does not process coach payments or take a fee. The platform connects you with members; the rest is between you and the person you coach.",
      },
    ],
  },
  {
    slug: "jobs",
    group: "jobs",
    icon: "briefcase",
    color: "#12ccf7",
    label: "Jobs & hiring",
    summary: "Find and save jobs, apply, and post a job for your organization.",
    questions: [
      {
        id: "find-jobs",
        q: "How do I find jobs on GAIN Power?",
        a: "Click 'Jobs' in the main navigation. You can search by keyword, filter by employment type (full-time, part-time, contract), location, and salary range. Click any job to see the full description and apply.",
      },
      {
        id: "save-jobs",
        q: "Can I save jobs to apply to later?",
        a: "Yes — click the bookmark icon on any job card to save it. View your saved jobs from the 'My Dashboard' section under Saved Jobs.",
      },
      {
        id: "apply-for-job",
        q: "How do I apply for a job?",
        a: "Click on the job listing to view the full details. Each posting includes the application method — either a direct application form, an email address, or a link to an external careers page.",
      },
      {
        id: "post-job",
        q: "How do I post a job?",
        a: "Your organization must have an active membership that includes job posting credits. Go to your organization's dashboard and click 'Post a Job'. Fill in the role details and submit — it will be reviewed and published shortly.",
      },
    ],
  },
  {
    slug: "organizations",
    group: "marketplace",
    icon: "building",
    color: "#eb00b0",
    label: "Organizations & directory",
    summary: "Add or claim an organization, manage it, and understand recommendations.",
    questions: [
      {
        id: "add-organization",
        q: "How do I add my organization to the directory?",
        a: "Start with yourself: create or sign in to your personal GAIN account and complete your personal profile. Organization management is attached to a person. Then search the Organization Directory first. If your organization already has a GAIN page, claim it; if it does not, create a new organization page. Once you have access, you can add organization details, team members, jobs, events, and—if applicable—separate Marketplace services.",
      },
      {
        id: "org-types",
        q: "What types of organizations can be listed?",
        a: "We list consulting firms and agencies, technology companies, creative/media companies, legal/compliance/accounting firms, fundraising firms, field/organizing firms, training and leadership organizations, nonprofits, candidate campaigns, PACs, party committees, labor organizations, voting/civic engagement organizations, and more. Marketplace services are listed separately from organization type.",
      },
      {
        id: "claim-org",
        q: "How do I claim an existing organization profile?",
        a: "First complete your personal GAIN profile. Then visit the existing organization page and click 'Claim & Verify'. Use a verified email you control; a matching organization domain can strengthen verification, while legitimate domain differences can be explained for manual review. Claiming grants approved management rights—it does not transfer ownership of GAIN's canonical organization record.",
      },
      {
        id: "manage-org",
        q: "How do I manage my organization's profile after it's approved?",
        a: "Go to 'My Dashboard' and select your organization. You'll find options to edit your profile, manage team members, post jobs, post events, and access the Vendor Dashboard for RFP responses and recommendation management.",
      },
      {
        id: "vendor-dashboard",
        q: "What is the Vendor Dashboard?",
        a: "The Vendor Dashboard is a management hub for service provider organizations. It lets you view incoming RFP requests, submit proposals, see published professional recommendations, respond to recommendations, review analytics, and update your availability status.",
      },
      {
        id: "recommendations",
        q: "How do recommendations work for organizations?",
        a: "People with direct professional experience can submit recommendations with structured context about the relationship, services and project. GAIN reviews and verifies recommendations before publication. Providers cannot approve or suppress recommendations, but they can respond publicly or privately dispute a factual issue with GAIN. GAIN does not use star ratings for professional recommendations.",
      },
      {
        id: "gain-endorsement",
        q: "Does GAIN Power endorse the providers in the directory?",
        a: "No. A listing describes what a provider offers; being listed, or having a more complete profile, does not mean GAIN Power recommends or ranks that provider. Use the profile details, recommendations from people with direct experience, and side-by-side comparison to judge fit for your needs.",
      },
      {
        id: "org-membership-tiers",
        q: "What are the paid membership tiers for organizations?",
        a: "Organization memberships range from Small to Large tiers. Paid members get enhanced visibility in directory searches, a premium badge, the ability to post jobs and events, access to RFP tools, and priority placement in search results.",
      },
    ],
  },
  {
    slug: "proposals",
    group: "marketplace",
    icon: "message",
    color: "#144fd9",
    label: "RFPs & proposals",
    summary: "Request proposals from providers, or respond to requests as a provider.",
    questions: [
      {
        id: "what-is-rfp",
        q: "What is an RFP?",
        a: "An RFP (Request for Proposal) is a formal request sent by a campaign, nonprofit, or organization to vendors asking them to submit proposals for a project. It describes the project, budget range, and timeline.",
      },
      {
        id: "send-rfp",
        q: "How do I send an RFP to vendors?",
        a: "In the Directory, select vendors you're interested in using the checkboxes, then click 'Request Proposals' in the comparison bar that appears at the bottom. Fill in your project details and it will be sent to all selected vendors.",
      },
      {
        id: "vendors-find-clients",
        q: "I'm a vendor — can I use GAIN Power to find clients?",
        a: "Yes. Beyond having a directory listing, vendors can respond to RFPs sent by campaigns and organizations through the platform. Check your Vendor Dashboard regularly for incoming RFPs.",
      },
      {
        id: "vendors-respond",
        q: "How do vendors respond to RFPs?",
        a: "Vendors see incoming RFPs in their Vendor Dashboard. They can click 'Submit Proposal' to respond with a cover letter, proposed budget, timeline, team description, and approach.",
      },
      {
        id: "message-vendor",
        q: "Can I message a vendor directly about an RFP?",
        a: "Yes — both the RFP detail page (for requesters) and the Vendor Dashboard (for vendors) include an inline messaging thread per RFP. Click 'Message' next to a proposal or RFP to open a private chat about scope, budget, and next steps.",
      },
      {
        id: "after-proposals",
        q: "What happens after I receive proposals?",
        a: "As the RFP requester, you can view all submitted proposals in the RFP detail page. You can shortlist, decline, or award proposals. Use the messaging feature to follow up with vendors before making a decision.",
      },
    ],
  },
  {
    slug: "events-learning",
    group: "learn",
    icon: "award",
    color: "#bffa30",
    textColor: "#000",
    label: "Events & learning",
    summary: "Find and post events, browse resources, and learn about programs.",
    questions: [
      {
        id: "find-events",
        q: "How do I find events?",
        a: "Click 'Events' in the navigation. You can browse upcoming events, filter by location, and switch between list and calendar views. RSVP to events directly on the platform.",
      },
      {
        id: "post-event",
        q: "Can I post an event for my organization?",
        a: "Yes — if your organization has an active membership, you can post events from the organization's dashboard. Events are reviewed before going live.",
      },
      {
        id: "learning-resources",
        q: "What resources are available in the Learning section?",
        a: "The Learning section includes guides, trainings, tools, tips, Q&A boards, thought leadership articles, and a learning dashboard to track your progress. Content covers hiring, strategy, tech, creative, fundraising, field organizing, and more.",
      },
      {
        id: "submit-resource",
        q: "How do I submit a resource or training?",
        a: "Use the 'Submit Resource' link (found in your dashboard or via direct URL /SubmitResource). Fill in the details about the resource — title, description, URL, format, and category. Submissions are reviewed by admins.",
      },
      {
        id: "idea-awards",
        q: "What are the Powerful IDEA Awards?",
        a: "The IDEA Awards are GAIN Power's monthly recognition program celebrating outstanding people and organizations across five categories: Creative Communications, Inspirational Orgs, Powerful Programs, Transformational Talent, and Transformative Technology. Members can nominate and vote.",
      },
      {
        id: "rootscamp",
        q: "What is RootsCamp?",
        a: "RootsCamp is GAIN Power's signature unconference — an open-space event where participants lead their own sessions on organizing, technology, campaigns, and movement building. Check the Programs section for the next event.",
      },
    ],
  },
];

// Hub "Getting started" path. `to` values are existing routes only.
export const GETTING_STARTED_STEPS = [
  {
    n: 1,
    title: "Create your profile",
    desc: "Start with yourself. Create your account and complete your member profile.",
    to: "/Apply",
  },
  {
    n: 2,
    title: "Get approved",
    desc: "An admin reviews new profiles. Here's what to expect and how long it takes.",
    to: "/Help/getting-started#approval",
  },
  {
    n: 3,
    title: "Pick your path",
    desc: "Find jobs, make connections, or browse the marketplace.",
    to: "#topics",
    isAnchor: true,
  },
];

export function getTopic(slug) {
  if (!slug) return null;
  const s = String(slug).toLowerCase();
  return HELP_TOPICS.find((t) => t.slug === s) || null;
}