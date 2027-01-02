import { useEffect } from 'react';
import CRMConsole from '@/components/crm-network/CRMConsole';
import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import SignupSourceTracker from '@/components/shared/SignupSourceTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation, useParams } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { resolveLegacyPath } from './lib/legacyRedirects';
import { isPublicPreview } from '@/lib/publicPreview';
import { isLaunchWindowOpen } from '@/lib/launchWindow';
import LaunchWindowOutlet from '@/components/LaunchWindowOutlet';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from "next-themes";
import ProtectedRoute from '@/components/ProtectedRoute';
import BannedScreen from '@/pages/BannedScreen';
import DisclaimerBanners from '@/components/shared/DisclaimerBanners';
import MemberGate from '@/components/shared/MemberGate';
import Login from '@/pages/Login';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Mfa from '@/pages/Mfa';
import Register from '@/pages/Register';
import RegionGate from '@/pages/RegionGate';
import Landing from '@/pages/Landing';
import ThoughtLeadership from './pages/ThoughtLeadership';
import ThoughtLeadershipDetail from './pages/ThoughtLeadershipDetail';
import VideoHub from './pages/VideoHub';
import PostDetail from './pages/PostDetail';
import LearningDashboard from './pages/LearningDashboard';
import Directory from './pages/Directory';
import PostAJob from './pages/PostAJob';
import EmployerAccess from './pages/EmployerAccess';
import DirectoryCampaigns from './pages/DirectoryCampaigns';
import DirectoryNonprofits from './pages/DirectoryNonprofits';

import DirectoryPolitical from './pages/DirectoryPolitical';
import DirectoryBusinesses from './pages/DirectoryBusinesses';
import DirectoryMedia from './pages/DirectoryMedia';
import VendorDashboard from './pages/VendorDashboard';
import Messages from './pages/Messages';
import MembershipManagement from './pages/MembershipManagement';
import MyConnections from './pages/MyConnections';
import SubmitResource from './pages/SubmitResource';
import RequestTraining from './pages/RequestTraining';
import SubmitSpotlight from './pages/SubmitSpotlight';
import SubmitArticle from './pages/SubmitArticle';
import AdminThoughtLeadership from './pages/AdminThoughtLeadership';
import AdminDirectoryRequests from './pages/AdminDirectoryRequests';
import AdminPolls from './pages/AdminPolls';
import Help from './pages/Help';
import HelpTopic from './pages/HelpTopic';
import AdminFeedback from './pages/AdminFeedback';
import AdminToday from './pages/AdminToday';
import AdminModeration from './pages/AdminModeration';
import ActivityFeed from './pages/ActivityFeed';
import SkillMarketplace from './pages/SkillMarketplace';
import Recommendations from './pages/Recommendations';
import Apply from './pages/Apply';
import PendingApproval from './pages/PendingApproval';
import AdminAccessCodes from './pages/AdminAccessCodes';
import AdminMembers from './pages/AdminMembers';
import AdminOrgs from './pages/AdminOrgs';
import AdminOrgEnricher from './pages/AdminOrgEnricher';
import Referral from './pages/Referral';
import ReferralLeaderboard from './pages/ReferralLeaderboard';
import AdminJobProducts from './pages/AdminJobProducts';
import CheckoutPage from './pages/CheckoutPage';
import CheckoutSuccess from './pages/CheckoutSuccess';
import OrgJobDashboard from './pages/OrgJobDashboard';
import OrgMembershipUpgrade from './pages/OrgMembershipUpgrade';
import RateSheet from './pages/RateSheet';
import AdvertiseWithGAIN from './pages/AdvertiseWithGAIN';
import WhyListYourOrg from './pages/WhyListYourOrg';
import JobApplications from './pages/JobApplications';
import Posts from './pages/Posts';
import InterviewScheduler from './pages/InterviewScheduler';
import InterviewFeedback from './pages/InterviewFeedback';
import AdminGuides from './pages/AdminGuides';
import AdminPosts from './pages/AdminPosts';
import AdminJobs from './pages/AdminJobs';
import AdminJobDistribution from './pages/AdminJobDistribution';
import AdminJobOrgMatching from './pages/AdminJobOrgMatching';
import AdminOrgFeeds from './pages/AdminOrgFeeds';
import AdminFirmImport from './pages/AdminFirmImport';
import AdminEmailTemplates from './pages/AdminEmailTemplates';
import AdminTransactionalEmails from './pages/AdminTransactionalEmails';
import DigitalMarketplace from './pages/DigitalMarketplace';
import DigitalResourceDetail from './pages/DigitalResourceDetail';
import SubmitDigitalResource from './pages/SubmitDigitalResource';
import MyDigitalProducts from './pages/MyDigitalProducts';
import AdminDigitalResources from './pages/AdminDigitalResources';
import AdminTestimonials from './pages/AdminTestimonials';
import SubmitTestimonial from './pages/SubmitTestimonial';
import TestimonialsShowcase from './pages/TestimonialsShowcase';
import CookiePolicy from './pages/CookiePolicy';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import RecommendationGuidelines from './pages/RecommendationGuidelines';
import CodeOfConduct from './pages/CodeOfConduct';
import NDA from './pages/NDA';
import EventCheckoutSuccess from './pages/EventCheckoutSuccess';
import OrgEventTickets from './pages/OrgEventTickets';
import OrgAnalytics from './pages/OrgAnalytics';
import ProcurementProjects from './pages/ProcurementProjects';
import ProcurementProjectDetail from './pages/ProcurementProjectDetail';
import PersonalizedFeed from './pages/PersonalizedFeed';
import CareerAgent from './pages/CareerAgent';
import CareerPath from './pages/CareerPath';
import InterviewSimulator from './pages/InterviewSimulator';
import SalaryBenchmarking from './pages/SalaryBenchmarking';
import Analytics from './pages/Analytics';
import AdminAds from './pages/AdminAds';
import SubmitFeedback from './pages/SubmitFeedback';
import ProjectDashboard from './pages/ProjectDashboard';
import AdminApplications from './pages/AdminApplications';
import AdminWaitlist from './pages/AdminWaitlist';
import AdminSignups from './pages/AdminSignups';
import AdminApplicationStatus from './pages/AdminApplicationStatus';
import OrgInvoices from './pages/OrgInvoices';
import SubmitProposal from './pages/SubmitProposal';
import MobileJobDiscover from './pages/MobileJobDiscover';
import AddToHomeScreen from './pages/AddToHomeScreen';
import DemocracyActivistsNews from './pages/DemocracyActivistsNews';
import GettingStarted from './pages/GettingStarted';
import TalentTransition from "./pages/TalentTransition";
import TalentTransitionRegister from "./pages/TalentTransitionRegister";
import TalentTransitionCareerFair from "./pages/TalentTransitionCareerFair";
import SponsorTheSeries from "./pages/SponsorTheSeries";
import DonateToTheSeries from "./pages/DonateToTheSeries";
import TalentTransitionSubmit from "./pages/TalentTransitionSubmit";
import AdminTalentTransition from "./pages/AdminTalentTransition";
import Writing from './pages/Writing';
import SubmitStoryIdea from './pages/SubmitStoryIdea';

import LinkedInAgent from './pages/LinkedInAgent';
import AdminDashboard from './pages/AdminDashboard';
import AdminTasks from './pages/AdminTasks';
import AdminDirectoryAnalytics from './pages/AdminDirectoryAnalytics';
import AdminJobOrders from './pages/AdminJobOrders';
import ResumeReview from './pages/ResumeReview';

