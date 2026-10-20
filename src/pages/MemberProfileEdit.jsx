import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Save, Upload, User, Briefcase, Sparkles, Link as LinkIcon, Calendar, Heart, MessageSquare, Shield, CheckCircle2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import AIWritingHelper from "../components/shared/AIWritingHelper";
import TrainingEditor from "../components/members/TrainingEditor";
import WorkHistoryEditor from "../components/members/WorkHistoryEditor";
import ProfilePreviewHeader from "../components/members/ProfilePreviewHeader";
import ImageUploadField from "@/components/shared/ImageUploadField";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { calculateProfileCompletion } from "../utils/profileCompletion";

// Derive a first-last slug from a full name (e.g. "Lauren Gepford" -> "lauren-gepford").
// Matches the server-side default in updateMyMemberProfile.
const firstLastSlug = (fullName) => {
  if (!fullName) return "";
  const parts = String(fullName).trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const strip = (s) => s.replace(/[^a-z0-9]/g, "");
  if (parts.length === 1) return strip(parts[0]);
  return [strip(parts[0]), strip(parts[parts.length - 1])].filter(Boolean).join("-");
};

const EXPERIENCE_LEVELS = [
  { value: "entry", label: "Entry Level (0–2 years)" },
  { value: "mid", label: "Mid Level (3–6 years)" },
  { value: "senior", label: "Senior (7–12 years)" },
  { value: "director", label: "Director / Manager" },
  { value: "executive", label: "Executive / Leadership" },
];
import { toast } from "sonner";

// Canonical production origin so the public profile URL preview always shows the
// real domain instead of whichever preview/sandbox host the builder is on.
const CANONICAL_ORIGIN = "https://gainpower.org";

const HOW_HEARD_OPTIONS = [
  "A colleague or friend",
  "Social media",
  "A GAIN event",
  "Email newsletter",
  "Google / web search",
  "Other",
];

const POLITICAL_SKILLS = [
  "Voter File / VAN", "Field Organizing", "Digital Advertising", "Fundraising",
  "Data & Analytics", "Communications / Messaging", "Social Media", "Coalition Building",
  "Policy Research", "GOTV", "Phone Banking", "Email Marketing", "Paid Media",
  "Earned Media / PR", "Opposition Research", "Compliance & FEC", "Volunteer Management",
  "Event Production", "Grant Writing", "Graphic Design", "Video Production",
  "Web Development", "Polling / Research", "Constituency Organizing", "Debate Prep", "Canvassing",
];

const EXPERTISE_TAGS = [
  "Field Organizing", "Digital Strategy", "Fundraising", "Communications & Messaging",
  "Data & Analytics", "Policy & Research", "Campaign Management", "Volunteer Coordination",
  "Media Relations", "Coalition Building", "GOTV", "Voter File / VAN",
  "Digital Advertising", "Email Marketing", "Social Media Strategy", "Paid Media",
  "Graphic Design", "Video Production", "Web Development", "Grant Writing",
  "Event Production", "Compliance & FEC", "Polling", "Direct Mail",
  "Phone Banking", "Canvassing", "Opposition Research", "Lobbying",
  "Candidate Training", "Leadership Development", "Community Organizing",
];

const INTEREST_TAGS = [
  "Voting Rights", "Reproductive Freedom", "Climate Action", "Racial Justice",
  "Immigration", "Labor & Workers' Rights", "Housing", "Healthcare",
  "LGBTQ+ Rights", "Democracy Reform", "Campaign Finance", "Criminal Justice Reform",
  "Education", "Economic Justice", "Gun Violence Prevention", "Foreign Policy",
  "Disability Rights", "Environmental Justice", "Food Security", "Transportation",
  "Digital Rights & Privacy", "Veterans' Issues", "Youth Engagement", "Rural Communities",
  "Urban Policy", "Faith & Politics", "Media & Journalism", "Election Protection",
];

const INDUSTRY_OPTIONS = [
  { value: "political_campaigns", label: "Political Campaigns" },
  { value: "advocacy_nonprofit", label: "Advocacy & Nonprofit" },
  { value: "government", label: "Government" },
  { value: "political_tech_data", label: "Political Tech / Data" },
  { value: "communications_media", label: "Communications & Media" },
  { value: "fundraising_development", label: "Fundraising & Development" },
  { value: "organizing_field", label: "Organizing & Field" },
  { value: "policy_research", label: "Policy & Research" },
  { value: "legal_compliance", label: "Legal & Compliance" },
  { value: "creative_design", label: "Creative & Design" },
  { value: "consulting", label: "Consulting" },
  { value: "labor_unions", label: "Labor Unions" },
  { value: "other", label: "Other" },
];

const WEBSITE_TYPES = [
  { value: "personal", label: "Personal Website" },
  { value: "portfolio", label: "Portfolio" },
  { value: "blog", label: "Blog" },
  { value: "company", label: "Company / Organization Website" },
  { value: "donation_fundraising", label: "Donation / Fundraising Website" },
  { value: "link_hub", label: "Link Hub / Link-in-Bio" },
  { value: "campaign", label: "Campaign Website" },
  { value: "newsletter", label: "Newsletter" },
  { value: "other", label: "Other" },
];

const ADVISOR_EXPERTISE_AREAS = [
  "Campaign Management", "Digital Campaigning", "Organizing", "Fundraising",
  "Communications", "Press", "Data & Analytics", "Field", "Political Consulting",
  "Hill Jobs", "State Legislative Jobs", "Advocacy Organizations", "Nonprofit Leadership",
  "Labor Organizing", "Coalition Building", "Operations", "Career Transitions"
];

const ADVISOR_SESSION_THEMES = [
  "First 90 Days in a Role", "Negotiating Salary", "Transitioning to Tech",
  "Managing Up", "Building a Diverse Team", "Burnout & Boundaries",
  "Navigating Campaign Culture", "Starting a Firm"
];

const HERE_TO_OPTIONS = [
  { value: "job_opportunities", label: "Find Job Opportunities" },
  { value: "hiring_talent", label: "Hire Talent" },
  { value: "new_clients", label: "Find New Clients" },
  { value: "networking", label: "Network & Connect" },
  { value: "mentorship", label: "Give or Receive Career Advice" },
  { value: "learning_training", label: "Learn & Grow" },
  { value: "local_organizing", label: "Organize Locally" },
  { value: "issue_collaboration", label: "Collaborate on Issues" },
];

const OPEN_TO_OPTIONS = [
  { value: "employment", label: "Open to employment", hint: "Full-time and part-time roles" },
  { value: "freelance", label: "Open to freelance work", hint: "Short-term and contract projects" },
  { value: "collaboration", label: "Open to collaboration", hint: "Partnerships and coalition work" },
  { value: "speaking", label: "Open to speaking engagements", hint: "Panels, keynotes, and events" },
  { value: "training_workshops", label: "Open to training / workshops", hint: "Add what you train or speak on below" },
  { value: "career_advice", label: "Open to sharing career advice", hint: "Requires a calendar link to go live" },
  { value: "media_commentary", label: "Available for media commentary / interviews", hint: "Press, podcasts, and on-camera interviews" },
];

// Which tab each completion item lives on, so a "missing item" pill can jump
// straight to the field it is talking about.
const FIELD_TAB = {
  full_name: "basics",
  headshot: "basics",
  bio: "basics",
  location: "basics",
  current_title: "basics",
  current_employer: "basics",
  here_to: "basics",
  linkedin_url: "links",
  skills: "skills",
  political_skills: "skills",
  values: "values",
};

