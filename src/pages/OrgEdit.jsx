import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { loadManagedOrg } from "@/lib/orgLoad";
// useQuery removed — using direct useEffect fetch instead
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Save, Sparkles, Loader2 } from "lucide-react";
import AIWritingHelper from "../components/shared/AIWritingHelper";
import MarkdownToolbar from "@/components/shared/MarkdownToolbar";
import ShareImageTips from "@/components/shared/ShareImageTips";
import ImageUploadField from "@/components/shared/ImageUploadField";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import PersonalProfileRequired from "@/components/onboarding/PersonalProfileRequired";
import { TARGET_CONSTITUENCIES_LIST, PROGRAM_TACTIC_LABELS, LEGAL_STRUCTURE_LABELS } from "@/lib/orgFieldLabels";
import { SECTOR_LABELS, orgTypesForSector, getOrganizationSector, isValidSectorType } from "@/lib/organizationTaxonomy";


const SERVICES_LIST = [
  "Advertising Tools","AI","Art/Illustration","Canvassing","Coaching/Coach",
  "Combatting Disinformation","Communications Strategy and Promotion","Compliance",
  "Consulting & Strategy","Content Creator","Data Analytics/Targeting/Modeling",
  "Democracy Building","Digital - Advertising & Targeting","Digital - Data",
  "Digital - General Services","Digital Advertising","Digital App or Tool",
  "Digital Buying","Digital Fundraising","Digital Organizing","Direct Mail Fundraising",
  "Direct Mail Persuasion","Direct Mail","Diversity, Equity, and Inclusion",
  "Email Acquisition","Event Management & Advance","Executive Search & Staffing",
  "Field","Field/Canvassing/Signature Gathering","Fundraising","Fundraising - Major Donor",
  "Fundraising - PAC","General Consulting","Government Relations/Lobbying","Grant Writer",
  "Graphic Design","Influencer","Influencer Agencies","International Campaigns / Advocacy",
  "IT-Security","Lawyers/Legal","Legal","Media Buying","Memes","Merchandise & Printing",
  "Messaging & Paid Media","Miscellaneous","News/Newsletter/Media","Operations",
  "Organizational Management","Other Job Board","Paid Phone","Photographers","Podcast",
  "Political Management","Polling","Printing & Political Branding","Public Affairs & Advocacy",
  "Public Relations","Relational Organizing","Research","Research & Polling",
  "Signature Gathering","Social Media Listening","Social Media Management","Technology",
  "Telephone & SMS","Texting","Training/Trainer","Union Printer",
  "Video & Audio Creative Services","Videographer","Web Coder/Engineer",
  "Writer (email/speech/copy/mail)",
];

const US_STATES = ["Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming"];

const ISSUE_FOCUS_LIST = [
  { value: "voting_rights", label: "Voting Rights" },
  { value: "reproductive_freedom", label: "Reproductive Freedom" },
  { value: "climate_action", label: "Climate Action" },
  { value: "racial_justice", label: "Racial Justice" },
  { value: "immigration", label: "Immigration" },
  { value: "labor_workers_rights", label: "Labor & Workers' Rights" },
  { value: "housing", label: "Housing" },
  { value: "healthcare", label: "Healthcare" },
  { value: "lgbtq_rights", label: "LGBTQ+ Rights" },
  { value: "democracy_reform", label: "Democracy Reform" },
  { value: "campaign_finance", label: "Campaign Finance" },
  { value: "criminal_justice", label: "Criminal Justice" },
  { value: "education", label: "Education" },
  { value: "economic_justice", label: "Economic Justice" },
  { value: "gun_violence_prevention", label: "Gun Violence Prevention" },
  { value: "foreign_policy", label: "Foreign Policy" },
  { value: "other", label: "Other" }
];



