/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import About from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import Contact from './pages/Contact';
import Directory from './pages/Directory';
import EventDetail from './pages/EventDetail';
import Events from './pages/Events';
import Feed from './pages/Feed';
import GuideDetail from './pages/GuideDetail';
import Home from './pages/Home';
import HonoraryCouncil from './pages/HonoraryCouncil';
import JobDetail from './pages/JobDetail';
import Jobs from './pages/Jobs';
import Join from './pages/Join';
import MemberProfileEdit from './pages/MemberProfileEdit';
import MemberProfileView from './pages/MemberProfileView';
import OrgDashboard from './pages/OrgDashboard';
import OrgEdit from './pages/OrgEdit';
import OrgEventEdit from './pages/OrgEventEdit';
import OrgJobEdit from './pages/OrgJobEdit';
import OrgPostEdit from './pages/OrgPostEdit';
import OrgPremiumEdit from './pages/OrgPremiumEdit';
import OrgProfile from './pages/OrgProfile';
import OrgTeamEdit from './pages/OrgTeamEdit';
import People from './pages/People';
import PostDetail from './pages/PostDetail';
import Posts from './pages/Posts';
import ProgramCareerFairs from './pages/ProgramCareerFairs';
import ProgramIdea from './pages/ProgramIdea';
import ProgramMPX from './pages/ProgramMPX';
import ProgramRootsCamp from './pages/ProgramRootsCamp';
import Resources from './pages/Resources';
import TeamPage from './pages/TeamPage';
import UserDashboard from './pages/UserDashboard';
import MemberPerks from './pages/MemberPerks';
import ConsultantCompare from './pages/ConsultantCompare';
import RFPPortal from './pages/RFPPortal';
import RFPCreate from './pages/RFPCreate';
import RFPDetail from './pages/RFPDetail';
import __Layout from './Layout.jsx';


export const PAGES = {
    "About": About,
    "AdminDashboard": AdminDashboard,
    "Contact": Contact,
    "Directory": Directory,
    "EventDetail": EventDetail,
    "Events": Events,
    "Feed": Feed,
    "GuideDetail": GuideDetail,
    "Home": Home,
    "HonoraryCouncil": HonoraryCouncil,
    "JobDetail": JobDetail,
    "Jobs": Jobs,
    "Join": Join,
    "MemberProfileEdit": MemberProfileEdit,
    "MemberProfileView": MemberProfileView,
    "OrgDashboard": OrgDashboard,
    "OrgEdit": OrgEdit,
    "OrgEventEdit": OrgEventEdit,
    "OrgJobEdit": OrgJobEdit,
    "OrgPostEdit": OrgPostEdit,
    "OrgPremiumEdit": OrgPremiumEdit,
    "OrgProfile": OrgProfile,
    "OrgTeamEdit": OrgTeamEdit,
    "People": People,
    "PostDetail": PostDetail,
    "Posts": Posts,
    "ProgramCareerFairs": ProgramCareerFairs,
    "ProgramIdea": ProgramIdea,
    "ProgramMPX": ProgramMPX,
    "ProgramRootsCamp": ProgramRootsCamp,
    "Resources": Resources,
    "TeamPage": TeamPage,
    "UserDashboard": UserDashboard,
    "MemberPerks": MemberPerks,
    "ConsultantCompare": ConsultantCompare,
    "RFPPortal": RFPPortal,
    "RFPCreate": RFPCreate,
    "RFPDetail": RFPDetail,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};