import AdminBadges from './pages/AdminBadges';
import AdminAdvisors from './pages/AdminAdvisors';
import AdminDomainAllowlist from './pages/AdminDomainAllowlist';
import AdminSpamLog from './pages/AdminSpamLog';
import AdminOrgStatus from './pages/AdminOrgStatus';
import AdminHubSync from './pages/AdminHubSync';
import AdminShareImages from './pages/AdminShareImages';
import AdminMediaLibrary from './pages/AdminMediaLibrary';
import ConsultantDirectoryEmbed from './pages/ConsultantDirectoryEmbed';
import EmbedPartnerKit from './pages/EmbedPartnerKit';
import AdminEcosystemGaps from './pages/AdminEcosystemGaps';
import AdminProfileCompleteness from './pages/AdminProfileCompleteness';
import AdminHomepage from './pages/AdminHomepage';
import UserSettings from './pages/UserSettings';
import ProfileViewers from './pages/ProfileViewers';
import AdminVerifications from './pages/AdminVerifications';
import MyCredits from './pages/MyCredits';
import CandidateProfile from './pages/CandidateProfile';
import OfficeHours from './pages/OfficeHours';
import AdvisorDetail from './pages/AdvisorDetail';
import MySessions from './pages/MySessions';
import EcosystemMap from './pages/EcosystemMap';
import FindYourLane from './pages/FindYourLane';
import CareerExplorer from './pages/CareerExplorer';
import OurStory from './pages/OurStory';
import VendorAnswers from './pages/VendorAnswers';
import StandardSolicitations from './pages/StandardSolicitations';
import RFPPortal from './pages/RFPPortal';
import StandardRFP from './pages/StandardRFP';
import RecruiterDashboard from './pages/RecruiterDashboard';
import OrgEdit from './pages/OrgEdit';
import OrgDashboard from './pages/OrgDashboard';
import OrgRecommendations from './pages/OrgRecommendations';
import OrgCompare from './pages/OrgCompare';
import OrgPremiumEdit from './pages/OrgPremiumEdit';
import Resources from './pages/Resources';
import Waitlist from './pages/Waitlist';
import WaitlistDomainGuard from '@/components/waitlist/WaitlistDomainGuard';
import AdminOrgCompleteness from './pages/AdminOrgCompleteness';
import AdminCRM from './pages/AdminCRM';
import Pricing from './pages/Pricing';
import AdminContentTemplates from './pages/AdminContentTemplates';
import AdminStandards from './pages/AdminStandards';
import MarketplaceCompare from './pages/MarketplaceCompare';
import MarketplaceShortlist from './pages/MarketplaceShortlist';
import MarketplaceListingManager from './pages/MarketplaceListingManager';
import TechnologyProductDetail from './pages/TechnologyProductDetail';
import GigDetail from './pages/GigDetail';
import GigCreate from './pages/GigCreate';
import GigManage from './pages/GigManage';
import MyGigOrders from './pages/MyGigOrders';
import EventCreate from './pages/EventCreate';
import ProgramEvents from './pages/ProgramEvents';
import CareersHub from './pages/CareersHub';

import CommunityHub from './pages/CommunityHub';
import DemocracyMarket from './pages/DemocracyMarket';
import DemocracyMarketShell from '@/components/democracymarket/DemocracyMarketShell';
import Roadmap from './pages/Roadmap';
import Diversity from './pages/Diversity';
import VendorScoreDashboard from './pages/VendorScoreDashboard';
import AdminRevenue from './pages/AdminRevenue';
import SecurityPublishGate from './pages/SecurityPublishGate';
import TalentTaskforce from './pages/TalentTaskforce';
import BecomeAdvisor from './pages/BecomeAdvisor';
import AdminTaxonomyReview from './pages/AdminTaxonomyReview';


const { Pages, Layout, mainPage } = pagesConfig;
const mainPageKey = mainPage ?? Object.keys(Pages)[0];
const MainPage = mainPageKey ? Pages[mainPageKey] : <></>;

const LayoutWrapper = ({ children, currentPageName }) => Layout ?
  <Layout currentPageName={currentPageName}>{children}</Layout>
  : <>{children}</>;

const AdminOnly = ({ children }) => {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return user?.role === "admin" ? children : <Navigate to="/" replace />;
};

const AdminOrModeratorOnly = ({ children }) => {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return user?.role === "admin" || user?.role === "moderator" ? children : <Navigate to="/" replace />;
};

const PUBLIC_PAGE_KEYS = new Set([
  "Home", "Jobs", "Directory", "People", "Resources", "ThoughtLeadership",
  "ThoughtLeadershipDetail", "Posts", "PostDetail", "OrgProfile",
  "MemberProfileView", "JobDetail", "Events", "EventDetail", "About", "Diversity",
  "Contact", "OurStory", "Pricing", "WhyListYourOrg", "CookiePolicy", "PrivacyPolicy", "TermsOfService", "RecommendationGuidelines",
  "GetInvolved", "TalentTransition", "HonoraryCouncil"
]);

const PUBLIC_PATHS = new Set([
  '/', '/waitlist', '/apply', '/login', '/register', '/landing',
  '/embed/consultants',
  '/jobs', '/jobdetail', '/post-a-job', '/directory', '/democracydirectory',
  '/democracydirectory/nonprofits', '/democracydirectory/political', '/directorymedia', '/people', '/resources', '/thoughtleadership',
  '/thought-leadership', '/posts', '/events', '/about', '/contact',
  '/our-story', '/pricing', '/why-list-your-org', '/testimonials', '/testimonial', '/cookie-policy', '/privacy', '/terms', '/recommendation-guidelines',
  '/honorary-council',
  '/standard-solicitations', '/employer-services', '/programmpx',
  '/code-of-conduct', '/nda', '/getinvolved', '/shareyourstory', '/submit-story-idea',
  '/forgot-password', '/reset-password', '/forgotpassword', '/resetpassword',
  // Someone who cannot sign in still needs a way to say so.
  '/submitfeedback'
]);

// Employer path: a signed-out employer picks a plan or "Post in GAIN Power", signs up
// or signs in, and finishes at a plan or job-posting checkout. These routes sit
// outside the beta waitlist gate, and each one sends a signed-out visitor to login
// rather than to the member waitlist. Member pages stay behind the beta gate.
const EMPLOYER_PATHS = new Set([
  '/employer-access',
  '/membershipmanagement',
  '/orgmembershipupgrade',
  '/orgdashboard',
  '/orgedit',
  '/orgjobdashboard',
  '/orgjobedit',
  '/orginvoices',
  '/checkoutpage',
  '/checkoutsuccess',
  '/memberprofileedit',
  '/gettingstarted',
]);

const isPublicRoute = (pathname) => {
  const path = pathname.toLowerCase();
  return PUBLIC_PATHS.has(path)
    || path === '/talent-in-transition'
    || path.startsWith('/talent-in-transition/')
    || path.startsWith('/program/')
    || path.startsWith('/org/')
    || path.startsWith('/profile/')
    || path.startsWith('/user/')
    || path.startsWith('/member/')
    || path.startsWith('/job/')
    || path.startsWith('/article/')
    || path.startsWith('/post/')
    || path.startsWith('/event/')
    || /^\/[^/]+\/events\/[^/]+\/[^/]+$/.test(path);
};

// Canonical profile URL is /profile/:slug — legacy /user/:slug and /member/:slug redirect here.
const LegacyProfileRedirect = () => {
  const { slug } = useParams();
  return <Navigate to={`/profile/${slug}`} replace />;
};

// Retired directory URLs forward to their new home, keeping any filters in the query string.
const DirectoryRedirect = ({ to }) => {
  const location = useLocation();
  return <Navigate to={to + (location.search || '')} replace />;
};

// Old plural path /democracydirectories/... forwards to /democracydirectory/...
const PluralDirectoryRedirect = () => {
  const location = useLocation();
  return <Navigate to={location.pathname.replace('/democracydirectories', '/democracydirectory') + (location.search || '')} replace />;
};