export default function MemberProfileEdit() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [existingProfile, setExistingProfile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1); // 1 = screening, 2 = full profile
  const [activeTab, setActiveTab] = useState("basics");

  const [screening, setScreening] = useState({
    screening_how_you_work: "",
    screening_background: "",
    screening_how_heard: "",
    linkedin_url: "",
  });

  const [profile, setProfile] = useState({
    full_name: "",
    pronouns: "",
    headshot: "",
    cover_image: "",
    bio: "",
    video_pitch_url: "",
    democracy_involvement: "",
    location: "",
    current_title: "",
    current_employer: "",
    facebook_url: "",
    twitter_url: "",
    instagram_url: "",
    bluesky_url: "",
    tiktok_url: "",
    youtube_url: "",
    medium_url: "",
    substack_url: "",
    website_url: "",
    website_links: [],
    skills: [],
    political_skills: [],
    expertise_tags: [],
    interest_tags: [],
    experience_level: "",
    industry: "",
    open_to_work: false,
    open_to_hiring: false,
    here_to: [],
    open_to_categories: [],
    open_to_training_description: "",
    calendar_link: "",
    gain_looking_for: "",
    gain_offering: "",
    gained_from_gain_power: "",
    values_pro_democracy: false,
    values_reproductive_freedom: false,
    values_union_friendly: false,
    values_climate_action: false,
    values_racial_justice: false,
    values_gender_equity: false,
    phone_number: "",
    alternate_emails: [],
    sms_opt_in: false,
    show_phone_to_connections: false,
    show_email_to_connections: false,
    resume_url: "",
    slug: "",
    is_advisor: false,
    advisor_type: "free_advice",
    advisor_bio: "",
    advisor_expertise_areas: [],
    advisor_session_themes: [],
    advisor_offers_trainings: false,
    advisor_years_experience: undefined,
    advisor_monthly_session_cap: 4,
  });

  const [skillsInput, setSkillsInput] = useState("");
  const [alternateEmailsInput, setAlternateEmailsInput] = useState("");
  const [customPoliticalSkill, setCustomPoliticalSkill] = useState("");
  const [customExpertiseTag, setCustomExpertiseTag] = useState("");
  const [customInterestTag, setCustomInterestTag] = useState("");
  const [honeypot, setHoneypot] = useState(""); // Bot trap field
  const [slugStatus, setSlugStatus] = useState("idle"); // idle | checking | taken | available
  const slugDebounceRef = useRef(null);
  const [importingLinkedIn, setImportingLinkedIn] = useState(false);
  const [parsingResume, setParsingResume] = useState(false);
  const resumeInputRef = useRef(null);

  const handleLinkedInImport = async () => {
    let url = screening.linkedin_url;
    if (!url) {
      url = window.prompt("Please enter your public LinkedIn Profile URL:");
      if (!url) return;
      setScreening((s) => ({ ...s, linkedin_url: url }));
    }
    
    setImportingLinkedIn(true);
    const toastId = toast.loading("Importing profile from LinkedIn (this uses more AI credits)...");
    
    try {
      const liRes = await base44.functions.invoke("importLinkedInProfile", { linkedin_url: url });
      const data = liRes?.data?.data;
      
      if (data) {
        if (!data.full_name && !data.current_title && !data.bio && !data.current_employer) {
          toast.error("LinkedIn blocked our AI from reading your profile. Please download your profile as a PDF from LinkedIn and use the 'Import from Resume' option instead.", { id: toastId, duration: 8000 });
          setImportingLinkedIn(false);
          return;
        }

        setProfile(p => ({
          ...p,
          full_name: data.full_name || p.full_name,
          current_title: data.current_title || p.current_title,
          current_employer: data.current_employer || p.current_employer,
          location: data.location || p.location,
          bio: data.bio || p.bio,
          experience_level: data.experience_level || p.experience_level,
        }));
        
        if (data.skillsInput) {
          setSkillsInput(prev => prev ? `${prev}, ${data.skillsInput}` : data.skillsInput);
        }
        
        toast.success("Profile imported successfully!", { id: toastId });
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to import from LinkedIn. Ensure the URL is correct and public.", { id: toastId });
    }
    setImportingLinkedIn(false);
  };

  const handleResumeParseUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error("File size must be under 5MB");
      return;
    }
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
       toast.error("Please upload a PDF or Word document");
       return;
    }

    setParsingResume(true);
    const toastId = toast.loading("Uploading and parsing resume (this uses more AI credits)...");
    
    try {
      const uploadRes = await base44.integrations.Core.UploadPrivateFile({ file });
      if (!uploadRes || !uploadRes.file_uri) {
        throw new Error("Failed to upload file");
      }
      
      await base44.functions.invoke("updateMyMemberProfile", { resume_url: uploadRes.file_uri });
      setProfile(p => ({ ...p, resume_url: uploadRes.file_uri }));
      const parseRes = await base44.functions.invoke("parseResume", { file_uri: uploadRes.file_uri });
      const data = parseRes.data?.data;
      if (data) {
        setProfile(p => ({
          ...p,
          full_name: data.full_name || p.full_name,
          phone_number: data.phone_number || p.phone_number,
          location: data.location || p.location,
          current_title: data.current_title || p.current_title,
          current_employer: data.current_employer || p.current_employer,
          bio: data.bio || p.bio,
          experience_level: data.experience_level || p.experience_level,
        }));
        
        if (data.skills && Array.isArray(data.skills)) {
          setSkillsInput(prev => {
            const newSkills = data.skills.join(", ");
            return prev ? `${prev}, ${newSkills}` : newSkills;
          });
        }
        
        toast.success("Profile auto-filled from resume successfully!", { id: toastId });
      } else {
        throw new Error(parseRes.data?.error || "Failed to extract data");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to parse resume.", { id: toastId });
    }
    setParsingResume(false);
  };

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
      setProfile((p) => ({ ...p, full_name: me.full_name || "" }));

      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      const ep = (mine?.data || mine)?.profile;
      if (ep) {
        setExistingProfile(ep);
        setScreening({
          screening_how_you_work: ep.screening_how_you_work || "",
          screening_background: ep.screening_background || "",
          screening_how_heard: ep.screening_how_heard || "",
          linkedin_url: ep.linkedin_url || "",
        });
        setProfile({
          full_name: ep.full_name || me.full_name || "",
          pronouns: ep.pronouns || "",
          headshot: ep.headshot || "",
          cover_image: ep.cover_image || "",
          bio: ep.bio || "",
          video_pitch_url: ep.video_pitch_url || "",
          democracy_involvement: ep.democracy_involvement || "",
          location: ep.location || "",
          current_title: ep.current_title || "",
          current_employer: ep.current_employer || "",
          facebook_url: ep.facebook_url || "",
          twitter_url: ep.twitter_url || "",
          instagram_url: ep.instagram_url || "",
          bluesky_url: ep.bluesky_url || "",
          tiktok_url: ep.tiktok_url || "",
          youtube_url: ep.youtube_url || "",
          medium_url: ep.medium_url || "",
          substack_url: ep.substack_url || "",
          website_url: ep.website_url || "",
          website_links: ep.website_links?.length
            ? ep.website_links
            : (ep.website_url ? [{ type: "personal", url: ep.website_url, label: "" }] : []),
          skills: ep.skills || [],
          political_skills: ep.political_skills || [],
          expertise_tags: ep.expertise_tags || [],
          interest_tags: ep.interest_tags || [],
          experience_level: ep.experience_level || "",
          industry: ep.industry || "",
          open_to_work: ep.open_to_work || false,
          open_to_hiring: ep.open_to_hiring || false,
          here_to: ep.here_to || [],
          open_to_categories: (() => {
            const cats = Array.isArray(ep.open_to_categories) ? [...ep.open_to_categories] : [];
            if ((ep.open_to_work || false) && !cats.includes("employment")) cats.push("employment");
            return cats;
          })(),
          open_to_training_description: ep.open_to_training_description || "",
          calendar_link: ep.calendar_link || "",
          gain_looking_for: ep.gain_looking_for || "",
          gain_offering: ep.gain_offering || "",
          gained_from_gain_power: ep.gained_from_gain_power || "",
          values_pro_democracy: ep.values_pro_democracy || false,
          values_reproductive_freedom: ep.values_reproductive_freedom || false,
          values_union_friendly: ep.values_union_friendly || false,
          values_climate_action: ep.values_climate_action || false,
          values_racial_justice: ep.values_racial_justice || false,
          values_gender_equity: ep.values_gender_equity || false,
          phone_number: ep.phone_number || "",
          alternate_emails: ep.alternate_emails || [],
          sms_opt_in: ep.sms_opt_in || false,
          show_phone_to_connections: ep.show_phone_to_connections || false,
          show_email_to_connections: ep.show_email_to_connections || false,
          resume_url: ep.resume_url || "",
          slug: ep.slug || firstLastSlug(ep.full_name) || "",
          is_advisor: ep.is_advisor || false,
          advisor_type: ep.advisor_type || "free_advice",
          advisor_bio: ep.advisor_bio || "",
          advisor_expertise_areas: ep.advisor_expertise_areas || [],
          advisor_session_themes: ep.advisor_session_themes || [],
          advisor_offers_trainings: ep.advisor_offers_trainings || false,
          // Number field — never hold an empty string here, the entity rejects it on save.
          advisor_years_experience:
            ep.advisor_years_experience == null || ep.advisor_years_experience === ""
              ? undefined
              : Number(ep.advisor_years_experience),
          advisor_monthly_session_cap: ep.advisor_monthly_session_cap ?? 4,
        });
        setSkillsInput((ep.skills || []).join(", "));
        setAlternateEmailsInput((ep.alternate_emails || []).join(", "));
        setStep(2); // go straight to profile edit if already submitted screening
      }
    })();
  }, []);

  // Live availability check for the chosen profile slug.
  useEffect(() => {
    if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);
    const slug = (profile.slug || "").trim().toLowerCase();
    if (!slug) { setSlugStatus("idle"); return; }
    setSlugStatus("checking");
    slugDebounceRef.current = setTimeout(async () => {
      try {
        const res = await base44.entities.MemberProfile.filter({ slug }, { limit: 5 });
        const items = Array.isArray(res) ? res : (res.items || []);
        const taken = items.some(p => p.id !== existingProfile?.id);
        setSlugStatus(taken ? "taken" : "available");
      } catch {
        setSlugStatus("idle");
      }
    }, 450);
    return () => { if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current); };
  }, [profile.slug, existingProfile]);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error("File size must be under 5MB");
      return;
    }
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
       toast.error("Please upload a PDF or Word document");
       return;
    }
    const toastId = toast.loading("Uploading resume securely...");
    try {
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      if (res && res.file_uri) {
         await base44.functions.invoke("updateMyMemberProfile", { resume_url: res.file_uri });
         setProfile(p => ({ ...p, resume_url: res.file_uri }));
         toast.success("Resume uploaded securely!", { id: toastId });
      } else {
         throw new Error("Invalid response");
      }
    } catch (err) {
      toast.error("Failed to upload resume.", { id: toastId });
    }
  };

  const handleScreeningNext = () => {
    if (!screening.screening_how_you_work || !screening.screening_background) {
      toast.error("Please answer the required questions");
      return;
    }
    setStep(2);
  };

  const handleSave = async () => {
    const missingRequired = [
      !profile.full_name && "full name",
      !profile.current_title && "profile title",
      !profile.phone_number && "phone number",
      !profile.democracy_involvement && "democracy involvement",
    ].filter(Boolean);
    if (missingRequired.length > 0) {
      setActiveTab("basics");
      toast.error(`Still needed on the Basics tab: ${missingRequired.join(", ")}.`);
      return;
    }

    // Honeypot check - if filled, it's a bot
    if (honeypot) {
      toast.error("Submission failed. Please try again.");
      return;
    }

    if (profile.slug && slugStatus === "taken") {
      toast.error("That profile username is already taken. Please choose another.");
      return;
    }

    setSaving(true);
    const skills = skillsInput.split(",").map((s) => s.trim()).filter(Boolean);
    const website_links = (profile.website_links || [])
      .filter((link) => link.url?.trim())
      .map((link) => ({
        type: link.type || "other",
        url: /^https?:\/\//i.test(link.url.trim()) ? link.url.trim() : `https://${link.url.trim()}`,
        ...(link.label?.trim() ? { label: link.label.trim() } : {}),
      }));
    const data = {
      ...profile,
      ...screening,
      skills,
      website_links,
      website_url: website_links[0]?.url || profile.website_url || "",
    };

    try {
      await base44.functions.invoke('updateMyMemberProfile', data);
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "";
      if (/taken|already|conflict|409/i.test(msg)) {
        setSlugStatus("taken");
        toast.error("That profile username is already taken. Please choose another.");
      } else {
        toast.error(msg || "Failed to save profile");
      }
      setSaving(false);
      return;
    }
    toast.success(existingProfile ? "Profile updated" : "Profile saved");

    const { score } = calculateProfileCompletion(data);
    if (score === 100) {
      const existingBadges = await base44.entities.Badge.filter({ user_email: user.email, badge_name: "Profile Complete" });
      if (existingBadges.length === 0) {
        await base44.entities.Badge.create({
          user_email: user.email,
          badge_name: "Profile Complete",
          badge_icon: "✅",
          category: "skill_achievement",
          description: "Your profile is fully set up and ready to be found.",
          earned_at: new Date().toISOString()
        });
        await base44.entities.Notification.create({
          user_email: user.email,
          type: "comment",
          title: "You earned a new badge!",
          message: "You earned the 'Profile Complete' badge. Your profile is fully set up and ready to be found.",
          is_read: false
        });
        toast.success("🏆 You earned the 'Profile Complete' badge!");
      }
    }

    setSaving(false);
    navigate(createPageUrl("UserDashboard"));
  };

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 bg-[#f3f2ef] min-h-screen">
      <Link to={createPageUrl("UserDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <h1 className="text-2xl font-bold mb-2">{existingProfile ? "Edit Your Profile" : "Create Your Member Profile"}</h1>
      {!existingProfile && (
        <p className="text-black/50 text-sm mb-8">Your profile will be reviewed by our team before being approved for the community.</p>
      )}

      {/* Step indicators */}
      {!existingProfile && (
        <div className="flex items-center gap-2 mb-8">
          {[1, 2].map((s) => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all ${step >= s ? "bg-black text-white border-black" : "bg-white text-black/30 border-black/20"}`}>{s}</div>
              {s < 2 && <div className={`flex-1 h-0.5 ${step > s ? "bg-black" : "bg-black/10"}`} />}
            </React.Fragment>
          ))}
          <span className="text-xs text-black/40 ml-2">{step === 1 ? "Screening Questions" : "Your Profile"}</span>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="bg-[#bffa30]/10 border border-[#bffa30]/40 rounded-xl p-4 text-sm text-black/70">
            GAIN is a community for people working in Democratic politics and democracy work. Please answer these short questions so we can verify you're a good fit.
          </div>

          <div>
            <Label>How do you work in Democratic politics or democracy work? <span className="text-red-500">*</span></Label>
            <Textarea
              value={screening.screening_how_you_work}
              onChange={(e) => setScreening({ ...screening, screening_how_you_work: e.target.value })}
              placeholder="e.g. I work as a digital strategist for Democratic campaigns..."
              rows={4}
              className="mt-1 rounded-lg"
            />
          </div>

          <div>
            <Label>What is your professional background? <span className="text-red-500">*</span></Label>
            <Textarea
              value={screening.screening_background}
              onChange={(e) => setScreening({ ...screening, screening_background: e.target.value })}
              placeholder="e.g. 8 years in field organizing, currently at..."
              rows={4}
              className="mt-1 rounded-lg"
            />
          </div>

          <div>
            <Label>LinkedIn URL <span className="text-black/30 font-normal">(optional but helpful for verification)</span></Label>
            <Input
              value={screening.linkedin_url}
              onChange={(e) => setScreening({ ...screening, linkedin_url: e.target.value })}
              placeholder="https://linkedin.com/in/yourname"
              className="mt-1 rounded-lg"
            />
          </div>

          <div>
            <Label>How did you hear about GAIN?</Label>
            <Select value={screening.screening_how_heard} onValueChange={(v) => setScreening({ ...screening, screening_how_heard: v })}>
              <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select one" /></SelectTrigger>
              <SelectContent>
                {HOW_HEARD_OPTIONS.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleScreeningNext} className="bg-black text-white hover:bg-black/80 rounded-full px-8">
            Next: Your Profile →
          </Button>
        </div>
      )}

      {step === 2 && (() => {
        const { score, missing } = calculateProfileCompletion({ ...profile, ...screening });
        let progressLabel = "Let's get you set up!";
        if (score === 100) progressLabel = "Your profile is fully complete!";
        else if (score >= 80) progressLabel = "You're almost there!";
        else if (score >= 40) progressLabel = "Great start!";

        const TABS = [
          { id: "basics", label: "Basics", icon: User, fields: ["full_name", "headshot", "bio", "location", "current_title", "current_employer", "here_to"] },
          { id: "work", label: "Work", icon: Briefcase, fields: [] },
          { id: "skills", label: "Skills", icon: Sparkles, fields: ["skills", "political_skills"] },
          { id: "links", label: "Links", icon: LinkIcon, fields: ["linkedin_url"] },
          { id: "availability", label: "Availability", icon: Calendar, fields: [] },
          { id: "values", label: "Values", icon: Heart, fields: ["values"] },
          { id: "advisor", label: "Advisor", icon: MessageSquare, fields: [] },
          { id: "privacy", label: "Privacy", icon: Shield, fields: [] },
        ];
        const tabComplete = (tab) => tab.fields.every((f) => !missing.some((m) => m.field === f));

        return (
        <div className="space-y-6">
          {/* Live preview that mirrors the public profile header, so edits are
              visible exactly where they'll appear. */}
          <ProfilePreviewHeader profile={profile} />

          {/* Progress Bar */}
          <div className="bg-white border border-black/10 rounded-xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-sm">Profile Completion</h3>
              <span className="font-bold text-[#144fd9]">{score}%</span>
            </div>
            <div className="w-full bg-black/5 rounded-full h-2.5 mb-3 overflow-hidden">
              <div className="bg-[#144fd9] h-2.5 rounded-full transition-all duration-500" style={{ width: `${score}%` }}></div>
            </div>
            <p className="text-sm font-medium mb-4">{progressLabel}</p>
            {missing.length > 0 && (
              <div>
                <p className="text-xs text-black/50 uppercase tracking-wider font-semibold mb-1">Missing Items to Complete Your Profile:</p>
                <p className="text-xs text-black/40 mb-2">Click one to jump straight to it. Everything marked <span className="text-red-500 font-bold">*</span> is required before you can submit.</p>
                <div className="flex flex-wrap gap-2">
                  {missing.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveTab(FIELD_TAB[item.field] || "basics")}
                      className="inline-flex items-center text-xs bg-amber-50 text-amber-700 border border-amber-200 hover:border-amber-400 hover:bg-amber-100 px-2.5 py-1 rounded-md transition-colors"
                    >
                      {item.label} <span className="ml-1 opacity-70">(+{item.points}%)</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-[#144fd9]/5 border border-[#144fd9]/20 rounded-xl p-4 flex flex-col items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-[#144fd9]">Import from LinkedIn</h3>
                <p className="text-sm text-black/60 mt-1">
                  LinkedIn blocks direct imports, but you can still auto-fill your profile:
                </p>
                <ol className="text-sm text-black/60 mt-2 list-decimal pl-4 space-y-1">
                  <li>Go to your LinkedIn profile.</li>
                  <li>Click <strong>More</strong>, then select <strong>Save to PDF</strong>.</li>
                  <li>Upload the downloaded PDF using the <strong>Import from Resume</strong> button.</li>
                </ol>
              </div>
            </div>

            <div className="bg-[#bffa30]/10 border border-[#bffa30]/40 rounded-xl p-4 flex flex-col items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold text-green-700">Import from Resume</h3>
                <p className="text-sm text-black/60 mt-1">Upload your PDF or Word resume to automatically extract your skills and experience.</p>
              </div>
              <button
                type="button"
                onClick={() => !parsingResume && resumeInputRef.current?.click()}
                disabled={parsingResume}
                className={`w-full flex items-center justify-center px-4 py-2 border border-green-600 text-green-700 rounded-md text-sm font-medium transition-colors hover:bg-green-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {parsingResume ? "Parsing..." : "Upload & Auto-fill"}
              </button>
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleResumeParseUpload}
                disabled={parsingResume}
              />
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border border-black/10 rounded-xl p-1.5 mb-4 bg-white">
              <TabsList className="flex w-full gap-1 bg-transparent p-0 h-auto flex-wrap">
                {TABS.map((t) => {
                  const complete = tabComplete(t);
                  return (
                    <TabsTrigger key={t.id} value={t.id} className="flex items-center gap-1.5 whitespace-nowrap text-xs sm:text-sm rounded-lg data-[state=active]:bg-black data-[state=active]:text-white px-3 py-2 shrink-0">
                      <t.icon className="w-3.5 h-3.5 shrink-0" />
                      {t.label}
                      {complete
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500 data-[state=active]:text-green-300 shrink-0" />
                        : <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />}
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            {/* BASICS */}
            <TabsContent value="basics" className="space-y-4 mt-0 focus-visible:outline-none">
              <h2 className="font-semibold border-b border-black/10 pb-2">Basic Information</h2>
              <div className="bg-[#144fd9]/5 border border-[#144fd9]/20 rounded-xl p-4 text-sm text-black/70">
                Everything required to submit your profile lives on this tab. Fill in the fields marked <span className="text-red-500 font-bold">*</span> and hit Save — the other tabs are optional and can be filled in later.
              </div>
              <div>
                <Label>Profile URL <span className="text-black/30 font-normal">(optional)</span></Label>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-sm text-black/50 shrink-0 truncate max-w-[45%]">{CANONICAL_ORIGIN}/profile/</span>
                  <Input
                    value={profile.slug}
                    onChange={(e) => setProfile({ ...profile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '') })}
                    placeholder="yourname"
                    className={`rounded-lg flex-1 ${slugStatus === "taken" ? "border-red-400 focus-visible:ring-red-200" : slugStatus === "available" ? "border-green-400 focus-visible:ring-green-200" : ""}`}
                  />
                </div>
                {slugStatus === "checking" && <p className="text-xs text-black/40 mt-1">Checking availability…</p>}
                {slugStatus === "taken" && <p className="text-xs text-red-600 mt-1 font-medium">That username is already taken.</p>}
                {slugStatus === "available" && profile.slug && <p className="text-xs text-green-700 mt-1 font-medium">Available — {CANONICAL_ORIGIN}/profile/{profile.slug}</p>}
                <p className="text-xs text-black/40 mt-1">Letters, numbers, and hyphens only. This becomes your public profile link — your email is never shown in the URL.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Full Name <span className="text-red-500">*</span></Label>
                  <Input value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} className="mt-1 rounded-lg" />
                  <p className="text-xs text-black/40 mt-1">The name you want shown on your profile.</p>
                </div>
                <div>
                  <Label>Pronouns</Label>
                  <Input value={profile.pronouns} onChange={(e) => setProfile({ ...profile, pronouns: e.target.value })} placeholder="e.g. she/her" className="mt-1 rounded-lg" />
                  <p className="text-xs text-black/40 mt-1">Shown next to your name. Leave blank to hide it.</p>
                </div>
              </div>
              <div className="rounded-xl border border-[#144fd9]/20 bg-[#144fd9]/[0.03] p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-sm">Your Profile Title</h3>
                  <p className="text-xs text-black/50 mt-0.5">
                    This is the single line shown directly under your name everywhere on GAIN — like a LinkedIn headline.
                    Keep it short: your role, and where you do it.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Profile Title <span className="text-red-500">*</span></Label>
                    <Input value={profile.current_title} onChange={(e) => setProfile({ ...profile, current_title: e.target.value })} placeholder="e.g. Digital Director" className="mt-1 rounded-lg" />
                    <p className="text-xs text-black/40 mt-1">Required. Your role or job title — not a full sentence.</p>
                  </div>
                  <div>
                    <Label>Organization</Label>
                    <Input value={profile.current_employer} onChange={(e) => setProfile({ ...profile, current_employer: e.target.value })} placeholder="e.g. ACLU" className="mt-1 rounded-lg" />
                    <p className="text-xs text-black/40 mt-1">Where you do that role. Leave blank if you're independent.</p>
                  </div>
                </div>
              </div>
              <div>
                <ImageUploadField
                  label="Headshot"
                  value={profile.headshot}
                  onChange={(url) => setProfile((p) => ({ ...p, headshot: url }))}
                  previewClassName="w-20 h-20 rounded-full object-cover"
                  emptyClassName="w-20 h-20 rounded-full"
                  helper={<>Recommended: 400×400px square. Max 2MB. You can drag &amp; drop or copy/paste an image too.</>}
                />
              </div>
              <div>
                <ImageUploadField
                  label="Cover Photo"
                  value={profile.cover_image}
                  onChange={(url) => setProfile((p) => ({ ...p, cover_image: url }))}
                  previewClassName="w-full h-24 rounded-lg object-cover"
                  emptyClassName="w-full h-24 rounded-lg"
                  helper={<>Recommended: <strong>1500×500px</strong> wide banner (3:1 ratio). Shown at the top of your public profile and dashboard card, and crops to fit, so keep key details away from the far edges. JPG or PNG, max 2MB. You can drag &amp; drop or copy/paste an image too.</>}
                />
              </div>
              <div>
                <Label>Elevator Pitch Video Link <span className="text-black/30 font-normal">(optional)</span></Label>
                <Input value={profile.video_pitch_url} onChange={(e) => setProfile({ ...profile, video_pitch_url: e.target.value })} placeholder="https://youtube.com/watch?v=... or TikTok/Vimeo link" className="mt-1 rounded-lg" />
                <p className="text-xs text-black/40 mt-1">Add a short intro video to stand out to recruiters and connections.</p>
              </div>
              <div>
                <Label>How are you involved in democracy, elections, advocacy, or governing? <span className="text-red-500">*</span></Label>
                <Textarea value={profile.democracy_involvement} onChange={(e) => setProfile({ ...profile, democracy_involvement: e.target.value })} placeholder="e.g. I organize local voter registration drives..." rows={3} className="mt-1 rounded-lg" />
                <p className="text-xs text-black/40 mt-1 mb-4">1–3 sentences on your actual work. This is what reviewers read first, so be specific — name the campaigns, orgs, or issues you work on.</p>
              </div>
              <div>
                <div className="flex items-center justify-between mt-1 mb-1">
                  <Label>Bio</Label>
                  <AIWritingHelper
                    label="Member Bio"
                    context={{ name: profile.full_name, title: profile.current_title, employer: profile.current_employer, location: profile.location, skills: profile.skills?.join(", "), how_you_work: screening.screening_how_you_work, background: screening.screening_background }}
                    promptHint="2-3 sentences in first person. Highlight their role, experience in progressive/democratic politics, and what they bring to the GAIN community."
                    onInsert={(text) => setProfile((p) => ({ ...p, bio: text }))}
                  />
                </div>
                <Textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="A short bio about you..." rows={4} className="rounded-lg" />
                <p className="text-xs text-black/40 mt-1">2–3 sentences, written in first person. What you do, how long you've done it, and what you bring to the community. Plain language beats buzzwords.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Location</Label>
                  <Input value={profile.location} onChange={(e) => setProfile({ ...profile, location: e.target.value })} placeholder="City, State" className="mt-1 rounded-lg" />
                  <p className="text-xs text-black/40 mt-1">Used to surface local jobs, events, and members.</p>
                </div>
                <div>
                  <Label>Phone Number <span className="text-red-500">*</span></Label>
                  <Input value={profile.phone_number} onChange={(e) => setProfile({ ...profile, phone_number: e.target.value })} placeholder="e.g. (555) 123-4567" className="mt-1 rounded-lg" />
                  <p className="text-xs text-black/40 mt-1">Required to verify you're a real person. Never shown publicly — you control who sees it on the Privacy tab.</p>
                </div>
              </div>
              <div>
                <Label>Alternate Emails <span className="text-black/30 font-normal">(comma-separated)</span></Label>
                <Input value={alternateEmailsInput} disabled className="mt-1 rounded-lg bg-slate-50" />
                <p className="text-xs text-black/40 mt-1">
                  Add or verify additional emails in{" "}
                  <Link to="/UserSettings" className="text-[#144fd9] font-medium hover:underline underline-offset-2">
                    Settings → Verified Email Identities
                  </Link>
                  . Emails must be verified before they can be linked to your GAIN identity.
                </p>
              </div>
              <div>
                <Label>What are you here to do? <span className="text-black/30 font-normal">(select all that apply)</span></Label>
                <p className="text-xs text-black/40 mt-1 mb-2">Pick everything that applies. This shapes who we suggest you connect with.</p>
                <div className="flex flex-wrap gap-1.5">
                  {HERE_TO_OPTIONS.map(({ value, label }) => {
                    const active = profile.here_to?.includes(value);
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          const next = active
                            ? (profile.here_to || []).filter((v) => v !== value)
                            : [...(profile.here_to || []), value];
                          setProfile({ ...profile, here_to: next });
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                          active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/20 hover:border-black/40"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </TabsContent>

            {/* WORK */}
            <TabsContent value="work" className="space-y-6 mt-0 focus-visible:outline-none">
              <div className="bg-black/[0.03] border border-black/10 rounded-xl p-3 text-xs text-black/60">
                Your <span className="font-semibold">Profile Title</span> and organization now live on the{" "}
                <button type="button" onClick={() => setActiveTab("basics")} className="text-[#144fd9] font-semibold hover:underline">Basics</button>{" "}
                tab. Below, add every role you hold or have held — then use the ★ button on any current role to set it as your headline.
              </div>

              {user && (
                <WorkHistoryEditor
                  user={user}
                  profile={profile}
                  onHeadlineChange={({ current_title, current_employer }) => setProfile((prev) => ({ ...prev, current_title, current_employer }))}
                />
              )}

              <div>
                <Label>Experience Level</Label>
                <Select value={profile.experience_level} onValueChange={(v) => setProfile({ ...profile, experience_level: v })}>
                  <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select your level" /></SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Industry <span className="text-black/30 font-normal">(for better searchability)</span></Label>
                <Select value={profile.industry || ""} onValueChange={(v) => setProfile({ ...profile, industry: v })}>
                  <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select your industry" /></SelectTrigger>
                  <SelectContent>
                    {INDUSTRY_OPTIONS.map(io => <SelectItem key={io.value} value={io.value}>{io.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Resume / CV (for 1-Click Apply)</Label>
                <div className="mt-1 flex items-center gap-3">
                  <label className="cursor-pointer px-4 py-2 border border-[#144fd9]/30 bg-[#144fd9]/5 rounded-lg text-sm font-medium text-[#144fd9] hover:bg-[#144fd9]/10 transition-colors flex items-center gap-2">
                    <Upload className="w-4 h-4" />
                    {profile.resume_url ? "Replace Resume" : "Upload Resume"}
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
                  </label>
                  {profile.resume_url && (
                    <span className="text-sm font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                      Resume Saved
                    </span>
                  )}
                </div>
                <p className="text-xs text-black/40 mt-2">
                  Securely store your resume to apply for jobs instantly. Only shared with employers when you apply. (PDF/Word, Max 5MB).
                </p>
              </div>

              <div className="space-y-3 border border-black/8 rounded-xl p-4 bg-black/[0.01]">
                <p className="text-xs font-black tracking-widest text-black/40">AVAILABILITY</p>
                <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={profile.open_to_hiring}
                    onCheckedChange={(v) => setProfile({ ...profile, open_to_hiring: v })}
                  />
                  <div>
                    <p className="text-sm font-medium">I'm open to hiring / looking for talent</p>
                    <p className="text-xs text-black/40">Shows a "Hiring" badge — surfaces your profile to job seekers</p>
                  </div>
                </label>
              </div>
            </TabsContent>

            {/* SKILLS */}
            <TabsContent value="skills" className="space-y-6 mt-0 focus-visible:outline-none">
              <div>
                <Label>Political Skills <span className="text-black/30 font-normal">(select all that apply)</span></Label>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[...new Set([...POLITICAL_SKILLS, ...(profile.political_skills || [])])].map(skill => {
                    const active = profile.political_skills?.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => {
                          const updated = active
                            ? profile.political_skills.filter(s => s !== skill)
                            : [...(profile.political_skills || []), skill];
                          setProfile({ ...profile, political_skills: updated });
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                          active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/20 hover:border-black/40"
                        }`}
                      >
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-3">
                  <Input
                    value={customPoliticalSkill}
                    onChange={(e) => setCustomPoliticalSkill(e.target.value)}
                    placeholder="Add a custom skill..."
                    className="rounded-lg text-sm max-w-xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customPoliticalSkill.trim() && !profile.political_skills?.includes(customPoliticalSkill.trim())) {
                          setProfile({ ...profile, political_skills: [...(profile.political_skills || []), customPoliticalSkill.trim()] });
                          setCustomPoliticalSkill("");
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (customPoliticalSkill.trim() && !profile.political_skills?.includes(customPoliticalSkill.trim())) {
                        setProfile({ ...profile, political_skills: [...(profile.political_skills || []), customPoliticalSkill.trim()] });
                        setCustomPoliticalSkill("");
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
              <div>
                <Label>Areas of Expertise <span className="text-black/30 font-normal">(select all that apply)</span></Label>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {EXPERTISE_TAGS.map(tag => {
                    const active = profile.expertise_tags?.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          const updated = active
                            ? profile.expertise_tags.filter(t => t !== tag)
                            : [...(profile.expertise_tags || []), tag];
                          setProfile({ ...profile, expertise_tags: updated });
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                          active ? "bg-[#144fd9] text-white border-[#144fd9]" : "bg-white text-[#144fd9]/70 border-[#144fd9]/30 hover:border-[#144fd9]/60"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-3">
                  <Input
                    value={customExpertiseTag}
                    onChange={(e) => setCustomExpertiseTag(e.target.value)}
                    placeholder="Add a custom expertise..."
                    className="rounded-lg text-sm max-w-xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customExpertiseTag.trim() && !profile.expertise_tags?.includes(customExpertiseTag.trim())) {
                          setProfile({ ...profile, expertise_tags: [...(profile.expertise_tags || []), customExpertiseTag.trim()] });
                          setCustomExpertiseTag("");
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (customExpertiseTag.trim() && !profile.expertise_tags?.includes(customExpertiseTag.trim())) {
                        setProfile({ ...profile, expertise_tags: [...(profile.expertise_tags || []), customExpertiseTag.trim()] });
                        setCustomExpertiseTag("");
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
              <div>
                <Label>Areas of Interest & Advocacy <span className="text-black/30 font-normal">(select all that apply)</span></Label>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {INTEREST_TAGS.map(tag => {
                    const active = profile.interest_tags?.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          const updated = active
                            ? profile.interest_tags.filter(t => t !== tag)
                            : [...(profile.interest_tags || []), tag];
                          setProfile({ ...profile, interest_tags: updated });
                        }}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                          active ? "bg-[#eb00b0] text-white border-[#eb00b0]" : "bg-white text-[#eb00b0]/70 border-[#eb00b0]/30 hover:border-[#eb00b0]/60"
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 mt-3">
                  <Input
                    value={customInterestTag}
                    onChange={(e) => setCustomInterestTag(e.target.value)}
                    placeholder="Add a custom interest..."
                    className="rounded-lg text-sm max-w-xs"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (customInterestTag.trim() && !profile.interest_tags?.includes(customInterestTag.trim())) {
                          setProfile({ ...profile, interest_tags: [...(profile.interest_tags || []), customInterestTag.trim()] });
                          setCustomInterestTag("");
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (customInterestTag.trim() && !profile.interest_tags?.includes(customInterestTag.trim())) {
                        setProfile({ ...profile, interest_tags: [...(profile.interest_tags || []), customInterestTag.trim()] });
                        setCustomInterestTag("");
                      }
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
              <div>
                <Label>Other Skills <span className="text-black/30 font-normal">(comma-separated)</span></Label>
                <Input value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} placeholder="e.g. Public Speaking, Project Management" className="mt-1 rounded-lg" />
              </div>
            </TabsContent>

            {/* LINKS */}
            <TabsContent value="links" className="space-y-4 mt-0 focus-visible:outline-none">
              <h2 className="font-semibold border-b border-black/10 pb-2">Social Links</h2>
              <Input value={screening.linkedin_url} onChange={(e) => setScreening({ ...screening, linkedin_url: e.target.value })} placeholder="LinkedIn URL" className="rounded-lg" />
              <Input value={profile.facebook_url} onChange={(e) => setProfile({ ...profile, facebook_url: e.target.value })} placeholder="Facebook URL" className="rounded-lg" />
              <Input value={profile.twitter_url} onChange={(e) => setProfile({ ...profile, twitter_url: e.target.value })} placeholder="X / Twitter URL" className="rounded-lg" />
              <Input value={profile.instagram_url} onChange={(e) => setProfile({ ...profile, instagram_url: e.target.value })} placeholder="Instagram URL" className="rounded-lg" />
              <Input value={profile.bluesky_url} onChange={(e) => setProfile({ ...profile, bluesky_url: e.target.value })} placeholder="Bluesky URL" className="rounded-lg" />
              <Input value={profile.tiktok_url} onChange={(e) => setProfile({ ...profile, tiktok_url: e.target.value })} placeholder="TikTok URL" className="rounded-lg" />
              <Input value={profile.youtube_url} onChange={(e) => setProfile({ ...profile, youtube_url: e.target.value })} placeholder="YouTube URL" className="rounded-lg" />
              <Input value={profile.medium_url} onChange={(e) => setProfile({ ...profile, medium_url: e.target.value })} placeholder="Medium URL" className="rounded-lg" />
              <Input
                value={profile.substack_url}
                onChange={(e) => setProfile({ ...profile, substack_url: e.target.value })}
                placeholder="https://yourname.substack.com"
                className="rounded-lg"
              />
              <p className="text-xs text-black/45 -mt-1">Your Substack homepage or feed URL. The 3 most recent posts appear on your public profile.</p>

              <div className="pt-3 border-t border-black/10 space-y-3">
                <div>
                  <Label className="text-sm font-semibold">Websites</Label>
                  <p className="text-xs text-black/45 mt-1">Add your personal site, portfolio, campaign, fundraising page, or other public websites. Keep these current so people can find your work.</p>
                </div>
                {(profile.website_links || []).map((link, index) => (
                  <div key={index} className="rounded-xl border border-black/10 p-3 space-y-3 bg-black/[0.01]">
                    <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-3">
                      <Select value={link.type || "personal"} onValueChange={(value) => {
                        const website_links = [...(profile.website_links || [])];
                        website_links[index] = { ...website_links[index], type: value };
                        setProfile({ ...profile, website_links });
                      }}>
                        <SelectTrigger className="rounded-lg"><SelectValue placeholder="Website type" /></SelectTrigger>
                        <SelectContent>
                          {WEBSITE_TYPES.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <Input value={link.url || ""} onChange={(e) => {
                        const website_links = [...(profile.website_links || [])];
                        website_links[index] = { ...website_links[index], url: e.target.value };
                        setProfile({ ...profile, website_links });
                      }} placeholder="https://example.com" className="rounded-lg" />
                    </div>
                    <div className="flex gap-3 items-center">
                      <Input value={link.label || ""} onChange={(e) => {
                        const website_links = [...(profile.website_links || [])];
                        website_links[index] = { ...website_links[index], label: e.target.value };
                        setProfile({ ...profile, website_links });
                      }} placeholder="Optional custom label" className="rounded-lg" />
                      <Button type="button" variant="outline" onClick={() => setProfile({ ...profile, website_links: profile.website_links.filter((_, i) => i !== index) })} className="shrink-0 rounded-lg text-red-600">Remove</Button>
                    </div>
                  </div>
                ))}
                <Button type="button" variant="outline" onClick={() => setProfile({ ...profile, website_links: [...(profile.website_links || []), { type: "personal", url: "", label: "" }] })} className="rounded-lg">+ Add website</Button>
              </div>
            </TabsContent>

            {/* AVAILABILITY */}
            <TabsContent value="availability" className="space-y-3 mt-0 focus-visible:outline-none">
              <h2 className="font-semibold border-b border-black/10 pb-2">Availability</h2>
              <p className="text-xs text-black/50">Select all that apply. These show on your profile so people know how to engage you.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                {OPEN_TO_OPTIONS.map(({ value, label, hint }) => (
                  <label key={value} className="flex items-start gap-2 text-sm cursor-pointer">
                    <Checkbox
                      checked={profile.open_to_categories?.includes(value)}
                      onCheckedChange={(checked) => {
                        const cats = checked
                          ? [...(profile.open_to_categories || []), value]
                          : (profile.open_to_categories || []).filter((v) => v !== value);
                        const patch = { open_to_categories: cats };
                        if (value === "employment") patch.open_to_work = checked;
                        setProfile({ ...profile, ...patch });
                      }}
                    />
                    <span>
                      {label}
                      {hint && <span className="block text-xs text-black/40">{hint}</span>}
                    </span>
                  </label>
                ))}
              </div>

              {profile.open_to_categories?.includes("training_workshops") && (
                <div className="mt-2">
                  <Label className="text-sm font-semibold">What do you train or speak on?</Label>
                  <Textarea
                    value={profile.open_to_training_description}
                    onChange={(e) => setProfile({ ...profile, open_to_training_description: e.target.value })}
                    placeholder="e.g. Field organizing 101, digital ad strategy, fundraising for first-time candidates…"
                    rows={2}
                    maxLength={500}
                    className="mt-1 rounded-lg"
                  />
                </div>
              )}

              <div className="mt-3">
                <Label className="text-sm font-semibold">Personal calendar link</Label>
                <Input
                  value={profile.calendar_link}
                  onChange={(e) => setProfile({ ...profile, calendar_link: e.target.value })}
                  placeholder="https://calendly.com/your-handle"
                  className="mt-1 rounded-lg"
                />
                <p className="text-xs text-black/40 mt-1">
                  Required to make the <span className="font-semibold">advising</span> option live on your profile. Without it, that option stays hidden from other members.
                </p>
              </div>
            </TabsContent>

            {/* VALUES & EXCHANGE */}
            <TabsContent value="values" className="space-y-6 mt-0 focus-visible:outline-none">
              <div className="space-y-3">
                <h2 className="font-semibold border-b border-black/10 pb-2">Values Alignment</h2>
                {[
                  ["values_pro_democracy", "Pro-Democracy"],
                  ["values_reproductive_freedom", "Reproductive Freedom"],
                  ["values_union_friendly", "Union-Friendly"],
                  ["values_climate_action", "Climate Action"],
                  ["values_racial_justice", "Racial Justice"],
                  ["values_gender_equity", "Gender Equity"],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={profile[key]} onCheckedChange={(v) => setProfile({ ...profile, [key]: v })} /> {label}
                  </label>
                ))}
              </div>

              <div className="space-y-4 bg-gradient-to-br from-[#12ccf7]/10 via-[#bffa30]/10 to-[#eb00b0]/10 p-6 rounded-xl border border-[#12ccf7]/20">
                <div>
                  <h2 className="text-lg font-bold text-black mb-1">The GAIN Exchange</h2>
                  <p className="text-sm text-black/60 leading-relaxed">
                    We believe in paying it forward. This community is built on 6 degrees of separation and showing how you're a changemaker building power. Let folks know how you want to be of service, and what you've GAINed here.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-lg shadow-sm border border-white">
                    <Label className="text-sm font-semibold text-black">How do you seek to build and <span className="font-black text-[#144fd9] tracking-tight">GAIN</span> power? <span className="text-black/40 font-normal ml-1">(What are you looking to learn, build, or grow?)</span></Label>
                    <Textarea
                      value={profile.gain_looking_for}
                      onChange={(e) => setProfile({ ...profile, gain_looking_for: e.target.value })}
                      placeholder="e.g. I'm looking to connect with digital strategists to build a coalition in the Midwest..."
                      rows={3}
                      className="mt-2 rounded-lg bg-transparent"
                    />
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm border border-white">
                    <Label className="text-sm font-semibold text-black">How do you want to be of service? <span className="font-black text-[#eb00b0] tracking-tight">PAY IT FORWARD</span> <span className="text-black/40 font-normal ml-1">(What are you offering to teach, lead, or share?)</span></Label>
                    <Textarea
                      value={profile.gain_offering}
                      onChange={(e) => setProfile({ ...profile, gain_offering: e.target.value })}
                      placeholder="e.g. I can advise junior organizers in field operations or help people navigate VAN..."
                      rows={3}
                      className="mt-2 rounded-lg bg-transparent"
                    />
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm border border-white">
                    <Label className="text-sm font-semibold text-black">What have you <span className="font-black text-[#00bf63] tracking-tight">GAINed</span> from GAIN Power? <span className="text-black/40 font-normal ml-1">(Connections, jobs, insights, skills)</span></Label>
                    <Textarea
                      value={profile.gained_from_gain_power}
                      onChange={(e) => setProfile({ ...profile, gained_from_gain_power: e.target.value })}
                      placeholder="e.g. I found my last job here and met an incredible career advisor through an office hours session..."
                      rows={3}
                      className="mt-2 rounded-lg bg-transparent"
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* ADVISOR */}
            <TabsContent value="advisor" className="space-y-5 mt-0 focus-visible:outline-none">
              <div className="space-y-5 border border-[#12ccf7]/30 rounded-xl p-5 bg-[#12ccf7]/5">
                <label className="flex items-start gap-3 cursor-pointer">
                  <Checkbox
                    checked={profile.is_advisor}
                    onCheckedChange={(v) => setProfile({ ...profile, is_advisor: v })}
                  />
                  <div>
                    <p className="text-sm font-bold text-black">I want to be an advisor</p>
                    <p className="text-xs text-black/50">Opt in to be listed in the advisor directory (a filtered view of People). Your name, headshot, title, and location above are used on your advisor card. Submissions are reviewed by GAIN before going live.</p>
                  </div>
                </label>

                {profile.is_advisor && (
                  <>
                    <div>
                      <Label className="text-sm font-semibold">What type of advisor are you?</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                        <label className={`border rounded-lg p-3 cursor-pointer ${profile.advisor_type === "free_advice" ? "border-[#144fd9] bg-[#144fd9]/5" : "border-black/15 hover:border-black/30"}`}>
                          <div className="flex items-center gap-2">
                            <input type="radio" name="advisor_type" checked={profile.advisor_type === "free_advice"} onChange={() => setProfile({ ...profile, advisor_type: "free_advice" })} className="w-4 h-4" />
                            <span className="text-sm font-semibold">Career Advisor (Free)</span>
                          </div>
                          <p className="text-xs text-black/50 ml-6 mt-1">Volunteer time for informational interviews and casual career advice.</p>
                        </label>
                        <label className={`border rounded-lg p-3 cursor-pointer ${profile.advisor_type === "paid_coach" ? "border-amber-500 bg-amber-50" : "border-black/15 hover:border-black/30"}`}>
                          <div className="flex items-center gap-2">
                            <input type="radio" name="advisor_type" checked={profile.advisor_type === "paid_coach"} onChange={() => setProfile({ ...profile, advisor_type: "paid_coach" })} className="w-4 h-4" />
                            <span className="text-sm font-semibold">Professional Coach (Paid)</span>
                          </div>
                          <p className="text-xs text-black/50 ml-6 mt-1">Formal, paid coaching. We link to your scheduling link above.</p>
                        </label>
                      </div>
                      <p className="text-xs text-black/40 mt-2">Your personal calendar link (under Availability above) is what members use to book you.</p>
                    </div>

                    <div>
                      <Label className="text-sm font-semibold">Advisor Bio</Label>
                      <Textarea value={profile.advisor_bio} onChange={(e) => setProfile({ ...profile, advisor_bio: e.target.value })} placeholder="Tell members about your career journey and what you can help with..." rows={3} className="mt-1 rounded-lg" />
                    </div>

                    <div>
                      <Label className="text-sm font-semibold">Areas of Expertise</Label>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {ADVISOR_EXPERTISE_AREAS.map(area => {
                          const active = profile.advisor_expertise_areas?.includes(area);
                          return (
                            <button key={area} type="button" onClick={() => {
                              const updated = active ? profile.advisor_expertise_areas.filter(a => a !== area) : [...(profile.advisor_expertise_areas || []), area];
                              setProfile({ ...profile, advisor_expertise_areas: updated });
                            }} className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${active ? "bg-[#12ccf7] text-black border-[#12ccf7]" : "bg-white text-black/60 border-black/20 hover:border-black/40"}`}>{area}</button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-semibold">Suggested Session Themes</Label>
                      <p className="text-xs text-black/50 mb-2">What specific topics do you love advising on? Helps members know what to ask you.</p>
                      <div className="flex flex-wrap gap-1.5">
                        {ADVISOR_SESSION_THEMES.map(theme => {
                          const active = profile.advisor_session_themes?.includes(theme);
                          return (
                            <button key={theme} type="button" onClick={() => {
                              const updated = active ? profile.advisor_session_themes.filter(t => t !== theme) : [...(profile.advisor_session_themes || []), theme];
                              setProfile({ ...profile, advisor_session_themes: updated });
                            }} className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border transition-all ${active ? "bg-[#eb00b0] text-white border-[#eb00b0]" : "bg-white text-[#eb00b0]/70 border-[#eb00b0]/30 hover:border-[#eb00b0]/60"}`}>{theme}</button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-semibold">Years of Experience</Label>
                        <Input type="number" value={profile.advisor_years_experience ?? ""} onChange={(e) => { const v = e.target.value; setProfile({ ...profile, advisor_years_experience: v === "" ? undefined : Number(v) }); }} placeholder="e.g. 10" className="mt-1 rounded-lg" />
                        <p className="text-xs text-black/40 mt-1">How many years you've worked in this space. Shown on your advisor card in the advisor directory. Optional.</p>
                      </div>
                      <div>
                        <Label className="text-sm font-semibold">Monthly Session Cap</Label>
                        <Input type="number" value={profile.advisor_monthly_session_cap} onChange={(e) => setProfile({ ...profile, advisor_monthly_session_cap: parseInt(e.target.value) || 0 })} placeholder="e.g. 4" className="mt-1 rounded-lg" />
                      </div>
                    </div>

                    <label className="flex items-center gap-3 cursor-pointer">
                      <Checkbox checked={profile.advisor_offers_trainings} onCheckedChange={(v) => setProfile({ ...profile, advisor_offers_trainings: v })} />
                      <div>
                        <p className="text-sm font-medium">I'm open to leading trainings or panels</p>
                        <p className="text-xs text-black/40">GAIN Power can contact you to participate in official programming.</p>
                      </div>
                    </label>

                    {existingProfile?.advisor_status && existingProfile.advisor_status !== "pending" && (
                      <p className="text-xs text-black/50">Advisor status: <span className="font-semibold capitalize">{existingProfile.advisor_status}</span></p>
                    )}
                  </>
                )}
              </div>

              {existingProfile && (
                <TrainingEditor memberEmail={user?.email} />
              )}
            </TabsContent>

            {/* PRIVACY */}
            <TabsContent value="privacy" className="space-y-4 mt-0 focus-visible:outline-none">
              <h2 className="font-semibold border-b border-black/10 pb-2">Privacy &amp; Contact Info</h2>
              <p className="text-xs text-black/50">Your contact info is never public. You can choose to share it with members you have accepted as connections.</p>
              <div className="space-y-3 border border-black/8 rounded-xl p-4 bg-black/[0.01]">
                <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={profile.show_email_to_connections}
                    onCheckedChange={(v) => setProfile({ ...profile, show_email_to_connections: v })}
                  />
                  <span className="text-sm font-medium">Show my email address to my accepted connections</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={profile.show_phone_to_connections}
                    onCheckedChange={(v) => setProfile({ ...profile, show_phone_to_connections: v })}
                  />
                  <span className="text-sm font-medium">Show my phone number to my accepted connections</span>
                </label>
              </div>

              <div className="mt-4 border border-[#144fd9]/20 rounded-xl p-4 bg-[#144fd9]/[0.02]">
                <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={!!profile.public_contact_email}
                    onCheckedChange={(v) => setProfile({ ...profile, public_contact_email: v ? (profile.public_contact_email || user?.email || "") : "" })}
                  />
                  <span className="text-sm font-medium">Let anyone email me for training, panel, or media invites</span>
                </label>
                {profile.public_contact_email && (
                  <div className="mt-3">
                    <Label>Public contact email</Label>
                    <Input
                      type="email"
                      value={profile.public_contact_email}
                      onChange={(e) => setProfile({ ...profile, public_contact_email: e.target.value })}
                      placeholder="e.g. press@yourdomain.com"
                      className="mt-1 rounded-lg"
                    />
                    <p className="text-xs text-black/40 mt-1">This email is visible to anyone viewing your profile, including non-members. Use an address you check for press and speaking invites.</p>
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-black/10 pt-4">
                 <h3 className="font-medium text-sm mb-2">Platform Notifications</h3>
                 <label className="flex items-center gap-3 cursor-pointer">
                  <Checkbox
                    checked={profile.sms_opt_in}
                    onCheckedChange={(v) => setProfile({ ...profile, sms_opt_in: v })}
                  />
                  <div>
                    <p className="text-sm font-medium">I agree to receive SMS text messages</p>
                    <p className="text-xs text-black/40">You may receive SMS texts from GAIN Power regarding platform updates, events, or important notifications.</p>
                  </div>
                </label>
              </div>
            </TabsContent>
          </Tabs>

          {/* Honeypot - hidden from users, visible to bots */}
          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
          />

          <div className="flex gap-3 sticky bottom-4 bg-white/90 backdrop-blur border border-black/10 rounded-xl p-3 shadow-sm z-10">
            {!existingProfile && (
              <Button variant="outline" onClick={() => setStep(1)} className="rounded-full">← Back</Button>
            )}
            <Button onClick={handleSave} disabled={saving || slugStatus === "taken"} className="bg-black text-white hover:bg-black/80 rounded-full px-8 flex-1 sm:flex-none">
              <Save className="w-4 h-4 mr-2" /> {saving ? "Saving..." : existingProfile ? "Save Changes" : "Submit for Review"}
            </Button>
          </div>
        </div>
        );
      })()}
    </div>
  );
}