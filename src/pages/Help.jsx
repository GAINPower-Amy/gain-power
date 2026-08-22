import React, { useState } from "react";
import { Search, ChevronDown, User, Building2, Briefcase, MessageSquare, Award, Settings, Heart, BookOpen, Clock, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import QuickAccessBar from "@/components/shared/QuickAccessBar";

const FAQ_SECTIONS = [
  {
    id: "getting-started",
    icon: User,
    label: "Getting Started",
    color: "#144fd9",
    questions: [
      {
        q: "What is GAIN Power?",
        a: "GAIN Power is a leadership network for pro-democracy professionals — connecting organizers, consultants, campaign workers, vendors, and advocacy organizations who share a commitment to democratic values. It's a place to find jobs, discover vendors, learn, and build your professional network."
      },
      {
        q: "How do I create an account?",
        a: "Click 'Join' in the top navigation or the 'Join' button on the homepage. You'll be directed to our sign-up page where you can register with your email address. Once registered, you'll be prompted to complete your member profile."
      },
      {
        q: "Do I need to be approved to access the platform?",
        a: "Yes — GAIN Power is a vetted community. After you create an account and submit your member profile, an admin will review your application. You'll receive an email once you're approved. The review typically takes 1–3 business days."
      },
      {
        q: "Is GAIN Power free to join?",
        a: "Yes, basic membership is free. We also offer paid individual memberships (monthly and annual) that unlock premium features such as enhanced visibility, priority access to job postings, and more. Organizations can also purchase membership tiers for additional benefits."
      },
      {
        q: "I registered but can't log in — what should I do?",
        a: "If you're having trouble logging in, try resetting your password using the 'Forgot Password' link on the login page. If your profile is still pending approval, you'll see a notice. Contact us at the link in the footer if the issue persists."
      },
    ]
  },
  {
    id: "member-profile",
    icon: User,
    label: "Member Profiles",
    color: "#00bf63",
    questions: [
      {
        q: "How do I set up my member profile?",
        a: "After logging in, go to 'My Dashboard' from the top-right user menu and click 'Edit Profile'. Fill in your name, bio, current role, skills, and social links. A complete profile helps others find and connect with you."
      },
      {
        q: "What should I include in my profile?",
        a: "Include a professional headshot, your current title and employer, a short bio, and the skills you have. You can also list your values alignment and what you're here to do — whether that's networking, finding a job, hiring, or collaborating."
      },
      {
        q: "Can I control who sees my profile?",
        a: "Your profile is visible to other approved GAIN Power members. Your contact email is not displayed publicly unless you choose to share it. Social media links you add will be clickable on your profile."
      },
      {
        q: "How do I endorse a member's skills?",
        a: "Visit any member's profile page and scroll to the Skills section. Click the 'Endorse' button next to a skill to add your endorsement. Your name and photo will appear as an endorser."
      },
      {
        q: "How do I connect with another member?",
        a: "Visit the member's profile and click the 'Connect' button. They'll receive a connection request notification. Once they accept, you'll both appear in each other's network under 'My Network'."
      },
      {
        q: "Can I send a direct message to another member?",
        a: "Yes — visit their profile and click 'Message', or use the Messages section accessible from the top navigation bell icon. You can have private conversations with any member."
      },
    ]
  },
  {
    id: "organizations",
    icon: Building2,
    label: "Organization Profiles",
    color: "#eb00b0",
    questions: [
      {
        q: "How do I add my organization to the directory?",
        a: "Start with yourself: create or sign in to your personal GAIN account and complete your personal profile. Organization management is attached to a person. Then search the Organization Directory first. If your organization already has a GAIN page, claim it; if it does not, create a new organization page. Once you have access, you can add organization details, team members, jobs, events, and—if applicable—separate Marketplace services."
      },
      {
        q: "What types of organizations can be listed?",
        a: "We list consulting firms and agencies, technology companies, creative/media companies, legal/compliance/accounting firms, fundraising firms, field/organizing firms, training and leadership organizations, nonprofits, candidate campaigns, PACs, party committees, labor organizations, voting/civic engagement organizations, and more. Marketplace services are listed separately from organization type."
      },
      {
        q: "How do I claim an existing organization profile?",
        a: "First complete your personal GAIN profile. Then visit the existing organization page and click 'Claim & Verify'. Use a verified email you control; a matching organization domain can strengthen verification, while legitimate domain differences can be explained for manual review. Claiming grants approved management rights—it does not transfer ownership of GAIN's canonical organization record."
      },
      {
        q: "How do I manage my organization's profile after it's approved?",
        a: "Go to 'My Dashboard' and select your organization. You'll find options to edit your profile, manage team members, post jobs, post events, and access the Vendor Dashboard for RFP responses and recommendation management."
      },
      {
        q: "What is the Vendor Dashboard?",
        a: "The Vendor Dashboard is a management hub for service provider organizations. It lets you view incoming RFP requests, submit proposals, see published professional recommendations, respond to recommendations, review analytics, and update your availability status."
      },
      {
        q: "How do recommendations work for organizations?",
        a: "People with direct professional experience can submit recommendations with structured context about the relationship, services and project. GAIN reviews and verifies recommendations before publication. Providers cannot approve or suppress recommendations, but they can respond publicly or privately dispute a factual issue with GAIN. GAIN does not use star ratings for professional recommendations."
      },
      {
        q: "What are the paid membership tiers for organizations?",
        a: "Organization memberships range from Small to Large tiers. Paid members get enhanced visibility in directory searches, a premium badge, the ability to post jobs and events, access to RFP tools, and priority placement in search results."
      },
    ]
  },
  {
    id: "jobs",
    icon: Briefcase,
    label: "Jobs & Hiring",
    color: "#12ccf7",
    questions: [
      {
        q: "How do I find jobs on GAIN Power?",
        a: "Click 'Jobs' in the main navigation. You can search by keyword, filter by employment type (full-time, part-time, contract), location, and salary range. Click any job to see the full description and apply."
      },
      {
        q: "How do I post a job?",
        a: "Your organization must have an active membership that includes job posting credits. Go to your organization's dashboard and click 'Post a Job'. Fill in the role details and submit — it will be reviewed and published shortly."
      },
      {
        q: "Can I save jobs to apply to later?",
        a: "Yes — click the bookmark icon on any job card to save it. View your saved jobs from the 'My Dashboard' section under Saved Jobs."
      },
      {
        q: "How do I apply for a job?",
        a: "Click on the job listing to view the full details. Each posting includes the application method — either a direct application form, an email address, or a link to an external careers page."
      },
      {
        q: "I'm a vendor — can I use GAIN Power to find clients?",
        a: "Yes! Beyond having a directory listing, vendors can respond to RFPs (Request for Proposals) sent by campaigns and organizations through the platform. Check your Vendor Dashboard regularly for incoming RFPs."
      },
    ]
  },
  {
    id: "rfp",
    icon: MessageSquare,
    label: "RFPs & Proposals",
    color: "#144fd9",
    questions: [
      {
        q: "What is an RFP?",
        a: "An RFP (Request for Proposal) is a formal request sent by a campaign, nonprofit, or organization to vendors asking them to submit proposals for a project. It describes the project, budget range, and timeline."
      },
      {
        q: "How do I send an RFP to vendors?",
        a: "In the Directory, select vendors you're interested in using the checkboxes, then click 'Request Proposals' in the comparison bar that appears at the bottom. Fill in your project details and it will be sent to all selected vendors."
      },
      {
        q: "How do vendors respond to RFPs?",
        a: "Vendors see incoming RFPs in their Vendor Dashboard. They can click 'Submit Proposal' to respond with a cover letter, proposed budget, timeline, team description, and approach."
      },
      {
        q: "Can I message a vendor directly about an RFP?",
        a: "Yes — both the RFP detail page (for requesters) and the Vendor Dashboard (for vendors) include an inline messaging thread per RFP. Click 'Message' next to a proposal or RFP to open a private chat about scope, budget, and next steps."
      },
      {
        q: "What happens after I receive proposals?",
        a: "As the RFP requester, you can view all submitted proposals in the RFP detail page. You can shortlist, decline, or award proposals. Use the messaging feature to follow up with vendors before making a decision."
      },
    ]
  },
  {
    id: "events-resources",
    icon: Award,
    label: "Events & Resources",
    color: "#bffa30",
    textColor: "#000",
    questions: [
      {
        q: "How do I find events?",
        a: "Click 'Events' in the navigation. You can browse upcoming events, filter by location, and switch between list and calendar views. RSVP to events directly on the platform."
      },
      {
        q: "Can I post an event for my organization?",
        a: "Yes — if your organization has an active membership, you can post events from the organization's dashboard. Events are reviewed before going live."
      },
      {
        q: "What resources are available in the Learning section?",
        a: "The Learning section includes guides, trainings, tools, tips, Q&A boards, thought leadership articles, and a learning dashboard to track your progress. Content covers hiring, strategy, tech, creative, fundraising, field organizing, and more."
      },
      {
        q: "How do I submit a resource or training?",
        a: "Use the 'Submit Resource' link (found in your dashboard or via direct URL /SubmitResource). Fill in the details about the resource — title, description, URL, format, and category. Submissions are reviewed by admins."
      },
      {
        q: "What are the Powerful IDEA Awards?",
        a: "The IDEA Awards are GAIN Power's monthly recognition program celebrating outstanding people and organizations across five categories: Creative Communications, Inspirational Orgs, Powerful Programs, Transformational Talent, and Transformative Technology. Members can nominate and vote."
      },
      {
        q: "What is RootsCamp?",
        a: "RootsCamp is GAIN Power's signature unconference — an open-space event where participants lead their own sessions on organizing, technology, campaigns, and movement building. Check the Programs section for the next event."
      },
    ]
  },
  {
    id: "membership",
    icon: Heart,
    label: "Membership & Billing",
    color: "#eb00b0",
    questions: [
      {
        q: "What are the benefits of a paid individual membership?",
        a: "Paid individual members get enhanced profile visibility, access to premium content and trainings, priority display in member search results, and support GAIN Power's mission to strengthen the pro-democracy movement."
      },
      {
        q: "How do I upgrade my membership?",
        a: "Go to 'Membership' from the top-right user menu, or visit the Join page. Choose your plan and complete the checkout. Your benefits will be activated immediately."
      },
      {
        q: "Do you offer discounts or scholarships?",
        a: "Yes — GAIN Power periodically offers coupon codes for discounted memberships. Enter a promo code on the Join page to apply a discount. Reach out via the Contact page if you need assistance with access."
      },
      {
        q: "How do I cancel my membership?",
        a: "You can manage your membership from the Membership page in your dashboard. If you need further assistance with cancellation or billing, please contact us through the Contact page."
      },
    ]
  },
  {
    id: "account",
    icon: Settings,
    label: "Account & Privacy",
    color: "#48f1d0",
    questions: [
      {
        q: "How do I update my email or password?",
        a: "Account credentials are managed through the GAIN Power login system. Use the 'Forgot Password' flow on the login page to reset your password. For email changes, contact us directly."
      },
      {
        q: "How do I report inappropriate content or a user?",
        a: "Use the 'Report' option available on posts, profiles, and listings. Our admin team reviews all reports and takes appropriate action within 1–2 business days."
      },
      {
        q: "Is my data shared with third parties?",
        a: "GAIN Power does not sell your personal data. Your profile information is visible to other approved members within the platform. Please review our Privacy Policy for full details."
      },
      {
        q: "How do I delete my account?",
        a: "To request account deletion, contact us through the Contact page. We'll process your request and remove your data in accordance with our privacy policy."
      },
    ]
  },
];

function FAQItem({ question, answer }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-black/8 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full text-left py-4 flex items-start justify-between gap-4 hover:text-[#144fd9] transition-colors group"
      >
        <span className="font-medium text-sm leading-relaxed">{question}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 mt-0.5 transition-transform text-black/30 group-hover:text-[#144fd9] ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="pb-4 text-sm text-black/60 leading-relaxed pr-8">
          {answer}
        </div>
      )}
    </div>
  );
}

