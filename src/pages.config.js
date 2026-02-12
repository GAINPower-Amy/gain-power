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
import Home from './pages/Home';
import Directory from './pages/Directory';
import OrgProfile from './pages/OrgProfile';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Posts from './pages/Posts';
import PostDetail from './pages/PostDetail';
import Join from './pages/Join';
import About from './pages/About';
import Contact from './pages/Contact';
import TeamPage from './pages/TeamPage';
import ProgramIdea from './pages/ProgramIdea';
import ProgramRootsCamp from './pages/ProgramRootsCamp';
import ProgramCareerFairs from './pages/ProgramCareerFairs';
import UserDashboard from './pages/UserDashboard';
import OrgDashboard from './pages/OrgDashboard';
import OrgEdit from './pages/OrgEdit';
import OrgTeamEdit from './pages/OrgTeamEdit';
import OrgPostEdit from './pages/OrgPostEdit';
import OrgEventEdit from './pages/OrgEventEdit';
import OrgJobEdit from './pages/OrgJobEdit';
import AdminDashboard from './pages/AdminDashboard';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Directory": Directory,
    "OrgProfile": OrgProfile,
    "Jobs": Jobs,
    "JobDetail": JobDetail,
    "Events": Events,
    "EventDetail": EventDetail,
    "Posts": Posts,
    "PostDetail": PostDetail,
    "Join": Join,
    "About": About,
    "Contact": Contact,
    "TeamPage": TeamPage,
    "ProgramIdea": ProgramIdea,
    "ProgramRootsCamp": ProgramRootsCamp,
    "ProgramCareerFairs": ProgramCareerFairs,
    "UserDashboard": UserDashboard,
    "OrgDashboard": OrgDashboard,
    "OrgEdit": OrgEdit,
    "OrgTeamEdit": OrgTeamEdit,
    "OrgPostEdit": OrgPostEdit,
    "OrgEventEdit": OrgEventEdit,
    "OrgJobEdit": OrgJobEdit,
    "AdminDashboard": AdminDashboard,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};