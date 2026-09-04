import { Toaster } from "@/components/ui/toaster"
import { Toaster as SonnerToaster } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import NavigationTracker from '@/lib/NavigationTracker'
import { pagesConfig } from './pages.config'
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { ThemeProvider } from "next-themes";
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ThoughtLeadership from './pages/ThoughtLeadership';
import ThoughtLeadershipDetail from './pages/ThoughtLeadershipDetail';
import VideoHub from './pages/VideoHub';
import PostDetail from './pages/PostDetail';
import LearningDashboard from './pages/LearningDashboard';
import Directory from './pages/Directory';
import DirectoryCampaigns from './pages/DirectoryCampaigns';
import DirectoryNonprofits from './pages/DirectoryNonprofits';
import DirectoryConsultants from './pages/DirectoryConsultants';
import VendorDashboard from './pages/VendorDashboard';
import Messages from './pages/Messages';
import MembershipManagement from './pages/MembershipManagement';
import MyConnections from './pages/MyConnections';
import SubmitResource from './pages/SubmitResource';
import RequestTraining from './pages/RequestTraining';
import SubmitSpotlight from './pages/SubmitSpotlight';
import AdminPolls from './pages/AdminPolls';
import Awards from './pages/Awards';
import AwardNominate from './pages/AwardNominate';
import AwardVote from './pages/AwardVote';
import AwardWinners from './pages/AwardWinners';
import AdminAwards from './pages/AdminAwards';
import Help from './pages/Help';
import MyTickets from './pages/MyTickets';
import AdminFeedback from './pages/AdminFeedback';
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
import JobProducts from './pages/JobProducts';
import AdminJobProducts from './pages/AdminJobProducts';
import CheckoutPage from './pages/CheckoutPage';
import CheckoutSuccess from './pages/CheckoutSuccess';
import OrgJobDashboard from './pages/OrgJobDashboard';
import OrgMembershipUpgrade from './pages/OrgMembershipUpgrade';
import ConsultantCompare from './pages/ConsultantCompare';
import RateSheet from './pages/RateSheet';
import WhyListYourOrg from './pages/WhyListYourOrg';
import JobApplications from './pages/JobApplications';
import Posts from './pages/Posts';
import InterviewScheduler from './pages/InterviewScheduler';
import InterviewFeedback from './pages/InterviewFeedback';
import AdminGuides from './pages/AdminGuides';
import AdminPosts from './pages/AdminPosts';
import AdminJobs from './pages/AdminJobs';
import AdminOrgFeeds from './pages/AdminOrgFeeds';
import AdminEmailTemplates from './pages/AdminEmailTemplates';
import AdminTransactionalEmails from './pages/AdminTransactionalEmails';
import DigitalMarketplace from './pages/DigitalMarketplace';
import DigitalResourceDetail from './pages/DigitalResourceDetail';
import SubmitDigitalResource from './pages/SubmitDigitalResource';
import MyDigitalProducts from './pages/MyDigitalProducts';
import AdminDigitalResources from './pages/AdminDigitalResources';
import AdminTestimonials from './pages/AdminTestimonials';
import SubmitTestimonial from './pages/SubmitTestimonial';
import CookiePolicy from './pages/CookiePolicy';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import RecommendationGuidelines from './pages/RecommendationGuidelines';
import CodeOfConduct from './pages/CodeOfConduct';
import NDA from './pages/NDA';
import WinnersGallery from './pages/WinnersGallery';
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
import OrgInvoices from './pages/OrgInvoices';
import SubmitProposal from './pages/SubmitProposal';
import MobileJobDiscover from './pages/MobileJobDiscover';
import AddToHomeScreen from './pages/AddToHomeScreen';
import DemocracyActivistsNews from './pages/DemocracyActivistsNews';
import GettingStarted from './pages/GettingStarted';