function HelpGuideCard({ guide }) {
  return (
    <Link
      to={createPageUrl("GuideDetail") + `?id=${guide.id}`}
      className="group flex flex-col rounded-xl border border-black/8 bg-white hover:border-black/20 overflow-hidden transition-all duration-200 hover:shadow-md"
    >
      {/* Image */}
      <div className="relative h-40 bg-black/5 overflow-hidden shrink-0">
        {guide.featured_image ? (
          <img
            src={guide.featured_image}
            alt={guide.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-black/10 to-black/5 flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-black/20" />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-bold text-base leading-snug group-hover:text-[#144fd9] transition-colors line-clamp-2">{guide.title}</h3>
        <p className="text-sm text-black/50 mt-2 line-clamp-2 flex-1 leading-relaxed">{guide.summary}</p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5">
          <div className="flex items-center gap-1 text-[10px] text-black/30">
            {guide.read_time_minutes && <><Clock className="w-3 h-3" />{guide.read_time_minutes} min read</>}
          </div>
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] group-hover:gap-2 transition-all">
            Read <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function Help() {
  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState(null);

  const { data: helpGuides = [], isLoading: guidesLoading } = useQuery({
    queryKey: ["help-guides"],
    queryFn: () => base44.entities.Guide.filter({ status: "published", category: "help" }, "-published_at", 20),
  });

  const filteredGuides = helpGuides.filter(
    (g) =>
      !search ||
      g.title?.toLowerCase().includes(search.toLowerCase()) ||
      g.summary?.toLowerCase().includes(search.toLowerCase())
  );

  const filteredSections = FAQ_SECTIONS.map((section) => ({
    ...section,
    questions: section.questions.filter(
      (item) =>
        !search ||
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((s) => s.questions.length > 0);

  const displaySections = activeSection && !search
    ? filteredSections.filter((s) => s.id === activeSection)
    : filteredSections;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-black text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Help Center</h1>
          <p className="text-white/60 text-lg mb-8">Find answers to common questions about using GAIN Power</p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setActiveSection(null); }}
              placeholder="Search for help..."
              className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Category pills */}
        {!search && (
          <div className="flex flex-wrap gap-2 mb-10">
            <button
              onClick={() => setActiveSection(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all border ${!activeSection ? "bg-black text-white border-black" : "border-black/10 text-black/60 hover:border-black/30 hover:text-black"}`}
            >
              All Topics
            </button>
            {FAQ_SECTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setActiveSection(s.id === activeSection ? null : s.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all border flex items-center gap-1.5 ${activeSection === s.id ? "bg-black text-white border-black" : "border-black/10 text-black/60 hover:border-black/30 hover:text-black"}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {s.label}
                </button>
              );
            })}
          </div>
        )}

        {search && (
          <p className="text-sm text-black/50 mb-6">
            {filteredSections.reduce((acc, s) => acc + s.questions.length, 0) + filteredGuides.length} result{filteredSections.reduce((acc, s) => acc + s.questions.length, 0) + filteredGuides.length !== 1 ? "s" : ""} for "<span className="font-medium text-black">{search}</span>"
          </p>
        )}

        {/* Help Guides Section */}
        {filteredGuides.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold mb-6">Help Guides & Tutorials</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGuides.map(g => <HelpGuideCard key={g.id} guide={g} />)}
            </div>
          </div>
        )}

        {/* FAQ Sections */}
        <div className="grid md:grid-cols-2 gap-6">
          {displaySections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.id} className="border border-black/8 rounded-2xl overflow-hidden">
                <div
                  className="flex items-center gap-3 px-6 py-4"
                  style={{ backgroundColor: section.color + "12" }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: section.color }}
                  >
                    <Icon className="w-4 h-4" style={{ color: section.textColor || "#fff" }} />
                  </div>
                  <h2 className="font-semibold text-sm">{section.label}</h2>
                  <span className="ml-auto text-xs text-black/30">{section.questions.length} question{section.questions.length !== 1 ? "s" : ""}</span>
                </div>
                <div className="px-6">
                  {section.questions.map((item, i) => (
                    <FAQItem key={i} question={item.q} answer={item.a} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {displaySections.length === 0 && filteredGuides.length === 0 && (
          <div className="text-center py-20">
            <Search className="w-10 h-10 text-black/10 mx-auto mb-3" />
            <p className="text-black/40">No results found for "{search}"</p>
            <button onClick={() => setSearch("")} className="mt-3 text-sm text-[#144fd9] hover:underline">Clear search</button>
          </div>
        )}

        {/* Contact CTA */}
        <div className="mt-12 bg-black text-white rounded-3xl px-8 py-10 text-center">
          <h3 className="text-xl font-bold mb-2">Still have questions?</h3>
          <p className="text-white/60 mb-6 text-sm">Our team is happy to help. Reach out and we'll get back to you promptly.</p>
          <a
            href="/Contact"
            className="inline-flex items-center gap-2 bg-white text-black font-semibold px-6 py-3 rounded-full text-sm hover:bg-white/90 transition-colors"
          >
            Contact Us
          </a>
        </div>
      </div>
      <QuickAccessBar />
    </div>
  );
}