export default function OrgEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const rawId = urlParams.get("id");
  const suggestedName = urlParams.get("suggested_name") || "";
  // Strip stray wrapping characters (angle brackets, quotes, etc.) and whitespace
  const orgId = rawId ? rawId.replace(/^[<>"'`\s]+|[<>"'`\s]+$/g, "").trim() : null;
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    org_name: suggestedName, sector: "", org_type: "", slug: "", tagline: "", about: "", website: "", donate_url: "",
    primary_location: "", remote_only: false, contact_email: "", show_contact_email: false, scheduling_link: "",
    social_linkedin: "", social_twitter: "", social_instagram: "", social_youtube: "", social_other: "",
    categories: [], tags: [], share_image: "", culture_video_url: "",
    values_pro_democracy: false, values_reproductive_freedom: false, values_union_friendly: false,
    values_climate_action: false, values_racial_justice: false, values_gender_equity: false,
    women_owned: false, veteran_owned: false, black_owned: false, latino_owned: false, lgbtq_owned: false, bipoc_owned: false, indigenous_owned: false, unionized_workforce: "not_answered", provider_market_position: "", progressive_clients_only: false, hidden_tabs: [], election_date: "", pricing_narrative: "", rate_sheet_url: "", open_to_selling_online: false, join_marketplace: false,
  });
  const [enriching, setEnriching] = useState(false);
  // Enrichment reads the organization's own site, so it needs a real web address.
  const websiteIsValid = /^https?:\/\/[^\s/]+\.[^\s]+$/i.test(String(form.website || "").trim());

  // Fills only the fields still left blank, using facts read from the
  // organization's own website. Nothing already written is overwritten.
  const handleEnrich = async () => {
    if (!websiteIsValid || enriching) return;
    setEnriching(true);
    try {
      const res = await base44.functions.invoke("enrichOrgData", {
        query: form.org_name,
        website: form.website,
        org_id: orgId || undefined,
      });
      const data = res?.data?.data || res?.data || {};
      // Images must come from the organization's own site; a profile picture
      // found elsewhere is often a namesake or a dead link.
      const domain = (() => {
        try { return new URL(form.website).hostname.replace(/^www\./i, "").toLowerCase(); } catch { return ""; }
      })();
      const onOwnSite = (url) => {
        try {
          const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
          return !!domain && (host === domain || host.endsWith(`.${domain}`));
        } catch {
          return false;
        }
      };
      const found = {
        tagline: data.tagline,
        about: data.about,
        primary_location: data.primary_location,
        social_linkedin: data.social_linkedin,
        social_twitter: data.social_twitter,
        logo: onOwnSite(data.logo_url) ? data.logo_url : "",
        cover_image: onOwnSite(data.cover_image_url) ? data.cover_image_url : "",
      };
      const next = { ...form };
      let filled = 0;
      Object.entries(found).forEach(([field, value]) => {
        if (value && !String(next[field] || "").trim()) {
          next[field] = value;
          filled += 1;
        }
      });
      setForm(next);
      toast.success(filled ? `Filled ${filled} field${filled === 1 ? "" : "s"} from the website` : "Nothing new found on that site");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Could not read that website");
    } finally {
      setEnriching(false);
    }
  };

  const [valuesAgreed, setValuesAgreed] = useState(false);
  // Required by the server when an organization is first submitted.
  const [ndaAgreed, setNdaAgreed] = useState(false);
  const [conductAgreed, setConductAgreed] = useState(false);
  const [selectedServices, setSelectedServices] = useState([]);
  const [catsInput, setCatsInput] = useState("");
  const [selectedStates, setSelectedStates] = useState([]);
  const allStatesSelected = US_STATES.every((s) => selectedStates.includes(s));
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [selectedProgramTactics, setSelectedProgramTactics] = useState([]);
  const [selectedTargetConstituencies, setSelectedTargetConstituencies] = useState([]);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  // Determine if orgId looks like a UUID (for direct lookup) or a slug
  const looksLikeUuid = orgId && /^[a-f0-9]{24,32}$/i.test(orgId);

  const [existingOrg, setExistingOrg] = useState(null);
  const [orgLoading, setOrgLoading] = useState(!!orgId);

  useEffect(() => {
    if (!orgId) { setOrgLoading(false); return; }
    let cancelled = false;
    setOrgLoading(true);
    (async () => {
      let r = [];
      if (looksLikeUuid) {
        r = await base44.entities.Organization.filter({ id: orgId });
        // Merge the manager's own record over whatever the entity returned: it carries
        // the complete set of manager-editable fields (contact email included) even when
        // the listing is unlisted, still pending, or the read hides those fields.
        const managed = await loadManagedOrg({ id: orgId });
        if (managed) r = [{ ...(r[0] || {}), ...managed }];
      } else {
        // Slug-based: try slug, then org_name, then as UUID fallback
        r = await base44.entities.Organization.filter({ slug: orgId });
        if (r.length === 0) r = await base44.entities.Organization.filter({ org_name: { $regex: `^${orgId.replace(/-/g, ' ')}$`, $options: "i" } });
        if (r.length === 0) r = await base44.entities.Organization.filter({ id: orgId });
        const managed = await loadManagedOrg({ slug: orgId })
          || await loadManagedOrg({ name: orgId.replace(/-/g, ' ') })
          || await loadManagedOrg({ id: orgId });
        if (managed) r = [{ ...(r[0] || {}), ...managed }];
        // If found by slug, redirect to UUID URL for reliable editing
        if (r.length > 0 && r[0].id !== orgId) {
          navigate(`/OrgEdit?id=${r[0].id}`, { replace: true });
          return;
        }
      }
      if (!cancelled) {
        setExistingOrg(r[0] || null);
        setOrgLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [orgId]);

  useEffect(() => {
    if (existingOrg) {
      setForm({ ...form, ...existingOrg, sector: getOrganizationSector(existingOrg) });
      setSelectedServices(existingOrg.tags || []);
      setCatsInput(existingOrg.categories?.join(", ") || "");
      setSelectedStates(existingOrg.states_served || []);
      setSelectedIssues(existingOrg.issue_focus || []);
      setSelectedProgramTactics(existingOrg.program_tactic_focus || []);
      setSelectedTargetConstituencies(existingOrg.target_constituencies || []);
      setValuesAgreed(true);
    }
  }, [existingOrg]);

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm({ ...form, [field]: file_url });
  };

  const handleSave = async () => {
    if (!form.org_name || !form.sector || !form.org_type) { toast.error("Name, sector, and organization type are required"); return; }
    if (!isValidSectorType(form.sector, form.org_type)) { toast.error("Choose an organization type within the selected sector"); return; }
    if ((form.org_type === "candidate_campaign" || form.org_type === "ballot_measure") && !form.election_date) { toast.error("Election Date is required for campaigns"); return; }
    if (!valuesAgreed) { toast.error("Please agree to the values statement"); return; }
    if (!orgId && (!ndaAgreed || !conductAgreed)) { toast.error("Please agree to the NDA and the Code of Conduct"); return; }
    setSaving(true);
    try {
      if (form.website) {
        const existingUrl = await base44.entities.Organization.filter({ website: form.website });
        if (existingUrl.some(org => org.id !== orgId)) {
          toast.error("An organization with this website already exists.");
          return;
        }
      }

      const slug = form.slug || form.org_name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      const tags = selectedServices;
      const categories = catsInput.split(",").map((c) => c.trim()).filter(Boolean);
      const betaCoupon = localStorage.getItem("gainpower_beta_coupon");
      const isBeta = betaCoupon === "FREE2026" || betaCoupon === "DEMOCRACYFREE";
      const data = { 
        ...form, 
        slug, 
        tags, 
        categories,
        states_served: selectedStates,
        issue_focus: selectedIssues,
        program_tactic_focus: selectedProgramTactics,
        target_constituencies: selectedTargetConstituencies,
        ...(isBeta ? { is_beta: true } : {})
      };

      // Never send an admin-managed publication status from an owner-facing form.
      if (user.role !== "admin") delete data.status;

      let lockedNotice = false;
      if (orgId) {
        if (user.role === "admin") {
          await base44.entities.Organization.update(orgId, data);
        } else {
          // Managers save through the authorized server path, which writes only the
          // fields a manager owns and reports anything GAIN Power staff controls.
          const res = await base44.functions.invoke("saveOrganizationProfile", { org_id: orgId, fields: data });
          if (res?.data?.error) throw new Error(res.data.error);
          lockedNotice = !!res?.data?.locked?.length;
        }
        if (getOrganizationSector(form) === "business") {
          await base44.functions.invoke("markMarketplaceListingFresh", { org_id: orgId, action: "updated" });
        }
        toast.success(lockedNotice
          ? "Organization updated — name, web address, and listing status are managed by GAIN Power staff"
          : "Organization updated");
      } else {
        // Create the canonical GAIN-owned organization and grant this GAIN identity management access.
        delete data.status;
        const response = await base44.functions.invoke("createManagedOrganization", {
          organization: { ...data, agreed_to_nda: ndaAgreed, agreed_to_code_of_conduct: conductAgreed },
        });
        if (!response?.data?.success) {
          const code = response?.data?.code;
          if (code === "PERSON_PROFILE_REQUIRED") {
            toast.error("Complete your personal GAIN profile before creating an organization.");
            navigate(createPageUrl("MemberProfileEdit"));
            return;
          }
          throw new Error(response?.data?.error || "Organization creation did not return a record");
        }
        toast.success("Organization submitted for approval");
        navigate(createPageUrl("OrgDashboard"));
      }
    } catch (err) {
      console.error("OrgEdit save error:", err);
      toast.error(err?.response?.data?.error || err?.data?.error || err?.message || "Unable to save organization. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const aboutRef = React.useRef(null);
  const updateField = (field, value) => setForm({ ...form, [field]: value });

  // Show loading spinner while auth is checking
  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
      </div>
    );
  }

  // Show loading spinner while fetching the org
  if (orgId && orgLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
      </div>
    );
  }

  // Org not found after loading completed
  if (orgId && !orgLoading && !existingOrg) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Organization Not Found</h1>
        <p className="text-black/60 mb-6">We couldn't find an organization with that ID or slug. It may have been deleted or the URL may be incorrect.</p>
        <Link to={createPageUrl("OrgDashboard")} className="text-[#144fd9] hover:underline font-medium">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <PersonalProfileRequired purpose={orgId ? "manage this organization" : "create an organization"}>
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </Link>

      <h1 className="text-2xl font-bold mb-8">{orgId && existingOrg ? "Edit Organization" : "New Organization"}</h1>

      <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm mb-6">
        <strong>Note:</strong> All information provided in this form is based on public information (similar to what you might put on your website, LinkedIn, or Facebook page) and will be displayed publicly on your organization's profile.
      </div>

      <div className="space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Basic Information</h2>
          <div>
            <Label>Sector *</Label>
            <Select value={form.sector || ""} onValueChange={(sector) => setForm(prev => ({
              ...prev, sector, org_type: isValidSectorType(sector, prev.org_type) ? prev.org_type : ""
            }))}>
              <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select sector" /></SelectTrigger>
              <SelectContent>
                {Object.entries(SECTOR_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Organization Type *</Label>
            <Select value={form.org_type} onValueChange={(v) => updateField("org_type", v)}>
              <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select type" /></SelectTrigger>
              <SelectContent>
                {orgTypesForSector(form.sector).map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Legal Status <span className="text-black/40 font-normal">(optional)</span></Label>
            <Select value={form.legal_structure || ""} onValueChange={(v) => updateField("legal_structure", v)}>
              <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select legal status if known" /></SelectTrigger>
              <SelectContent>
                {Object.entries(LEGAL_STRUCTURE_LABELS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Organization Name *</Label>
            <Input value={form.org_name} onChange={(e) => updateField("org_name", e.target.value)} className="mt-1 rounded-lg" />
          </div>
          {(form.org_type === "candidate_campaign" || form.org_type === "ballot_measure") && (
            <div>
              <Label>Election Date *</Label>
              <Input type="date" value={form.election_date || ""} onChange={(e) => updateField("election_date", e.target.value)} className="mt-1 rounded-lg" />
              <p className="text-xs text-black/40 mt-1">Used to automatically archive the campaign after the election year.</p>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>Founding Year <span className="text-black/40 font-normal">(optional)</span></Label>
              <Input placeholder="e.g. 2015" value={form.founding_year || ""} onChange={(e) => updateField("founding_year", e.target.value)} className="mt-1 rounded-lg" />
            </div>
            <div>
              <Label>Team Size <span className="text-black/40 font-normal">(optional)</span></Label>
              <Select value={form.team_size || ""} onValueChange={(v) => updateField("team_size", v)}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select size" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="500+">500+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Budget / Revenue <span className="text-black/40 font-normal">(optional)</span></Label>
              <Select value={form.budget_scale || ""} onValueChange={(v) => updateField("budget_scale", v)}>
                <SelectTrigger className="mt-1"><SelectValue placeholder="Select scale" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="under_1m">Under $1M</SelectItem>
                  <SelectItem value="1m_to_5m">$1M - $5M</SelectItem>
                  <SelectItem value="5m_to_20m">$5M - $20M</SelectItem>
                  <SelectItem value="20m_plus">$20M+</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>Custom URL Slug</Label>
            <Input value={form.slug} onChange={(e) => updateField("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="auto-generated-from-name" className="mt-1 rounded-lg font-mono text-sm" />
            <p className="text-xs text-black/40 mt-1">Leave blank to auto-generate from name. Used in your profile URL.</p>
          </div>
          <div>
            <div className="flex items-center justify-between mt-1 mb-1">
              <Label>Tagline (max 120 chars)</Label>
              <AIWritingHelper
                label="Organization Tagline"
                context={{ org_name: form.org_name, org_type: form.org_type, about: form.about }}
                promptHint="A single punchy sentence, max 120 characters, summarizing what the org does and its impact."
                onInsert={(text) => updateField("tagline", text.slice(0, 120))}
              />
            </div>
            <Input value={form.tagline} onChange={(e) => updateField("tagline", e.target.value.slice(0, 120))} className="rounded-lg" />
          </div>
          <div>
            <div className="flex items-center justify-between mt-1 mb-1">
              <Label>About (Markdown supported)</Label>
              <AIWritingHelper
                label="Organization Description"
                context={{ org_name: form.org_name, org_type: form.org_type, tagline: form.tagline, primary_location: form.primary_location, services: form.tags?.join(", ") }}
                promptHint="2-4 paragraphs in third person. Describe the mission, key services or programs, and impact. Use Markdown for headings/bullets if helpful."
                onInsert={(text) => updateField("about", text)}
              />
            </div>
            <MarkdownToolbar textareaRef={aboutRef} onInsert={(text) => updateField("about", text)} />
            <Textarea ref={aboutRef} value={form.about} onChange={(e) => updateField("about", e.target.value)} rows={6} className="rounded-t-none rounded-lg" />
          </div>
        </div>

        {/* Images */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Images</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <ImageUploadField
              label="Logo"
              value={form.logo || ""}
              onChange={(url) => updateField("logo", url)}
              previewClassName="w-full aspect-square rounded-xl object-contain bg-black/[0.02]"
              emptyClassName="w-full aspect-square rounded-xl"
              helper={(
                <>
                  <strong>Recommended:</strong> 400×400px, square format (1:1 ratio). PNG or SVG with transparent background preferred. Max 2MB. Your logo appears as a small square thumbnail throughout the directory.
                </>
              )}
            />
            <ImageUploadField
              label="Cover Image"
              value={form.cover_image || ""}
              onChange={(url) => updateField("cover_image", url)}
              tips={<ShareImageTips variant="cover" size="1500×500px" />}
              previewClassName="w-full h-32 rounded-xl object-cover"
              emptyClassName="w-full h-32 rounded-xl"
              helper={(
                <>
                  <strong>Recommended:</strong> 1500×500px, wide banner format (3:1 ratio). JPG or PNG. Max 5MB. Appears as a full-width banner at the top of your organization profile page. Avoid placing important content near the edges.
                </>
              )}
            />
          </div>
          <ImageUploadField
            label="Social Share Image"
            value={form.share_image || ""}
            onChange={(url) => updateField("share_image", url)}
            tips={<ShareImageTips variant="share" />}
            previewClassName="w-full max-w-md h-32 rounded-xl object-cover"
            emptyClassName="w-full max-w-md h-32 rounded-xl"
            helper={(
              <>
                <strong>Recommended:</strong> 1200×627px. Used when your profile is shared on LinkedIn, Twitter, Slack, etc. Falls back to your cover image if not set.
              </>
            )}
          />
          <div>
            <Label>Culture / Meet the Team Video URL</Label>
            <Input value={form.culture_video_url || ""} onChange={(e) => updateField("culture_video_url", e.target.value)} placeholder="YouTube, Vimeo, or TikTok URL" className="mt-1 rounded-lg" />
            <p className="text-xs text-black/40 mt-1.5 leading-relaxed">
              Add a promotional or culture video to show candidates and partners what it's like to work with you.
            </p>
          </div>
        </div>

        {/* Location &amp; Contact */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Location &amp; Contact</h2>
          <Input placeholder="Website URL" value={form.website} onChange={(e) => updateField("website", e.target.value)} className="rounded-lg" />
          {websiteIsValid && (
            <Button
              type="button"
              variant="outline"
              onClick={handleEnrich}
              disabled={enriching}
              className="w-full rounded-lg border-black/15 text-xs font-bold uppercase tracking-wider"
            >
              {enriching ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              {enriching ? "Reading their site..." : "Enrich from website"}
            </Button>
          )}
          <Input placeholder="Donation Page URL (Premium only)" value={form.donate_url || ""} onChange={(e) => updateField("donate_url", e.target.value)} className="rounded-lg" />
          <Input placeholder="Schedule Call / Demo Link (Premium only, e.g. Calendly)" value={form.scheduling_link || ""} onChange={(e) => updateField("scheduling_link", e.target.value)} className="rounded-lg" />
          <Input placeholder="Primary Location (City, State)" value={form.primary_location} onChange={(e) => updateField("primary_location", e.target.value)} className="rounded-lg" />
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.remote_only} onCheckedChange={(v) => updateField("remote_only", v)} /> Remote Only</label>
          <Input placeholder="Contact Email" value={form.contact_email} onChange={(e) => updateField("contact_email", e.target.value)} className="rounded-lg" />
          <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.show_contact_email} onCheckedChange={(v) => updateField("show_contact_email", v)} /> Show contact email publicly</label>
        </div>

        {/* Social */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Social Links</h2>
          <p className="text-xs text-black/40">Add your social profiles. X/Twitter, Bluesky, and Instagram feeds will appear on your public profile.</p>
          <Input placeholder="LinkedIn URL" value={form.social_linkedin} onChange={(e) => updateField("social_linkedin", e.target.value)} className="rounded-lg" />
          <Input placeholder="X / Twitter URL (e.g. https://x.com/yourhandle)" value={form.social_twitter} onChange={(e) => updateField("social_twitter", e.target.value)} className="rounded-lg" />
          <Input placeholder="Bluesky URL (e.g. https://bsky.app/profile/yourhandle.bsky.social)" value={form.social_bluesky || ""} onChange={(e) => updateField("social_bluesky", e.target.value)} className="rounded-lg" />
          <Input placeholder="Instagram URL (e.g. https://instagram.com/yourhandle)" value={form.social_instagram} onChange={(e) => updateField("social_instagram", e.target.value)} className="rounded-lg" />
          <Input placeholder="YouTube URL" value={form.social_youtube} onChange={(e) => updateField("social_youtube", e.target.value)} className="rounded-lg" />
        </div>

        {/* Tags &amp; Categories */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Tags &amp; Categories</h2>
          <div>
            <Label>Categories (comma-separated)</Label>
            <Input value={catsInput} onChange={(e) => setCatsInput(e.target.value)} placeholder="e.g. Digital, Polling, Direct Mail" className="mt-1 rounded-lg" />
          </div>
          {getOrganizationSector(form) === "business" && (
            <div>
              <Label>Services Offered</Label>
              <p className="text-xs text-black/40 mt-0.5 mb-2">Select all services that apply to your organization.</p>
              <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto border border-black/10 rounded-xl p-3">
                {SERVICES_LIST.map((svc) => {
                  const active = selectedServices.includes(svc);
                  return (
                    <button
                      key={svc}
                      type="button"
                      onClick={() => setSelectedServices(active ? selectedServices.filter((s) => s !== svc) : [...selectedServices, svc])}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/15 hover:border-black/30"
                      }`}
                    >
                      {svc}
                    </button>
                  );
                })}
              </div>
              {selectedServices.length > 0 && (
                <p className="text-xs text-black/40 mt-1.5">{selectedServices.length} service{selectedServices.length !== 1 ? "s" : ""} selected</p>
              )}
            </div>
          )}
        </div>

        {/* Geography &amp; Communities */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Geography &amp; Communities Served</h2>
          
          <div>
            <Label>Geographic Scope</Label>
            <Select value={form.geography_scope || ""} onValueChange={(v) => updateField("geography_scope", v)}>
              <SelectTrigger className="mt-1 rounded-lg"><SelectValue placeholder="Select scope" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="national">National</SelectItem>
                <SelectItem value="multi_state">Multi-state</SelectItem>
                <SelectItem value="regional">Regional</SelectItem>
                <SelectItem value="state">State</SelectItem>
                <SelectItem value="district">District</SelectItem>
                <SelectItem value="county">County</SelectItem>
                <SelectItem value="city">City</SelectItem>
                <SelectItem value="local">Local</SelectItem>
                <SelectItem value="international">International</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>States Served (multi-select)</Label>
            <div className="flex items-start justify-between gap-3 mt-0.5 mb-2">
              <p className="text-xs text-black/40">Select all states where your organization operates.</p>
              <button
                type="button"
                onClick={() => setSelectedStates(allStatesSelected ? [] : [...US_STATES])}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                  allStatesSelected ? "bg-black text-white border-black" : "bg-white text-black/70 border-black/15 hover:border-black"
                }`}
              >
                {allStatesSelected ? "Clear all" : "Select all states"}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto border border-black/10 rounded-xl p-3">
              {US_STATES.map((state) => {
                const active = selectedStates.includes(state);
                return (
                  <button
                    key={state}
                    type="button"
                    onClick={() => setSelectedStates(active ? selectedStates.filter((s) => s !== state) : [...selectedStates, state])}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/15 hover:border-black/30"
                    }`}
                  >
                    {state}
                  </button>
                );
              })}
            </div>
            {selectedStates.length > 0 && (
              <p className="text-xs text-black/40 mt-1.5">{selectedStates.length} state{selectedStates.length !== 1 ? "s" : ""} selected</p>
            )}
          </div>

          <div>
            <Label>Communities Served (multi-select)</Label>
            <p className="text-xs text-black/40 mt-0.5 mb-2">Select the communities and constituencies your organization focuses on.</p>
            <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto border border-black/10 rounded-xl p-3">
              {TARGET_CONSTITUENCIES_LIST.map((item) => {
                const active = selectedTargetConstituencies.includes(item.value);
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setSelectedTargetConstituencies(active ? selectedTargetConstituencies.filter((v) => v !== item.value) : [...selectedTargetConstituencies, item.value])}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/15 hover:border-black/30"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            {selectedTargetConstituencies.length > 0 && (
              <p className="text-xs text-black/40 mt-1.5">{selectedTargetConstituencies.length} communit{selectedTargetConstituencies.length !== 1 ? "ies" : "y"} selected</p>
            )}
          </div>

        </div>

        {/* Identity */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Identity</h2>
          <p className="text-xs text-black/40">Select each ownership designation that applies. These are searchable marketplace attributes and are separate from service categories.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.women_owned} onCheckedChange={(v) => updateField("women_owned", v)} /> Women-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.veteran_owned} onCheckedChange={(v) => updateField("veteran_owned", v)} /> Veteran-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.black_owned} onCheckedChange={(v) => updateField("black_owned", v)} /> Black-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.latino_owned} onCheckedChange={(v) => updateField("latino_owned", v)} /> Latino-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.lgbtq_owned} onCheckedChange={(v) => updateField("lgbtq_owned", v)} /> LGBTQ+-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.bipoc_owned} onCheckedChange={(v) => updateField("bipoc_owned", v)} /> Other BIPOC-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.indigenous_owned} onCheckedChange={(v) => updateField("indigenous_owned", v)} /> Native American-Owned</label>
            <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.unionized_workforce === "yes"} onCheckedChange={(v) => updateField("unionized_workforce", v ? "yes" : "no")} /> Unionized Workforce</label>
          </div>
        </div>

        {/* Issue & Program Focus (Non-Vendors) */}
        {form.org_type !== "" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-semibold border-b border-black/10 pb-2 mb-4">Issue Focus</h2>
              <p className="text-xs text-black/40 mb-2">Select the primary issues your organization focuses on.</p>
              <div className="flex flex-wrap gap-2 border border-black/10 rounded-xl p-3">
                {ISSUE_FOCUS_LIST.map((issue) => {
                  const active = selectedIssues.includes(issue.value);
                  return (
                    <button
                      key={issue.value}
                      type="button"
                      onClick={() => setSelectedIssues(active ? selectedIssues.filter((i) => i !== issue.value) : [...selectedIssues, issue.value])}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/15 hover:border-black/30"
                      }`}
                    >
                      {issue.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="font-semibold border-b border-black/10 pb-2 mb-4">Program &amp; Tactic Focus</h2>
              <p className="text-xs text-black/40 mb-2">Select the tactics your organization utilizes.</p>
              <div className="flex flex-wrap gap-2 border border-black/10 rounded-xl p-3">
                {Object.entries(PROGRAM_TACTIC_LABELS).map(([value, label]) => ({ value, label })).map((tactic) => {
                  const active = selectedProgramTactics.includes(tactic.value);
                  return (
                    <button
                      key={tactic.value}
                      type="button"
                      onClick={() => setSelectedProgramTactics(active ? selectedProgramTactics.filter((t) => t !== tactic.value) : [...selectedProgramTactics, tactic.value])}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        active ? "bg-black text-white border-black" : "bg-white text-black/60 border-black/15 hover:border-black/30"
                      }`}
                    >
                      {tactic.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Vendor Client Preferences & Availability */}
        {getOrganizationSector(form) === "business" && (
          <div className="space-y-6">
            <div>
              <h2 className="font-semibold border-b border-black/10 pb-2 mb-4">Provider Market Position</h2>
              <Label>Relationship to political work</Label>
              <p className="text-xs text-black/40 mt-0.5 mb-2">Choose one after reviewing the provider's actual body of work. This is separate from political alignment.</p>
              <Select value={form.provider_market_position || ""} onValueChange={(v) => updateField("provider_market_position", v)}>
                <SelectTrigger className="rounded-lg"><SelectValue placeholder="Not yet classified" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="politically_specialized">Politically specialized provider</SelectItem>
                  <SelectItem value="politically_experienced">Politically experienced provider</SelectItem>
                  <SelectItem value="general_market_supplier">General-market supplier</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <h2 className="font-semibold border-b border-black/10 pb-2 mb-4">Democratic &amp; Progressive Only</h2>
              <label className="flex items-center gap-2 text-sm bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                <Checkbox checked={form.progressive_clients_only} onCheckedChange={(v) => updateField("progressive_clients_only", v)} /> 
                <span className="font-medium text-blue-900">We work exclusively with Democratic and progressive clients</span>
              </label>
            </div>

            <div>
              <h2 className="font-semibold border-b border-black/10 pb-2 mb-4">Availability Status</h2>
              <p className="text-xs text-black/40 mb-2">Let potential clients know your current availability for new projects.</p>
              <div className="flex flex-wrap gap-3">
                {[
                  { value: "accepting_clients", label: "✦ Accepting New Clients", cls: "border-[#22b370] text-[#22b370] bg-[#22b370]/5" },
                  { value: "limited_availability", label: "◐ Limited Availability", cls: "border-amber-400 text-amber-700 bg-amber-50" },
                  { value: "at_capacity", label: "✕ At Capacity", cls: "border-red-400 text-red-600 bg-red-50" },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateField("availability_status", form.availability_status === opt.value ? "" : opt.value)}
                    className={`px-4 py-2 rounded-full text-xs font-semibold border-2 transition-all ${
                      form.availability_status === opt.value ? opt.cls : "border-black/10 text-black/40 hover:border-black/30"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Pricing &amp; Rates (Vendors) */}
        {getOrganizationSector(form) === "business" && (
          <div className="space-y-4">
            <h2 className="font-semibold border-b border-black/10 pb-2">Pricing &amp; Rates</h2>
            <p className="text-xs text-black/40">Share how you charge for products and services. You can write a narrative description or upload a rate sheet.</p>
            
            <div>
              <div className="flex items-center justify-between mt-1 mb-1">
                <Label>Pricing Narrative (Markdown supported)</Label>
              </div>
              <Textarea placeholder="e.g. We work on monthly retainers starting at $5,000, or project-based flat fees..." value={form.pricing_narrative || ""} onChange={(e) => updateField("pricing_narrative", e.target.value)} rows={4} className="rounded-lg" />
            </div>

            <div>
              <Label>Upload Rate Sheet (PDF, Image, or Doc)</Label>
              {form.rate_sheet_url && (
                <div className="mt-2 mb-2 flex items-center gap-2">
                  <a href={form.rate_sheet_url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#144fd9] hover:underline">View Current Rate Sheet</a>
                  <Button variant="ghost" size="sm" onClick={() => updateField("rate_sheet_url", "")} className="text-red-500 h-6 px-2">Remove</Button>
                </div>
              )}
              <Input type="file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" onChange={(e) => handleFileUpload(e, "rate_sheet_url")} className="mt-1" />
            </div>
            
            <div className="space-y-3 pt-2">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox checked={form.open_to_selling_online} onCheckedChange={(v) => updateField("open_to_selling_online", v)} />
                Are you open to selling services online?
              </label>
              {form.open_to_selling_online && (
                <label className="flex items-center gap-2 text-sm ml-6 text-black/70">
                  <Checkbox checked={form.join_marketplace} onCheckedChange={(v) => updateField("join_marketplace", v)} />
                  Do you want to be listed in our marketplace?
                </label>
              )}
            </div>
          </div>
        )}

        {/* Profile Tabs Visibility */}
        <div className="space-y-4">
          <h2 className="font-semibold border-b border-black/10 pb-2">Profile Tabs Visibility</h2>
          <p className="text-xs text-black/40">Select which tabs to display on your public profile. Unchecked tabs will be hidden. <strong>Note: Tabs without any content are hidden automatically.</strong></p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { id: "reviews", label: "Endorsements" },
              { id: "case-studies", label: "Portfolio" },
              { id: "testimonials", label: "Clients" },
              { id: "contact", label: "Contact" },
              { id: "team", label: "Team" },
              { id: "posts", label: "Posts" },
              { id: "events", label: "Events" },
              { id: "jobs", label: "Jobs" },
              { id: "social", label: "Social" },
              { id: "pricing", label: "Pricing model / rates" },
            ].map((tab) => (
              <label key={tab.id} className="flex items-center gap-2 text-sm">
                <Checkbox 
                  checked={!(form.hidden_tabs || []).includes(tab.id)} 
                  onCheckedChange={(checked) => {
                    const current = form.hidden_tabs || [];
                    if (checked) {
                      updateField("hidden_tabs", current.filter(id => id !== tab.id));
                    } else {
                      updateField("hidden_tabs", [...current, tab.id]);
                    }
                  }} 
                /> {tab.label}
              </label>
            ))}
          </div>
        </div>

        {/* Agreement */}
        <div className="bg-black/[0.02] border border-black/10 rounded-xl p-5">
          <label className="flex items-start gap-3 text-sm">
            <Checkbox checked={valuesAgreed} onCheckedChange={setValuesAgreed} className="mt-0.5" />
            <span>
              I agree that this platform is values-based and pro-democracy. Organizations promoting Trump/MAGA/right-wing partisan efforts are not permitted. My organization aligns with these principles.
            </span>
          </label>
          {!orgId && (
            <>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <Checkbox checked={ndaAgreed} onCheckedChange={(v) => setNdaAgreed(v === true)} className="mt-0.5" />
                <span>I agree to the <a href="/nda" target="_blank" rel="noopener noreferrer" className="underline">Non-Disclosure Agreement (NDA)</a>.</span>
              </label>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <Checkbox checked={conductAgreed} onCheckedChange={(v) => setConductAgreed(v === true)} className="mt-0.5" />
                <span>I have read and agree to the <a href="/code-of-conduct" target="_blank" rel="noopener noreferrer" className="underline">Code of Conduct</a>.</span>
              </label>
            </>
          )}
        </div>

        <Button onClick={handleSave} disabled={saving} className="bg-black text-white hover:bg-black/80 rounded-full px-8">
          <Save className="w-4 h-4 mr-2" /> {saving ? "Saving..." : orgId ? "Save Changes" : "Submit for Approval"}
        </Button>
      </div>
    </div>
    </PersonalProfileRequired>
  );
}