import LinkedInAgent from './pages/LinkedInAgent';
import AdminDashboard from './pages/AdminDashboard';
import AdminAgentControlCenter from './pages/AdminAgentControlCenter';
import AdminJobOrders from './pages/AdminJobOrders';
import ResumeReview from './pages/ResumeReview';
import FunderPlan from './pages/FunderPlan';
import FunderSummary from './pages/FunderSummary';
import AdminBadges from './pages/AdminBadges';
import AdminAdvisors from './pages/AdminAdvisors';
import AdminDomainAllowlist from './pages/AdminDomainAllowlist';
import AdminSpamLog from './pages/AdminSpamLog';
import AdminEcosystemGaps from './pages/AdminEcosystemGaps';
import AdminProfileCompleteness from './pages/AdminProfileCompleteness';
import AdminHomepage from './pages/AdminHomepage';
import UserSettings from './pages/UserSettings';
import MyCredits from './pages/MyCredits';
import CandidateProfile from './pages/CandidateProfile';
import OfficeHours from './pages/OfficeHours';
import AdvisorDetail from './pages/AdvisorDetail';
import AdvisorOnboarding from './pages/AdvisorOnboarding';
import MySessions from './pages/MySessions';
import EcosystemMap from './pages/EcosystemMap';
import Deck from './pages/Deck';
import OurStory from './pages/OurStory';
import RecruiterDashboard from './pages/RecruiterDashboard';
import EditProfile from './pages/EditProfile';
import Resources from './pages/Resources';
import Waitlist from './pages/Waitlist';
import AdminOrgCompleteness from './pages/AdminOrgCompleteness';
import AdminCRM from './pages/AdminCRM';
import Pricing from './pages/Pricing';
import AdminContentTemplates from './pages/AdminContentTemplates';
import GigMarketplace from './pages/GigMarketplace';
import ServicesHub from './pages/ServicesHub';
import GigDetail from './pages/GigDetail';
import GigCreate from './pages/GigCreate';
import GigManage from './pages/GigManage';
import MyGigOrders from './pages/MyGigOrders';
import EventCreate from './pages/EventCreate';
import CareersHub from './pages/CareersHub';
import ConsultantsHub from './pages/ConsultantsHub';
import OrgsHub from './pages/OrgsHub';
import CommunityHub from './pages/CommunityHub';
import Roadmap from './pages/Roadmap';
import Prospectus from './pages/Prospectus';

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
  "MemberProfileView", "JobDetail", "Events", "EventDetail", "About",
  "Contact", "OurStory", "Pricing", "WhyListYourOrg", "CookiePolicy", "PrivacyPolicy", "TermsOfService", "RecommendationGuidelines"
]);

const PUBLIC_PATHS = new Set([
  '/', '/waitlist', '/login', '/register',
  '/jobs', '/directory', '/people', '/resources', '/thoughtleadership',
  '/thought-leadership', '/posts', '/events', '/about', '/contact',
  '/our-story', '/pricing', '/why-list-your-org', '/testimonials', '/cookie-policy', '/privacy', '/terms', '/recommendation-guidelines',
  '/code-of-conduct', '/nda'
]);