// COMING SOON MODE: visitors who are not signed in only see the waitlist page
// (plus login/registration and legal pages). Signed-in members and admins see the full site.
// TEMPORARY WINDOW: while COMING_SOON_LIFT_UNTIL is a future moment, the gate is open to
// everyone and closes itself again the instant that moment passes. Set it to '' to keep
// the gate shut. Set COMING_SOON_MODE to false permanently at launch.
// Current window: open until 12:00 PM Eastern, Friday 2026-11-06.
// The window itself is defined in src/lib/launchWindow.js.
const COMING_SOON_MODE = !isLaunchWindowOpen();
// Legal pages are never gated: visitors, SMS carriers, app reviewers and anyone
// following a posted link must read them without an account, on any domain, in
// every launch mode. Privacy and Terms are the ones that must always resolve.
const LEGAL_PATHS = new Set([
  '/privacy', '/terms', '/cookie-policy', '/code-of-conduct', '/nda',
  '/recommendation-guidelines',
  // Old WordPress addresses that forward to the pages above.
  '/privacy-policy', '/terms-of-service', '/terms-and-conditions',
]);
const COMING_SOON_ALLOWED = new Set([
  '/landing', '/waitlist', '/apply', '/join', '/login', '/register', '/pendingapproval', '/region-gate',
  ...LEGAL_PATHS, '/shareyourstory',
  '/forgot-password', '/reset-password', '/forgotpassword', '/resetpassword',
]);
const isComingSoonAllowed = (pathname) => {
  const p = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  // Every content page now requires a login. Only the sign-in/registration and
  // legal pages stay reachable without an account, plus partner embeds.
  return COMING_SOON_ALLOWED.has(p)
    || LEGAL_PATHS.has(p)
    || p.startsWith('/embed');
};

// Named-account exceptions to the coming-soon gate (approved 2026-12-24).
// These authenticated App User IDs reach member pages while the gate stays on for
// everyone else. They are NOT admins: no admin routes, data or records change.
// To revoke, delete the ID from this set.
const GATE_EXCEPTION_USER_IDS = new Set([
  '6b2d401b28dc0e4a16d043d7', // Isabelle Gardner (regular member, free plan)
  '6b1dcfd5af6c861648006bfb', // team@flahertyforcambridge.com: Amy's regular-member test account (added 2026-12-29)
]);

// campaignprofessionals.org serves the post-election microsite at its root.
// Waitlist visits are handled separately by WaitlistDomainGuard and go to gainpower.org.
const MICROSITE_HOSTS = ['campaignprofessionals.org', 'www.campaignprofessionals.org'];
const MICROSITE_HOME = '/program/2026-post-election-training-series-in-partnership-with-dnc-arena';
const MICROSITE_REGISTER = '/talent-in-transition/register';
// Sign-up entry points on the microsite go to its own registration page. The
// waitlist is never shown there.
const MICROSITE_SIGNUP_PATHS = new Set(['/apply', '/join', '/register', '/registration', '/waitlist']);
const MICROSITE_HANDOFF_PATHS = new Set(['/', '/landing']);
const isMicrositeHost = () =>
  typeof window !== 'undefined' && MICROSITE_HOSTS.includes(window.location.hostname.toLowerCase());

// Every Democracy Market domain serves the microsite from its root.
const DEMOCRACY_MARKET_HOSTS = [
  'democracymarket.org', 'www.democracymarket.org',
  'democracymarket.com', 'www.democracymarket.com',
  'democracymarketplace.org', 'www.democracymarketplace.org',
  'democracymarketplace.com', 'www.democracymarketplace.com',
];
const isDemocracyMarketHost = () =>
  typeof window !== 'undefined' && DEMOCRACY_MARKET_HOSTS.includes(window.location.hostname.toLowerCase());