const isPublicRoute = (pathname) => {
  const path = pathname.toLowerCase();
  return PUBLIC_PATHS.has(path)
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

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings } = useAuth();
  const location = useLocation();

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
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Public routes — accessible without authentication */}
      <Route path="/Waitlist" element={<Waitlist />} />
      <Route path="/waitlist" element={<Waitlist />} />

      {/* Public discovery routes — approved/published records only.
          Note: "/" is intentionally NOT public — unauthenticated visitors fall through
          to the ProtectedRoute below, which redirects them to /waitlist (the front door). */}
      <Route path="/Jobs" element={<LayoutWrapper currentPageName="Jobs"><Pages.Jobs /></LayoutWrapper>} />
      <Route path="/jobs" element={<LayoutWrapper currentPageName="Jobs"><Pages.Jobs /></LayoutWrapper>} />
      <Route path="/Directory" element={<LayoutWrapper currentPageName="Directory"><Pages.Directory /></LayoutWrapper>} />
      <Route path="/directory" element={<LayoutWrapper currentPageName="Directory"><Pages.Directory /></LayoutWrapper>} />
      <Route path="/People" element={<LayoutWrapper currentPageName="People"><Pages.People /></LayoutWrapper>} />
      <Route path="/people" element={<LayoutWrapper currentPageName="People"><Pages.People /></LayoutWrapper>} />
      <Route path="/Resources" element={<LayoutWrapper currentPageName="Resources"><Resources /></LayoutWrapper>} />
      <Route path="/resources" element={<LayoutWrapper currentPageName="Resources"><Resources /></LayoutWrapper>} />
      <Route path="/ThoughtLeadership" element={<LayoutWrapper currentPageName="ThoughtLeadership"><ThoughtLeadership /></LayoutWrapper>} />
      <Route path="/thought-leadership" element={<LayoutWrapper currentPageName="ThoughtLeadership"><ThoughtLeadership /></LayoutWrapper>} />
      <Route path="/ThoughtLeadershipDetail" element={<LayoutWrapper currentPageName="ThoughtLeadershipDetail"><ThoughtLeadershipDetail /></LayoutWrapper>} />
      <Route path="/article/:id" element={<LayoutWrapper currentPageName="ThoughtLeadershipDetail"><ThoughtLeadershipDetail /></LayoutWrapper>} />
      <Route path="/Posts" element={<LayoutWrapper currentPageName="Posts"><Posts /></LayoutWrapper>} />
      <Route path="/posts" element={<LayoutWrapper currentPageName="Posts"><Posts /></LayoutWrapper>} />
      <Route path="/post/:id" element={<LayoutWrapper currentPageName="PostDetail"><PostDetail /></LayoutWrapper>} />
      <Route path="/Events" element={<LayoutWrapper currentPageName="Events"><Pages.Events /></LayoutWrapper>} />
      <Route path="/events" element={<LayoutWrapper currentPageName="Events"><Pages.Events /></LayoutWrapper>} />
      <Route path="/event/:id" element={<LayoutWrapper currentPageName="EventDetail"><Pages.EventDetail /></LayoutWrapper>} />
      <Route path="/:orgSlug/events/:dateStr/:slug" element={<LayoutWrapper currentPageName="EventDetail"><Pages.EventDetail /></LayoutWrapper>} />
      <Route path="/org/:slug" element={<LayoutWrapper currentPageName="OrgProfile"><Pages.OrgProfile /></LayoutWrapper>} />
      <Route path="/profile/:slug" element={<LayoutWrapper currentPageName="MemberProfileView"><Pages.MemberProfileView /></LayoutWrapper>} />
      <Route path="/user/:slug" element={<LayoutWrapper currentPageName="MemberProfileView"><Pages.MemberProfileView /></LayoutWrapper>} />
      <Route path="/member/:slug" element={<LayoutWrapper currentPageName="MemberProfileView"><Pages.MemberProfileView /></LayoutWrapper>} />
      <Route path="/job/:slug" element={<LayoutWrapper currentPageName="JobDetail"><Pages.JobDetail /></LayoutWrapper>} />
      <Route path="/About" element={<LayoutWrapper currentPageName="About"><Pages.About /></LayoutWrapper>} />
      <Route path="/about" element={<LayoutWrapper currentPageName="About"><Pages.About /></LayoutWrapper>} />
      <Route path="/Contact" element={<LayoutWrapper currentPageName="Contact"><Pages.Contact /></LayoutWrapper>} />
      <Route path="/contact" element={<LayoutWrapper currentPageName="Contact"><Pages.Contact /></LayoutWrapper>} />
      <Route path="/our-story" element={<LayoutWrapper currentPageName="OurStory"><OurStory /></LayoutWrapper>} />
      <Route path="/pricing" element={<LayoutWrapper currentPageName="Pricing"><Pricing /></LayoutWrapper>} />
      <Route path="/why-list-your-org" element={<LayoutWrapper currentPageName="WhyListYourOrg"><WhyListYourOrg /></LayoutWrapper>} />
      <Route path="/testimonials" element={<SubmitTestimonial />} />
      <Route path="/Testimonials" element={<SubmitTestimonial />} />
      <Route path="/privacy" element={<LayoutWrapper currentPageName="PrivacyPolicy"><PrivacyPolicy /></LayoutWrapper>} />
      <Route path="/terms" element={<LayoutWrapper currentPageName="TermsOfService"><TermsOfService /></LayoutWrapper>} />
      <Route path="/recommendation-guidelines" element={<LayoutWrapper currentPageName="RecommendationGuidelines"><RecommendationGuidelines /></LayoutWrapper>} />
      <Route path="/code-of-conduct" element={<LayoutWrapper currentPageName="CodeOfConduct"><CodeOfConduct /></LayoutWrapper>} />
      <Route path="/funder-summary" element={<FunderSummary />} />
      <Route path="/nda" element={<LayoutWrapper currentPageName="NDA"><NDA /></LayoutWrapper>} />
      <Route path="/cookie-policy" element={<LayoutWrapper currentPageName="CookiePolicy"><CookiePolicy /></LayoutWrapper>} />

      {/* Protected workflows — authentication required */}
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/waitlist" replace />} />}>
        <Route path="/" element={
          <LayoutWrapper currentPageName={mainPageKey}>
            <MainPage />
          </LayoutWrapper>
        } />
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

        <Route path="/ServicesHub" element={<LayoutWrapper currentPageName="ServicesHub"><ServicesHub /></LayoutWrapper>} />
        <Route path="/CareersHub" element={<LayoutWrapper currentPageName="CareersHub"><CareersHub /></LayoutWrapper>} />
        <Route path="/ConsultantsHub" element={<LayoutWrapper currentPageName="ConsultantsHub"><ConsultantsHub /></LayoutWrapper>} />
        <Route path="/OrgsHub" element={<LayoutWrapper currentPageName="OrgsHub"><OrgsHub /></LayoutWrapper>} />
        <Route path="/CommunityHub" element={<LayoutWrapper currentPageName="CommunityHub"><CommunityHub /></LayoutWrapper>} />
        <Route path="/Roadmap" element={<LayoutWrapper currentPageName="Roadmap"><Roadmap /></LayoutWrapper>} />
        <Route path="/roadmap" element={<LayoutWrapper currentPageName="Roadmap"><Roadmap /></LayoutWrapper>} />
        <Route path="/Prospectus" element={<Prospectus />} />
        <Route path="/prospectus" element={<Prospectus />} />
        <Route path="/GigMarketplace" element={<Navigate to="/ServicesHub" replace />} />
        <Route path="/DirectoryNonprofits" element={<LayoutWrapper currentPageName="DirectoryNonprofits"><DirectoryNonprofits /></LayoutWrapper>} />
        <Route path="/Awards" element={<LayoutWrapper currentPageName="Awards"><Awards /></LayoutWrapper>} />
        <Route path="/AwardWinners" element={<LayoutWrapper currentPageName="AwardWinners"><AwardWinners /></LayoutWrapper>} />
        <Route path="/Help" element={<LayoutWrapper currentPageName="Help"><Help /></LayoutWrapper>} />
        <Route path="/CookiePolicy" element={<LayoutWrapper currentPageName="CookiePolicy"><CookiePolicy /></LayoutWrapper>} />
        <Route path="/ThoughtLeadership" element={<LayoutWrapper currentPageName="ThoughtLeadership"><ThoughtLeadership /></LayoutWrapper>} />
        <Route path="/DemocracyActivistsNews" element={<LayoutWrapper currentPageName="DemocracyActivistsNews"><DemocracyActivistsNews /></LayoutWrapper>} />
        <Route path="/EcosystemMap" element={<LayoutWrapper currentPageName="EcosystemMap"><EcosystemMap /></LayoutWrapper>} />
        <Route path="/deck" element={<LayoutWrapper currentPageName="Deck"><Deck /></LayoutWrapper>} />
        <Route path="/our-story" element={<LayoutWrapper currentPageName="OurStory"><OurStory /></LayoutWrapper>} />
        <Route path="/directory/consultants" element={<Navigate to="/DirectoryConsultants" replace />} />
        <Route path="/directory/nonprofits" element={<LayoutWrapper currentPageName="DirectoryNonprofits"><DirectoryNonprofits /></LayoutWrapper>} />
        <Route path="/award-winners" element={<LayoutWrapper currentPageName="AwardWinners"><AwardWinners /></LayoutWrapper>} />
        <Route path="/honorary-council" element={<LayoutWrapper currentPageName="HonoraryCouncil">{Pages.HonoraryCouncil ? <Pages.HonoraryCouncil /> : null}</LayoutWrapper>} />
        <Route path="/thought-leadership" element={<LayoutWrapper currentPageName="ThoughtLeadership"><ThoughtLeadership /></LayoutWrapper>} />
        <Route path="/democracy-activists-news" element={<LayoutWrapper currentPageName="DemocracyActivistsNews"><DemocracyActivistsNews /></LayoutWrapper>} />
        <Route path="/cookie-policy" element={<LayoutWrapper currentPageName="CookiePolicy"><CookiePolicy /></LayoutWrapper>} />
        <Route path="/ecosystem-map" element={<LayoutWrapper currentPageName="EcosystemMap"><EcosystemMap /></LayoutWrapper>} />
        <Route path="/Posts" element={<LayoutWrapper currentPageName="Posts"><Posts /></LayoutWrapper>} />
        <Route path="/posts" element={<LayoutWrapper currentPageName="Posts"><Posts /></LayoutWrapper>} />
        <Route path="/People" element={<LayoutWrapper currentPageName="People">{Pages.People ? <Pages.People /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/networking-guide" element={<LayoutWrapper currentPageName="People">{Pages.People ? <Pages.People /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/Programs/RootsCamp" element={<LayoutWrapper currentPageName="ProgramRootsCamp">{Pages.ProgramRootsCamp ? <Pages.ProgramRootsCamp /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/rootscamp" element={<LayoutWrapper currentPageName="ProgramRootsCamp">{Pages.ProgramRootsCamp ? <Pages.ProgramRootsCamp /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/ProgramCareerFairs" element={<LayoutWrapper currentPageName="ProgramCareerFairs">{Pages.ProgramCareerFairs ? <Pages.ProgramCareerFairs /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/career-fairs" element={<LayoutWrapper currentPageName="ProgramCareerFairs">{Pages.ProgramCareerFairs ? <Pages.ProgramCareerFairs /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/ProgramMPX" element={<LayoutWrapper currentPageName="ProgramMPX">{Pages.ProgramMPX ? <Pages.ProgramMPX /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/employer-services" element={<LayoutWrapper currentPageName="ProgramMPX">{Pages.ProgramMPX ? <Pages.ProgramMPX /> : <div>Loading...</div>}</LayoutWrapper>} />
        <Route path="/Pricing" element={<LayoutWrapper currentPageName="Pricing"><Pricing /></LayoutWrapper>} />
        <Route path="/pricing" element={<LayoutWrapper currentPageName="Pricing"><Pricing /></LayoutWrapper>} />
        <Route path="/RateSheet" element={<LayoutWrapper currentPageName="RateSheet"><RateSheet /></LayoutWrapper>} />
        <Route path="/rate-sheet" element={<LayoutWrapper currentPageName="RateSheet"><RateSheet /></LayoutWrapper>} />
        <Route path="/WhyListYourOrg" element={<LayoutWrapper currentPageName="WhyListYourOrg"><WhyListYourOrg /></LayoutWrapper>} />
        <Route path="/why-list-your-org" element={<LayoutWrapper currentPageName="WhyListYourOrg"><WhyListYourOrg /></LayoutWrapper>} />

        <Route path="/ThoughtLeadershipDetail" element={
          <LayoutWrapper currentPageName="ThoughtLeadershipDetail">
            <ThoughtLeadershipDetail />
          </LayoutWrapper>
        } />
        <Route path="/VideoHub" element={
          <LayoutWrapper currentPageName="VideoHub">
            <VideoHub />
          </LayoutWrapper>
        } />
        <Route path="/article/:id" element={
          <LayoutWrapper currentPageName="ThoughtLeadershipDetail">
            <ThoughtLeadershipDetail />
          </LayoutWrapper>
        } />
        <Route path="/LearningDashboard" element={
          <LayoutWrapper currentPageName="LearningDashboard">
            <LearningDashboard />
          </LayoutWrapper>
        } />
        <Route path="/org/:slug" element={
          <LayoutWrapper currentPageName="OrgProfile">
            {Pages.OrgProfile ? <Pages.OrgProfile /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/profile/:slug" element={
          <LayoutWrapper currentPageName="MemberProfileView">
            {Pages.MemberProfileView ? <Pages.MemberProfileView /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/user/:slug" element={
          <LayoutWrapper currentPageName="MemberProfileView">
            {Pages.MemberProfileView ? <Pages.MemberProfileView /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/member/:slug" element={
          <LayoutWrapper currentPageName="MemberProfileView">
            {Pages.MemberProfileView ? <Pages.MemberProfileView /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/job/:slug" element={
          <LayoutWrapper currentPageName="JobDetail">
            {Pages.JobDetail ? <Pages.JobDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/:orgSlug/:dateStr/:slug" element={
          <LayoutWrapper currentPageName="JobDetail">
            {Pages.JobDetail ? <Pages.JobDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/:orgSlug/events/:dateStr/:slug" element={
          <LayoutWrapper currentPageName="EventDetail">
            {Pages.EventDetail ? <Pages.EventDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/event/:id" element={
          <LayoutWrapper currentPageName="EventDetail">
            {Pages.EventDetail ? <Pages.EventDetail /> : <div>Loading...</div>}
          </LayoutWrapper>
        } />
        <Route path="/DirectoryConsultants" element={
          <LayoutWrapper currentPageName="DirectoryConsultants">
            <DirectoryConsultants />
          </LayoutWrapper>
        } />
        <Route path="/DirectoryCampaigns" element={
          <LayoutWrapper currentPageName="DirectoryCampaigns">
            <DirectoryCampaigns />
          </LayoutWrapper>
        } />
        <Route path="/ConsultantCompare" element={
          <LayoutWrapper currentPageName="ConsultantCompare">
            <ConsultantCompare />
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
        <Route path="/shareyourstory" element={
          <LayoutWrapper currentPageName="SubmitSpotlight">
            <SubmitSpotlight />
          </LayoutWrapper>
        } />
        <Route path="/AdminPolls" element={
          <LayoutWrapper currentPageName="AdminPolls">
            <AdminOnly><AdminPolls /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AwardNominate" element={
          <LayoutWrapper currentPageName="AwardNominate">
            <AwardNominate />
          </LayoutWrapper>
        } />
        <Route path="/AwardVote" element={
          <LayoutWrapper currentPageName="AwardVote">
            <AwardVote />
          </LayoutWrapper>
        } />
        <Route path="/AdminAwards" element={
          <LayoutWrapper currentPageName="AdminAwards">
            <AdminOnly><AdminAwards /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/MyTickets" element={
          <LayoutWrapper currentPageName="MyTickets">
            <MyTickets />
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
        <Route path="/Apply" element={<Apply />} />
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
        <Route path="/AdminOrgs" element={
          <LayoutWrapper currentPageName="AdminOrgs">
            <AdminOnly><AdminOrgs /></AdminOnly>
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
        <Route path="/JobProducts" element={
          <LayoutWrapper currentPageName="JobProducts">
            <JobProducts />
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
        <Route path="/InterviewScheduler" element={<InterviewScheduler />} />
        <Route path="/InterviewFeedback" element={<InterviewFeedback />} />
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
        <Route path="/post/:id" element={
          <LayoutWrapper currentPageName="PostDetail">
            {Pages.PostDetail ? <Pages.PostDetail /> : <PostDetail />}
          </LayoutWrapper>
        } />
        <Route path="/AdminJobs" element={
          <LayoutWrapper currentPageName="AdminJobs">
            <AdminOnly><AdminJobs /></AdminOnly>
          </LayoutWrapper>
        } />
        <Route path="/AdminOrgFeeds" element={
          <LayoutWrapper currentPageName="AdminOrgFeeds">
            <AdminOnly><AdminOrgFeeds /></AdminOnly>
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
        <Route path="/Posts" element={
          <LayoutWrapper currentPageName="Posts">
            <Posts />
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
        <Route path="/SubmitTestimonial" element={
          <LayoutWrapper currentPageName="SubmitTestimonial">
            <SubmitTestimonial />
          </LayoutWrapper>
        } />
        <Route path="/WinnersGallery" element={
          <LayoutWrapper currentPageName="WinnersGallery">
            <WinnersGallery />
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
            <ProcurementProjects />
          </LayoutWrapper>
        } />
        <Route path="/ProcurementProjectDetail" element={
          <LayoutWrapper currentPageName="ProcurementProjectDetail">
            <ProcurementProjectDetail />
          </LayoutWrapper>
        } />
        <Route path="/project/:id" element={
          <LayoutWrapper currentPageName="ProcurementProjectDetail">
            <ProcurementProjectDetail />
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
            <InterviewSimulator />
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
        <Route path="/FunderPlan2026" element={
          <LayoutWrapper currentPageName="FunderPlan2026">
            <FunderPlan />
          </LayoutWrapper>
        } />
        <Route path="/Analytics" element={
          <LayoutWrapper currentPageName="Analytics">
            <Analytics />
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
        <Route path="/AdminAgentControlCenter" element={
          <LayoutWrapper currentPageName="AdminAgentControlCenter">
            <AdminOnly><AdminAgentControlCenter /></AdminOnly>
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
        <Route path="/SubmitFeedback" element={
          <LayoutWrapper currentPageName="SubmitFeedback">
            <SubmitFeedback />
          </LayoutWrapper>
        } />
        <Route path="/ProjectDashboard" element={
          <LayoutWrapper currentPageName="ProjectDashboard">
            <ProjectDashboard />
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
        <Route path="/AdvisorOnboarding" element={
          <LayoutWrapper currentPageName="AdvisorOnboarding">
            <AdvisorOnboarding />
          </LayoutWrapper>
        } />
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
        <Route path="/EditProfile" element={
          <LayoutWrapper currentPageName="EditProfile">
            <EditProfile />
          </LayoutWrapper>
        } />
        <Route path="/RecruiterDashboard" element={
          <LayoutWrapper currentPageName="RecruiterDashboard">
            <RecruiterDashboard />
          </LayoutWrapper>
        } />
        <Route path="/Resources" element={
          <LayoutWrapper currentPageName="Resources">
            <Resources />
          </LayoutWrapper>
        } />
        <Route path="/AdminContentTemplates" element={
          <LayoutWrapper currentPageName="AdminContentTemplates">
            <AdminOnly><AdminContentTemplates /></AdminOnly>
          </LayoutWrapper>
        } />
        {/* GigMarketplace now redirects to /ServicesHub from the public routes above */}
        <Route path="/gig/:slug" element={
          <LayoutWrapper currentPageName="GigDetail">
            <GigDetail />
          </LayoutWrapper>
        } />
        <Route path="/GigCreate" element={
          <LayoutWrapper currentPageName="GigCreate">
            <GigCreate />
          </LayoutWrapper>
        } />
        <Route path="/GigManage" element={
          <LayoutWrapper currentPageName="GigManage">
            <GigManage />
          </LayoutWrapper>
        } />
        <Route path="/MyGigOrders" element={
          <LayoutWrapper currentPageName="MyGigOrders">
            <MyGigOrders />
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
  );
};


function App() {

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <NavigationTracker />
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <SonnerToaster position="top-right" richColors closeButton />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App