// The microsite is not a second address for the platform: a platform page asked
// for there (jobs, résumé review, advisors, events…) continues on gainpower.org,
// where that page's own access rules apply.
const PlatformHandoff = ({ to }) => {
  useEffect(() => { window.location.replace('https://gainpower.org' + to); }, [to]);
  return <div className="fixed inset-0 flex items-center justify-center">Loading…</div>;
};

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, isAuthenticated } = useAuth();
  const location = useLocation();

  // A blocked account sees only the blocked screen, on public pages too. Legal pages
  // stay readable for everyone.
  if (isAuthenticated && user?.is_banned && !LEGAL_PATHS.has(location.pathname.toLowerCase().replace(/\/+$/, ''))) {
    return <BannedScreen />;
  }

  // campaignprofessionals.org must never show the GAIN Power home page: its root and
  // every membership page land on the post-election microsite instead. This holds in
  // both launch modes, for signed-in visitors included.
  const micrositePath = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (isMicrositeHost() && MICROSITE_SIGNUP_PATHS.has(micrositePath)) {
    // An employer account is a real GAIN Power account, not a microsite registration,
    // so the employer path keeps the normal sign-up form.
    const employerSignup =
      micrositePath === '/register' && new URLSearchParams(location.search).get('employer') === '1';
    if (!employerSignup) return <Navigate to={MICROSITE_REGISTER} replace />;
  }
  if (isMicrositeHost() && MICROSITE_HANDOFF_PATHS.has(micrositePath)) {
    return <Navigate to={MICROSITE_HOME} replace />;
  }

  // The Democracy Market is its own microsite: its domains open on the market home.
  if (isDemocracyMarketHost() && (micrositePath === '/' || micrositePath === '/landing')) {
    return <Navigate to="/democracymarket" replace />;
  }

  // Public launch is closed. Every visitor goes to the existing waitlist;
  // already authenticated admins retain access for site maintenance.
  // ?preview=public shows the public site as a logged-out visitor would see it.
  if (COMING_SOON_MODE && !isPublicPreview()) {
    const path = location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const signupPath = ['/registration', '/apply', '/join'].includes(path);
    // Creating an account stays open while the rest of the site is gated: the
    // microsite's registration popup sends people here to register, not to the waitlist.
    // Approved members must be able to sign in (and reset a password) during the
    // gated period, so the whole sign-in flow is open too.
    const accountPath = path === '/register'
      || path === '/region-gate'
      || path === '/login'
      || path === '/forgot-password'
      || path === '/reset-password'
      || path === '/mfa';
    // Open without an account: the Talent in Transition section, its program pages,
    // and every event link they point to (the events calendar, a single event, and an
    // org-hosted event). These render immediately and never wait on the session
    // lookup — a visitor must never meet a blank screen or a sign-in wall because an
    // auth check is slow or there is no account.
    // Event links are open on gainpower.org. On the campaignprofessionals.org
    // microsite they keep handing off to gainpower.org, so they never render inside
    // the platform's own header there.
    const isEventPath = path === '/events'
      || path.startsWith('/event/')
      || /^\/[^/]+\/events\/[^/]+\/[^/]+$/.test(path);
    const openPath = path === '/talent-in-transition'
      || path.startsWith('/talent-in-transition/')
      || path.startsWith('/program/')
      // The story pitch form is shared as a plain public link: no account, no waitlist.
      || path === '/submit-story-idea'
      // Testimonials are collected from a shared link, so the form itself is never gated.
      || path === '/testimonial'
      // Employer Services is a public sales page: always open, never behind the gate.
      || path === '/employer-services'
      || path === '/programmpx'
      // Employers arrive from a posted or emailed "Post a Job" link: never gated.
      || path === '/post-a-job'
      // Employers must be able to read pricing and the job board, and to finish the
      // employer path through sign-in to a checkout.
      || path === '/pricing'
      || path === '/jobs'
      // A job posting is public: a signed-out visitor reads it and reaches the
      // employer's application link. Applying in-app stays a member action.
      || path === '/jobdetail'
      || path.startsWith('/job/')
      // Someone who cannot sign in, or is still waiting, can report a problem.
      || path === '/submitfeedback'
      // The People directory is members-only, not public. It passes the visitor gate
      // here so an approved member can reach it, and the member gate in Layout sends
      // a visitor to the waitlist and a pending member to PendingApproval.
      || path === '/people'
      || EMPLOYER_PATHS.has(path)
      // Legal pages always render, on every host, signed in or not.
      || LEGAL_PATHS.has(path)
      || (isEventPath && !isMicrositeHost());
    if (!openPath) {
      if (isLoadingAuth) {
        return (
          <div className="fixed inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
          </div>
        );
      }
      const isAdmin = isAuthenticated && user?.role === 'admin';
      // early_access is set per account by an admin, so a new tester needs no code change.
      const hasGateException = isAuthenticated && !!user?.id && (user.early_access === true || GATE_EXCEPTION_USER_IDS.has(user.id));
      const canBypassGate = isAdmin || hasGateException;
      const landing = isMicrositeHost() ? MICROSITE_HOME : '/waitlist';
      if (isMicrositeHost() && !isAdmin && path !== '/waitlist') {
        return <PlatformHandoff to={location.pathname + (location.search || '')} />;
      }
      if (signupPath || (!accountPath && !canBypassGate && path !== '/waitlist')) return <Navigate to={landing} replace />;
    }
  }

  // Old gainpower.org (WordPress) links: send them to the matching new page.
  const legacyTarget = resolveLegacyPath(location.pathname);
  if (legacyTarget && legacyTarget !== location.pathname) {
    return <Navigate to={legacyTarget + (location.search || '')} replace />;
  }

  // Only show the auth loading gate for non-public routes
  const isPublicPath = isPublicRoute(location.pathname);
  if (!isPublicPath && (isLoadingPublicSettings || isLoadingAuth)) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      {!location.pathname.startsWith('/embed')
        && !location.pathname.startsWith('/talent-in-transition')
        && !location.pathname.startsWith('/program/')
        && !location.pathname.startsWith('/waitlist')
        // Policy documents must read as policy, not as a promo page.
        && !LEGAL_PATHS.has(location.pathname.toLowerCase().replace(/\/+$/, ''))
        && <DisclaimerBanners />}
      <Routes>
      <Route path="/registration" element={<Navigate to="/waitlist" replace />} />
      <Route path="/crm" element={<CRMConsole />} />
        <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/region-gate" element={<RegionGate />} />
      {/* Password reset must be reachable while signed out */}
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/ForgotPassword" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/mfa" element={<Mfa />} />
      <Route path="/ResetPassword" element={<ResetPassword />} />

      {/* Public routes — accessible without authentication */}
      <Route path="/waitlist" element={<Waitlist />} />
      <Route path="/landing" element={<Landing />} />
      <Route path="/Apply" element={<Navigate to="/waitlist" replace />} />
      <Route path="/Join" element={<Navigate to="/waitlist" replace />} />
      <Route path="/talent-in-transition" element={<TalentTransition />} />
      {/* Registration on the microsite itself, so campaignprofessionals.org visitors never leave the site. */}
      <Route path="/talent-in-transition/register" element={<TalentTransitionRegister />} />
      <Route path="/talent-in-transition/sponsor" element={<SponsorTheSeries />} />
      <Route path="/talent-in-transition/donate" element={<DonateToTheSeries />} />
      {/* Public intake for partner organizations, resources, and events. */}
      <Route path="/talent-in-transition/submit" element={<TalentTransitionSubmit />} />
      {/* Jobs, Advice & Coaching Fair (Dec. 16, 2026) for employers, coaches, and advisors. */}
      <Route path="/talent-in-transition/career-fair" element={<TalentTransitionCareerFair />} />
      <Route path="/talent-in-transition/plan" element={<Navigate to="/talent-in-transition" replace />} />
      <Route path="/talent-in-transition/:section" element={<TalentTransition />} />
      <Route path="/TalentTransition" element={<Navigate to="/talent-in-transition" replace />} />
      <Route path="/AdminTalentTransition" element={<AdminOnly><LayoutWrapper currentPageName="AdminTalentTransition"><AdminTalentTransition /></LayoutWrapper></AdminOnly>} />
      <Route path="/embed/consultants" element={<ConsultantDirectoryEmbed />} />
      <Route path="/embed" element={<EmbedPartnerKit />} />
      <Route path="/embed/partner-kit" element={<EmbedPartnerKit />} />
      {/* Share Your Story is open to everyone, signed in or not — people arrive from a
          posted or emailed link. Submissions go through the submitSpotlight function. */}
      <Route path="/shareyourstory" element={<LayoutWrapper currentPageName="SubmitSpotlight"><SubmitSpotlight /></LayoutWrapper>} />
      {/* Story pitches for the GAIN Power newsletters. */}
      <Route path="/submit-story-idea" element={<LayoutWrapper currentPageName="SubmitStoryIdea"><SubmitStoryIdea /></LayoutWrapper>} />

      {/* Public discovery routes — approved/published records only.
          "/" is public: signed-out visitors see the marketing hero page; signed-in members
          see the activity-feed dashboard (the Home component branches on auth status). */}
      <Route path="/" element={<LayoutWrapper currentPageName={mainPageKey}><MainPage /></LayoutWrapper>} />
      <Route path="/SubmitFeedback" element={<LayoutWrapper currentPageName="SubmitFeedback"><SubmitFeedback /></LayoutWrapper>} />
      <Route path="/jobs" element={<LayoutWrapper currentPageName="Jobs"><Pages.Jobs /></LayoutWrapper>} />
      {/* Employers choose between in-app posting and the long-standing Career Center. */}
      <Route path="/post-a-job" element={<LayoutWrapper currentPageName="Post a Job"><PostAJob /></LayoutWrapper>} />
      {/* Employer path: names the chosen plan, then continues to sign-in and checkout. */}
      <Route path="/employer-access" element={<LayoutWrapper currentPageName="EmployerAccess"><EmployerAccess /></LayoutWrapper>} />
      <Route path="/democracydirectory" element={<LayoutWrapper currentPageName="Directory"><Pages.Directory /></LayoutWrapper>} />
      {/* The sector lists are as public as the directory home that links to them. */}
      <Route path="/democracydirectory/nonprofits" element={<LayoutWrapper currentPageName="DirectoryNonprofits"><DirectoryNonprofits /></LayoutWrapper>} />
      <Route path="/democracydirectory/political" element={<LayoutWrapper currentPageName="DirectoryPolitical"><DirectoryPolitical /></LayoutWrapper>} />
      <Route path="/DirectoryMedia" element={<LayoutWrapper currentPageName="DirectoryMedia"><DirectoryMedia /></LayoutWrapper>} />
      <Route path="/directory" element={<Navigate to="/democracydirectory" replace />} />
      <Route path="/directories" element={<Navigate to="/democracydirectory" replace />} />
      {/* The old plural path forwards to /democracydirectory, keeping any filters */}
      <Route path="/democracydirectories" element={<PluralDirectoryRedirect />} />
      <Route path="/democracydirectories/:rest" element={<PluralDirectoryRedirect />} />
      <Route path="/people" element={<LayoutWrapper currentPageName="People"><Pages.People /></LayoutWrapper>} />
      <Route path="/resources" element={<LayoutWrapper currentPageName="Resources"><Resources /></LayoutWrapper>} />
      <Route path="/thought-leadership" element={<LayoutWrapper currentPageName="ThoughtLeadership"><ThoughtLeadership /></LayoutWrapper>} />
      <Route path="/writing" element={<LayoutWrapper currentPageName="Writing"><Writing /></LayoutWrapper>} />
      <Route path="/ThoughtLeadershipDetail" element={<LayoutWrapper currentPageName="ThoughtLeadershipDetail"><ThoughtLeadershipDetail /></LayoutWrapper>} />
      <Route path="/article/:id" element={<LayoutWrapper currentPageName="ThoughtLeadershipDetail"><ThoughtLeadershipDetail /></LayoutWrapper>} />
      <Route path="/posts" element={<LayoutWrapper currentPageName="Posts"><Posts /></LayoutWrapper>} />
      <Route path="/post/:id" element={<LayoutWrapper currentPageName="PostDetail"><PostDetail /></LayoutWrapper>} />
      <Route path="/events" element={<LayoutWrapper currentPageName="Events"><Pages.Events /></LayoutWrapper>} />
      <Route path="/event/:id" element={<LayoutWrapper currentPageName="EventDetail">{Pages.EventDetail ? <Pages.EventDetail /> : null}</LayoutWrapper>} />
      {/* The post-election series lives inside the Talent in Transition experience,
          which brings its own header, section nav, and footer. */}
      <Route path="/program/2026-post-election-training-series-in-partnership-with-dnc-arena" element={<ProgramEvents />} />
      <Route path="/program/:slug" element={<LayoutWrapper currentPageName="ProgramEvents"><ProgramEvents /></LayoutWrapper>} />
      <Route path="/:orgSlug/events/:dateStr/:slug" element={<LayoutWrapper currentPageName="EventDetail">{Pages.EventDetail ? <Pages.EventDetail /> : null}</LayoutWrapper>} />
      <Route path="/org/:slug" element={<LayoutWrapper currentPageName="OrgProfile"><Pages.OrgProfile /></LayoutWrapper>} />
      <Route path="/profile/:slug" element={<LayoutWrapper currentPageName="MemberProfileView">{Pages.MemberProfileView ? <Pages.MemberProfileView /> : null}</LayoutWrapper>} />
      <Route path="/user/:slug" element={<LegacyProfileRedirect />} />
      <Route path="/member/:slug" element={<LegacyProfileRedirect />} />
      <Route path="/job/:slug" element={<LayoutWrapper currentPageName="JobDetail">{Pages.JobDetail ? <Pages.JobDetail /> : null}</LayoutWrapper>} />
      {/* Legacy ?id= detail links used across the app (createPageUrl("JobDetail") etc.) */}
      <Route path="/JobDetail" element={<LayoutWrapper currentPageName="JobDetail">{Pages.JobDetail ? <Pages.JobDetail /> : null}</LayoutWrapper>} />
      <Route path="/EventDetail" element={<LayoutWrapper currentPageName="EventDetail">{Pages.EventDetail ? <Pages.EventDetail /> : null}</LayoutWrapper>} />
      <Route path="/PostDetail" element={<LayoutWrapper currentPageName="PostDetail"><PostDetail /></LayoutWrapper>} />
      <Route path="/OrgProfile" element={<LayoutWrapper currentPageName="OrgProfile"><Pages.OrgProfile /></LayoutWrapper>} />
      <Route path="/ThoughtLeadership" element={<Navigate to="/thought-leadership" replace />} />
      <Route path="/Home" element={<Navigate to="/" replace />} />
      <Route path="/ConsultantsHub" element={<Navigate to="/democracydirectory/marketplace" replace />} />
      <Route path="/ProgramIdea" element={<Navigate to="/" replace />} />
      <Route path="/about" element={<LayoutWrapper currentPageName="About"><Pages.About /></LayoutWrapper>} />
      {/* Part of the About section: readable without an account, like About itself. */}
      <Route path="/honorary-council" element={<LayoutWrapper currentPageName="HonoraryCouncil">{Pages.HonoraryCouncil ? <Pages.HonoraryCouncil /> : null}</LayoutWrapper>} />
      <Route path="/HonoraryCouncil" element={<Navigate to="/honorary-council" replace />} />
      <Route path="/diversity" element={<LayoutWrapper currentPageName="Diversity"><Diversity /></LayoutWrapper>} />
      <Route path="/contact" element={<LayoutWrapper currentPageName="Contact"><Pages.Contact /></LayoutWrapper>} />
      <Route path="/our-story" element={<LayoutWrapper currentPageName="OurStory"><OurStory /></LayoutWrapper>} />
      <Route path="/pricing" element={<LayoutWrapper currentPageName="Pricing"><Pricing /></LayoutWrapper>} />
      <Route path="/why-list-your-org" element={<LayoutWrapper currentPageName="WhyListYourOrg"><WhyListYourOrg /></LayoutWrapper>} />
      <Route path="/standard-solicitations" element={<LayoutWrapper currentPageName="StandardSolicitations"><StandardSolicitations /></LayoutWrapper>} />
      <Route path="/standard-rfp" element={<LayoutWrapper currentPageName="StandardRFP"><StandardRFP /></LayoutWrapper>} />
      <Route path="/RFPPortal" element={<LayoutWrapper currentPageName="RFPPortal"><RFPPortal /></LayoutWrapper>} />
      <Route path="/WhyListYourOrg" element={<Navigate to="/why-list-your-org" replace />} />
      <Route path="/getinvolved" element={<LayoutWrapper currentPageName="GetInvolved"><Pages.GetInvolved /></LayoutWrapper>} />
      <Route path="/GetInvolved" element={<Navigate to="/getinvolved" replace />} />
      <Route path="/testimonials" element={<LayoutWrapper currentPageName="TestimonialsShowcase"><TestimonialsShowcase /></LayoutWrapper>} />
      <Route path="/testimonial" element={<SubmitTestimonial />} />
      {/* Policy documents render as standalone documents: no marketing header, ads or
          promo chrome, so readers and reviewers get the policy itself. */}
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/terms-and-conditions" element={<TermsOfService />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/recommendation-guidelines" element={<LayoutWrapper currentPageName="RecommendationGuidelines"><RecommendationGuidelines /></LayoutWrapper>} />
      <Route path="/code-of-conduct" element={<LayoutWrapper currentPageName="CodeOfConduct"><CodeOfConduct /></LayoutWrapper>} />

      <Route path="/nda" element={<LayoutWrapper currentPageName="NDA"><NDA /></LayoutWrapper>} />
      <Route path="/cookie-policy" element={<LayoutWrapper currentPageName="CookiePolicy"><CookiePolicy /></LayoutWrapper>} />

      {/* Protected workflows — authentication required */}
      <Route element={<ProtectedRoute unauthenticatedElement={<LaunchWindowOutlet />} />}>
        {Object.entries(Pages).filter(([path]) => !PUBLIC_PAGE_KEYS.has(path) && !path.startsWith("Admin")).map(([path, Page]) => (
          <Route
            key={path}
            path={`/${path}`}
            element={
              <LayoutWrapper currentPageName={path}>
                <Page />
              </LayoutWrapper>
            }
          />
        ))}

        {/* The marketplace hub duplicated the business & consultants directory. */}
        <Route path="/marketplace" element={<Navigate to="/democracydirectory/marketplace" replace />} />
        <Route path="/marketplace/category/:slug" element={<Navigate to="/democracydirectory/marketplace" replace />} />
        <Route path="/marketplace/compare" element={<DemocracyMarketShell><MarketplaceCompare /></DemocracyMarketShell>} />
        <Route path="/marketplace/shortlist" element={<DemocracyMarketShell><MarketplaceShortlist /></DemocracyMarketShell>} />
        <Route path="/marketplace/manage" element={<DemocracyMarketShell><MarketplaceListingManager /></DemocracyMarketShell>} />
        <Route path="/TechnologyProductDetail" element={<DemocracyMarketShell><TechnologyProductDetail /></DemocracyMarketShell>} />
        {/* Retired: the marketplace merged into the business & consultants directory. */}
        <Route path="/ServicesHub" element={<Navigate to="/democracydirectory/marketplace" replace />} />
        <Route path="/MarketplaceCompare" element={<Navigate to="/marketplace/compare" replace />} />
        <Route path="/ConsultantCompare" element={<Navigate to="/marketplace/compare" replace />} />
        <Route path="/CareersHub" element={<LayoutWrapper currentPageName="CareersHub"><CareersHub /></LayoutWrapper>} />
        
        <Route path="/OrgsHub" element={<Navigate to="/directory" replace />} />
        <Route path="/CommunityHub" element={<LayoutWrapper currentPageName="CommunityHub"><CommunityHub /></LayoutWrapper>} />
        <Route path="/Roadmap" element={<LayoutWrapper currentPageName="Roadmap"><Roadmap /></LayoutWrapper>} />
        <Route path="/roadmap" element={<LayoutWrapper currentPageName="Roadmap"><Roadmap /></LayoutWrapper>} />

        <Route path="/democracydirectory/marketplace" element={<DemocracyMarketShell><DirectoryBusinesses /></DemocracyMarketShell>} />
        <Route path="/democracymarket" element={<DemocracyMarketShell><DemocracyMarket /></DemocracyMarketShell>} />
        {/* Government sector hidden for now — direct visits land on the directory hub.
            To bring it back: render DirectoryGovernment here again and restore its tile. */}
        <Route path="/democracydirectory/government" element={<Navigate to="/democracydirectory" replace />} />
        {/* Retired sector URLs forward to their new home under /democracydirectory */}
        <Route path="/DirectoryNonprofits" element={<DirectoryRedirect to="/democracydirectory/nonprofits" />} />
        <Route path="/DirectoryBusinesses" element={<DirectoryRedirect to="/democracydirectory/marketplace" />} />
        <Route path="/DirectoryPolitical" element={<DirectoryRedirect to="/democracydirectory/political" />} />
        <Route path="/DirectoryGovernment" element={<DirectoryRedirect to="/democracydirectory" />} />

        <Route path="/Help" element={<LayoutWrapper currentPageName="Help"><Help /></LayoutWrapper>} />
        <Route path="/help" element={<LayoutWrapper currentPageName="Help"><Help /></LayoutWrapper>} />
        <Route path="/Help/:topicId" element={<LayoutWrapper currentPageName="Help"><HelpTopic /></LayoutWrapper>} />
        <Route path="/help/:topicId" element={<LayoutWrapper currentPageName="Help"><HelpTopic /></LayoutWrapper>} />
        <Route path="/DemocracyActivistsNews" element={<LayoutWrapper currentPageName="DemocracyActivistsNews"><AdminOnly><DemocracyActivistsNews /></AdminOnly></LayoutWrapper>} />
        <Route path="/EcosystemMap" element={<LayoutWrapper currentPageName="EcosystemMap"><EcosystemMap /></LayoutWrapper>} />
        <Route path="/FindYourLane" element={<LayoutWrapper currentPageName="FindYourLane"><FindYourLane /></LayoutWrapper>} />
        <Route path="/CareerExplorer" element={<LayoutWrapper currentPageName="CareerExplorer"><CareerExplorer /></LayoutWrapper>} />
        <Route path="/careers-explorer" element={<LayoutWrapper currentPageName="CareerExplorer"><CareerExplorer /></LayoutWrapper>} />
        <Route path="/find-your-lane" element={<LayoutWrapper currentPageName="FindYourLane"><FindYourLane /></LayoutWrapper>} />
        <Route path="/directory/nonprofits" element={<DirectoryRedirect to="/democracydirectory/nonprofits" />} />

        <Route path="/democracy-activists-news" element={<LayoutWrapper currentPageName="DemocracyActivistsNews"><AdminOnly><DemocracyActivistsNews /></AdminOnly></LayoutWrapper>} />
        <Route path="/ecosystem-map" element={<LayoutWrapper currentPageName="EcosystemMap"><EcosystemMap /></LayoutWrapper>} />
        <Route path="/networking-guide" element={<LayoutWrapper currentPageName="People">{Pages.People ? <Pages.People /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/Programs/RootsCamp" element={<LayoutWrapper currentPageName="ProgramRootsCamp">{Pages.ProgramRootsCamp ? <Pages.ProgramRootsCamp /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/rootscamp" element={<LayoutWrapper currentPageName="ProgramRootsCamp">{Pages.ProgramRootsCamp ? <Pages.ProgramRootsCamp /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/ProgramCareerFairs" element={<LayoutWrapper currentPageName="ProgramCareerFairs">{Pages.ProgramCareerFairs ? <Pages.ProgramCareerFairs /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/career-fairs" element={<LayoutWrapper currentPageName="ProgramCareerFairs">{Pages.ProgramCareerFairs ? <Pages.ProgramCareerFairs /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/ProgramMPX" element={<LayoutWrapper currentPageName="ProgramMPX">{Pages.ProgramMPX ? <Pages.ProgramMPX /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/employer-services" element={<LayoutWrapper currentPageName="ProgramMPX">{Pages.ProgramMPX ? <Pages.ProgramMPX /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/RateSheet" element={<LayoutWrapper currentPageName="RateSheet"><RateSheet /></LayoutWrapper>} />
        <Route path="/rate-sheet" element={<LayoutWrapper currentPageName="RateSheet"><RateSheet /></LayoutWrapper>} />
        <Route path="/AdvertiseWithGAIN" element={<LayoutWrapper currentPageName="AdvertiseWithGAIN"><AdvertiseWithGAIN /></LayoutWrapper>} />
        <Route path="/VideoHub" element={
          <LayoutWrapper currentPageName="VideoHub">
            <VideoHub />
          </LayoutWrapper>
        } />
        <Route path="/LearningDashboard" element={
          <LayoutWrapper currentPageName="LearningDashboard">
            <LearningDashboard />
          </LayoutWrapper>
        } />
        <Route path="/:orgSlug/:dateStr/:slug" element={
          <LayoutWrapper currentPageName="JobDetail">
            {Pages.JobDetail ? <Pages.JobDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/DirectoryConsultants" element={<Navigate to="/democracydirectory/marketplace" replace />} />
        <Route path="/DirectoryCampaigns" element={
          <LayoutWrapper currentPageName="DirectoryCampaigns">
            <DirectoryCampaigns />
          </LayoutWrapper>
        } />
        <Route path="/VendorDashboard" element={
          <LayoutWrapper currentPageName="VendorDashboard">
            <VendorDashboard />
          </LayoutWrapper>
        } />
        <Route path="/Messages" element={
          <LayoutWrapper currentPageName="Messages">
            <Messages />
          </LayoutWrapper>
        } />
        <Route path="/MembershipManagement" element={
          <LayoutWrapper currentPageName="MembershipManagement">
            <MembershipManagement />
          </LayoutWrapper>
        } />
        <Route path="/MyConnections" element={
          <LayoutWrapper currentPageName="MyConnections">
            <MyConnections />
          </LayoutWrapper>
        } />
        <Route path="/SubmitResource" element={
          <LayoutWrapper currentPageName="SubmitResource">
            <SubmitResource />
          </LayoutWrapper>
        } />
        <Route path="/RequestTraining" element={
          <LayoutWrapper currentPageName="RequestTraining">
            <RequestTraining />
          </LayoutWrapper>
        } />
        <Route path="/SubmitSpotlight" element={
          <LayoutWrapper currentPageName="SubmitSpotlight">
            <SubmitSpotlight />
          </LayoutWrapper>
        } />
        <Route path="/SubmitArticle" element={
          <LayoutWrapper currentPageName="SubmitArticle">
            <SubmitArticle />
          </LayoutWrapper>
        } />
        <Route path="/AdminPolls" element={
          <LayoutWrapper currentPageName="AdminPolls">
            <AdminOnly><AdminPolls /></AdminOnly>
          </LayoutWrapper>
        } />

        <Route path="/MyTickets" element={<Navigate to="/events" replace />} />
        <Route path="/AdminToday" element={
          <LayoutWrapper currentPageName="AdminToday">
            <AdminOnly><AdminToday /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminFeedback" element={
          <LayoutWrapper currentPageName="AdminFeedback">
            <AdminOnly><AdminFeedback /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminModeration" element={
          <LayoutWrapper currentPageName="AdminModeration">
            <AdminOrModeratorOnly><AdminModeration /></AdminOrModeratorOnly>
          </LayoutWrapper>
        } />
        <Route path="/ActivityFeed" element={
          <LayoutWrapper currentPageName="ActivityFeed">
            <ActivityFeed />
          </LayoutWrapper>
        } />
        <Route path="/SkillMarketplace" element={
          <LayoutWrapper currentPageName="SkillMarketplace">
            <SkillMarketplace />
          </LayoutWrapper>
        } />
        <Route path="/Recommendations" element={
          <LayoutWrapper currentPageName="Recommendations">
            <Recommendations />
          </LayoutWrapper>
        } />

        <Route path="/GettingStarted" element={
          <LayoutWrapper currentPageName="GettingStarted">
            <GettingStarted />
          </LayoutWrapper>
        } />
        <Route path="/getting-started" element={
          <LayoutWrapper currentPageName="GettingStarted">
            <GettingStarted />
          </LayoutWrapper>
        } />
        <Route path="/PendingApproval" element={<PendingApproval />} />
        <Route path="/Admincontrol" element={<Navigate to="/AdminAccessCodes" replace />} />
        <Route path="/AdminAccessCodes" element={
          <LayoutWrapper currentPageName="AdminAccessCodes">
            <AdminOnly><AdminAccessCodes /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminMembers" element={
          <LayoutWrapper currentPageName="AdminMembers">
            <AdminOnly><AdminMembers /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/orgCRM" element={
          <AdminOnly><Navigate to="/AdminOrgs?view=taxonomy" replace /></AdminOnly>
        } />
        <Route path="/AdminOrgs" element={
          <LayoutWrapper currentPageName="AdminOrgs">
            <AdminOnly><AdminOrgs /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminTaxonomyReview" element={
          <LayoutWrapper currentPageName="AdminTaxonomyReview">
            <AdminOnly><AdminTaxonomyReview /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminOrgEnricher" element={
          <LayoutWrapper currentPageName="AdminOrgEnricher">
            <AdminOnly><AdminOrgEnricher /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/Referral" element={
          <LayoutWrapper currentPageName="Referral">
            <Referral />
          </LayoutWrapper>
        } />
        <Route path="/ReferralLeaderboard" element={
          <LayoutWrapper currentPageName="ReferralLeaderboard">
            <ReferralLeaderboard />
          </LayoutWrapper>
        } />
        <Route path="/AdminJobProducts" element={
          <LayoutWrapper currentPageName="AdminJobProducts">
            <AdminOnly><AdminJobProducts /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/CheckoutPage" element={<CheckoutPage />} />
        <Route path="/CheckoutSuccess" element={<CheckoutSuccess />} />
        <Route path="/OrgJobDashboard" element={<OrgJobDashboard />} />
        <Route path="/OrgMembershipUpgrade" element={
          <LayoutWrapper currentPageName="OrgMembershipUpgrade">
            <OrgMembershipUpgrade />
          </LayoutWrapper>
        } />
        <Route path="/JobApplications" element={<JobApplications />} />
        <Route path="/InterviewScheduler" element={<AdminOnly><InterviewScheduler /></AdminOnly>} />
        <Route path="/InterviewFeedback" element={<AdminOnly><InterviewFeedback /></AdminOnly>} />
        <Route path="/AdminGuides" element={
          <LayoutWrapper currentPageName="AdminGuides">
            <AdminOnly><AdminGuides /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/guide/:id" element={
          <LayoutWrapper currentPageName="GuideDetail">
            {Pages.GuideDetail ? <Pages.GuideDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/AdminPosts" element={
          <LayoutWrapper currentPageName="AdminPosts">
            <AdminOnly><AdminPosts /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminJobs" element={
          <LayoutWrapper currentPageName="AdminJobs">
            <AdminOnly><AdminJobs /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminJobDistribution" element={
          <LayoutWrapper currentPageName="AdminJobDistribution">
            <AdminOnly><AdminJobDistribution /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminJobOrgMatching" element={
          <LayoutWrapper currentPageName="AdminJobOrgMatching">
            <AdminOnly><AdminJobOrgMatching /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminOrgFeeds" element={
          <LayoutWrapper currentPageName="AdminOrgFeeds">
            <AdminOnly><AdminOrgFeeds /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminFirmImport" element={
          <LayoutWrapper currentPageName="AdminFirmImport">
            <AdminOnly><AdminFirmImport /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminEmailTemplates" element={
          <LayoutWrapper currentPageName="AdminEmailTemplates">
            <AdminOnly><AdminEmailTemplates /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminTransactionalEmails" element={
          <LayoutWrapper currentPageName="AdminTransactionalEmails">
            <AdminOnly><AdminTransactionalEmails /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/DigitalMarketplace" element={
          <LayoutWrapper currentPageName="DigitalMarketplace">
            <DigitalMarketplace />
          </LayoutWrapper>
        } />
        <Route path="/DigitalResourceDetail" element={
          <LayoutWrapper currentPageName="DigitalResourceDetail">
            <DigitalResourceDetail />
          </LayoutWrapper>
        } />
        <Route path="/resource/:id" element={
          <LayoutWrapper currentPageName="DigitalResourceDetail">
            <DigitalResourceDetail />
          </LayoutWrapper>
        } />
        <Route path="/SubmitDigitalResource" element={
          <LayoutWrapper currentPageName="SubmitDigitalResource">
            <SubmitDigitalResource />
          </LayoutWrapper>
        } />
        <Route path="/MyDigitalProducts" element={
          <LayoutWrapper currentPageName="MyDigitalProducts">
            <MyDigitalProducts />
          </LayoutWrapper>
        } />
        <Route path="/AdminDigitalResources" element={
          <LayoutWrapper currentPageName="AdminDigitalResources">
            <AdminOnly><AdminDigitalResources /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminTestimonials" element={
          <LayoutWrapper currentPageName="AdminTestimonials">
            <AdminOnly><AdminTestimonials /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminThoughtLeadership" element={
          <LayoutWrapper currentPageName="AdminThoughtLeadership">
            <AdminOnly><AdminThoughtLeadership /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminDirectoryRequests" element={
          <LayoutWrapper currentPageName="AdminDirectoryRequests">
            <AdminOnly><AdminDirectoryRequests /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/SubmitTestimonial" element={
          <LayoutWrapper currentPageName="SubmitTestimonial">
            <SubmitTestimonial />
          </LayoutWrapper>
        } />

        <Route path="/EventCheckoutSuccess" element={<EventCheckoutSuccess />} />
        <Route path="/OrgEventTickets" element={
          <LayoutWrapper currentPageName="OrgEventTickets">
            <OrgEventTickets />
          </LayoutWrapper>
        } />
        <Route path="/OrgAnalytics" element={
          <LayoutWrapper currentPageName="OrgAnalytics">
            <OrgAnalytics />
          </LayoutWrapper>
        } />
        <Route path="/ProcurementProjects" element={
          <LayoutWrapper currentPageName="ProcurementProjects">
            <AdminOnly><ProcurementProjects /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/ProcurementProjectDetail" element={<Navigate to="/ProcurementProjects" replace />} />
        <Route path="/project/:id" element={
          <LayoutWrapper currentPageName="ProcurementProjectDetail">
            <AdminOnly><ProcurementProjectDetail /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/PersonalizedFeed" element={
          <LayoutWrapper currentPageName="PersonalizedFeed">
            <PersonalizedFeed />
          </LayoutWrapper>
        } />
        <Route path="/CareerAgent" element={
          <LayoutWrapper currentPageName="CareerAgent">
            <CareerAgent />
          </LayoutWrapper>
        } />
        <Route path="/CareerPath" element={
          <LayoutWrapper currentPageName="CareerPath">
            <CareerPath />
          </LayoutWrapper>
        } />
        <Route path="/InterviewSimulator" element={
          <LayoutWrapper currentPageName="InterviewSimulator">
            <AdminOnly><InterviewSimulator /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/SalaryBenchmarking" element={
          <LayoutWrapper currentPageName="SalaryBenchmarking">
            <SalaryBenchmarking />
          </LayoutWrapper>
        } />
        <Route path="/ResumeReview" element={
          <LayoutWrapper currentPageName="ResumeReview">
            <ResumeReview />
          </LayoutWrapper>
        } />

        <Route path="/Analytics" element={
          <LayoutWrapper currentPageName="Analytics">
            <AdminOnly><Analytics /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminAds" element={
          <LayoutWrapper currentPageName="AdminAds">
            <AdminOnly><AdminAds /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminApplications" element={
          <LayoutWrapper currentPageName="AdminApplications">
            <AdminOnly><AdminApplications /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminWaitlist" element={
          <LayoutWrapper currentPageName="AdminWaitlist">
            <AdminOnly><AdminWaitlist /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminSignups" element={
          <LayoutWrapper currentPageName="AdminSignups">
            <AdminOnly><AdminSignups /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminApplicationStatus" element={
          <LayoutWrapper currentPageName="AdminApplicationStatus">
            <AdminOnly><AdminApplicationStatus /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/OrgInvoices" element={
          <LayoutWrapper currentPageName="OrgInvoices">
            <OrgInvoices />
          </LayoutWrapper>
        } />
        <Route path="/SubmitProposal" element={
          <LayoutWrapper currentPageName="SubmitProposal">
            <SubmitProposal />
          </LayoutWrapper>
        } />
        <Route path="/MobileJobDiscover" element={
          <LayoutWrapper currentPageName="MobileJobDiscover">
            <MobileJobDiscover />
          </LayoutWrapper>
        } />
        <Route path="/AddToHomeScreen" element={
          <LayoutWrapper currentPageName="AddToHomeScreen">
            <AddToHomeScreen />
          </LayoutWrapper>
        } />
        <Route path="/LinkedInAgent" element={
          <LayoutWrapper currentPageName="LinkedInAgent">
            <LinkedInAgent />
          </LayoutWrapper>
        } />

        <Route path="/AdminDashboard" element={
          <LayoutWrapper currentPageName="AdminDashboard">
            <AdminOnly><AdminDashboard /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminDirectoryAnalytics" element={
          <LayoutWrapper currentPageName="AdminDirectoryAnalytics">
            <AdminOnly><AdminDirectoryAnalytics /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminTasks" element={
          <LayoutWrapper currentPageName="AdminTasks">
            <AdminOnly><AdminTasks /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminJobOrders" element={
          <LayoutWrapper currentPageName="AdminJobOrders">
            <AdminOnly><AdminJobOrders /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminBadges" element={
          <LayoutWrapper currentPageName="AdminBadges">
            <AdminOnly><AdminBadges /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminAdvisors" element={
          <LayoutWrapper currentPageName="AdminAdvisors">
            <AdminOnly><AdminAdvisors /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminDomainAllowlist" element={
          <LayoutWrapper currentPageName="AdminDomainAllowlist">
            <AdminOnly><AdminDomainAllowlist /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminSpamLog" element={
          <LayoutWrapper currentPageName="AdminSpamLog">
            <AdminOnly><AdminSpamLog /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminOrgStatus" element={
          <LayoutWrapper currentPageName="AdminOrgStatus">
            <AdminOnly><AdminOrgStatus /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminHubSync" element={
          <LayoutWrapper currentPageName="AdminHubSync">
            <AdminOnly><AdminHubSync /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminShareImages" element={
          <LayoutWrapper currentPageName="AdminShareImages">
            <AdminOnly><AdminShareImages /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminMediaLibrary" element={
          <LayoutWrapper currentPageName="AdminMediaLibrary">
            <AdminOnly><AdminMediaLibrary /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminEcosystemGaps" element={
          <LayoutWrapper currentPageName="AdminEcosystemGaps">
            <AdminOnly><AdminEcosystemGaps /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminProfileCompleteness" element={
          <LayoutWrapper currentPageName="AdminProfileCompleteness">
            <AdminOnly><AdminProfileCompleteness /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminHomepage" element={
          <LayoutWrapper currentPageName="AdminHomepage">
            <AdminOnly><AdminHomepage /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminCRM" element={
          <LayoutWrapper currentPageName="AdminCRM">
            <AdminOnly><AdminCRM /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/ProjectDashboard" element={
          <LayoutWrapper currentPageName="ProjectDashboard">
            <ProjectDashboard />
          </LayoutWrapper>
        } />
        <Route path="/ProfileViewers" element={
          <LayoutWrapper currentPageName="ProfileViewers">
            <ProfileViewers />
          </LayoutWrapper>
        } />
        <Route path="/AdminVerifications" element={
          <LayoutWrapper currentPageName="AdminVerifications">
            <AdminOnly><AdminVerifications /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/UserSettings" element={
          <LayoutWrapper currentPageName="UserSettings">
            <UserSettings />
          </LayoutWrapper>
        } />
        <Route path="/MyCredits" element={
          <LayoutWrapper currentPageName="MyCredits">
            <MyCredits />
          </LayoutWrapper>
        } />
        <Route path="/VendorAnswers" element={
          <LayoutWrapper currentPageName="VendorAnswers">
            <VendorAnswers />
          </LayoutWrapper>
        } />
        <Route path="/CandidateProfile" element={
          <LayoutWrapper currentPageName="CandidateProfile">
            <CandidateProfile />
          </LayoutWrapper>
        } />
        <Route path="/OfficeHours" element={
          <LayoutWrapper currentPageName="OfficeHours">
            <OfficeHours />
          </LayoutWrapper>
        } />
        <Route path="/advisor/:id" element={
          <LayoutWrapper currentPageName="AdvisorDetail">
            <AdvisorDetail />
          </LayoutWrapper>
        } />
        <Route path="/AdvisorOnboarding" element={<Navigate to="/MemberProfileEdit" replace />} />
        <Route path="/MySessions" element={
          <LayoutWrapper currentPageName="MySessions">
            <MySessions />
          </LayoutWrapper>
        } />
        <Route path="/AdminOrgCompleteness" element={
          <LayoutWrapper currentPageName="AdminOrgCompleteness">
            <AdminOnly><AdminOrgCompleteness /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/EditProfile" element={<Navigate to="/MemberProfileEdit" replace />} />
        <Route path="/RecruiterDashboard" element={
          <LayoutWrapper currentPageName="RecruiterDashboard">
            <RecruiterDashboard />
          </LayoutWrapper>
        } />
        <Route path="/OrgEdit" element={
          <LayoutWrapper currentPageName="OrgEdit">
            <OrgEdit />
          </LayoutWrapper>
        } />
        <Route path="/orgs/compare" element={
          <LayoutWrapper currentPageName="OrgCompare">
            <OrgCompare />
          </LayoutWrapper>
        } />
        <Route path="/OrgDashboard" element={
          <LayoutWrapper currentPageName="OrgDashboard">
            <OrgDashboard />
          </LayoutWrapper>
        } />
        <Route path="/OrgRecommendations" element={
          <LayoutWrapper currentPageName="OrgRecommendations">
            <OrgRecommendations />
          </LayoutWrapper>
        } />
        <Route path="/OrgPremiumEdit" element={
          <LayoutWrapper currentPageName="OrgPremiumEdit">
            <OrgPremiumEdit />
          </LayoutWrapper>
        } />
        <Route path="/AdminContentTemplates" element={
          <LayoutWrapper currentPageName="AdminContentTemplates">
            <AdminOnly><AdminContentTemplates /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminStandards" element={
          <LayoutWrapper currentPageName="AdminStandards">
            <AdminOnly><AdminStandards /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/VendorScoreDashboard" element={
          <LayoutWrapper currentPageName="VendorScoreDashboard">
            <VendorScoreDashboard />
          </LayoutWrapper>
        } />
        <Route path="/AdminRevenue" element={
          <LayoutWrapper currentPageName="AdminRevenue">
            <AdminOnly><AdminRevenue /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/SecurityPublishGate" element={
          <LayoutWrapper currentPageName="SecurityPublishGate">
            <AdminOnly><SecurityPublishGate /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/talent-taskforce" element={
          <LayoutWrapper currentPageName="TalentTaskforce">
            <TalentTaskforce />
          </LayoutWrapper>
        } />
        <Route path="/BecomeAdvisor" element={
          <LayoutWrapper currentPageName="BecomeAdvisor">
            <BecomeAdvisor />
          </LayoutWrapper>
        } />
        <Route path="/become-an-advisor" element={<Navigate to="/BecomeAdvisor" replace />} />
        {/* Gig browsing folded into the businesses & consultants directory. */}
        <Route path="/GigMarketplace" element={<Navigate to="/democracydirectory/marketplace" replace />} />
        <Route path="/gig/:slug" element={
          <LayoutWrapper currentPageName="GigDetail">
            <AdminOnly><GigDetail /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/GigCreate" element={
          <LayoutWrapper currentPageName="GigCreate">
            <AdminOnly><GigCreate /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/GigManage" element={
          <LayoutWrapper currentPageName="GigManage">
            <AdminOnly><GigManage /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/MyGigOrders" element={
          <LayoutWrapper currentPageName="MyGigOrders">
            <AdminOnly><MyGigOrders /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/EventCreate" element={
          <LayoutWrapper currentPageName="EventCreate">
            <EventCreate />
          </LayoutWrapper>
        } />
        <Route path="*" element={<PageNotFound />} />
      </Route>
    </Routes>
    </>
  );
};


function App() {

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem enableColorScheme disableTransitionOnChange>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <NavigationTracker />
            <SignupSourceTracker />
            <WaitlistDomainGuard>
              <AuthenticatedApp />
            </WaitlistDomainGuard>
          </Router>
          <Toaster />
          <SonnerToaster position="top-right" richColors closeButton />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App