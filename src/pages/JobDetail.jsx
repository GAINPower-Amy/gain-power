import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  MapPin, Briefcase, Building2, ExternalLink, Bookmark,
  ArrowLeft, DollarSign, X, Upload, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import JobLogo from "@/components/shared/JobLogo";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import moment from "moment";
import ContentSocialShare from "../components/shared/ContentSocialShare";
import VideoInput from "../components/shared/VideoInput";
import { publicList, isRecordId } from "@/lib/publicContent";
import { sanitizeHtml } from "@/lib/sanitizeHtml";
import { jobApplyLink } from "@/lib/jobApplyLink";
import { formatJobPay, jobPay } from "@/lib/jobPay";

const EMP_LABELS = { full_time: "Full-Time", part_time: "Part-Time", contract: "Contract", fellowship: "Fellowship", intern: "Internship" };
const LOC_LABELS = { remote: "Remote", hybrid: "Hybrid", on_site: "On-Site" };

import PageMeta from "../components/shared/PageMeta";

export default function JobDetail() {
  const { slug: routeSlug } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const jobId = urlParams.get("id");
  const jobSlug = routeSlug || urlParams.get("slug") || jobId;
  const [user, setUser] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [applyForm, setApplyForm] = useState({
    candidate_name: "",
    candidate_email: "",
    candidate_phone: "",
    cover_letter: "",
    resume_url: "",
  });
  const [applied, setApplied] = useState(false);
  const [aiFeedback, setAiFeedback] = useState("");
  const [generatingFeedback, setGeneratingFeedback] = useState(false);

  const handleGetAiFeedback = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (!memberProfile) {
      toast.error("Please create a member profile first to get feedback");
      return;
    }
    setGeneratingFeedback(true);
    try {
      const profileText = `Title: ${memberProfile.current_title}, Bio: ${memberProfile.bio}, Skills: ${memberProfile.skills?.join(", ")}, Experience: ${memberProfile.experience_level}`;
      const jobText = `Title: ${job.title}, Requirements: ${job.job_requirements?.replace(/<[^>]*>?/gm, '')}`;
      
      const fbRes = await base44.functions.invoke("getJobMatchFeedback", { profile: { current_title: memberProfile.current_title, bio: memberProfile.bio, skills: memberProfile.skills, experience_level: memberProfile.experience_level }, job: { title: job.title, job_requirements: job.job_requirements } });
      const res = fbRes?.data?.text;
      setAiFeedback(res);
    } catch (e) {
      toast.error("Failed to generate feedback");
    } finally {
      setGeneratingFeedback(false);
    }
  };

  const { data: memberProfile } = useQuery({
    queryKey: ["memberProfile", user?.email],
    queryFn: async () => {
      const mine = await base44.functions.invoke('getMyMemberProfile', {});
      return (mine?.data || mine)?.profile || null;
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (user) {
      setApplyForm(prev => ({
        ...prev,
        candidate_name: prev.candidate_name || user.full_name || memberProfile?.full_name || "",
        candidate_email: prev.candidate_email || user.email || "",
        candidate_phone: prev.candidate_phone || memberProfile?.phone_number || "",
        resume_url: prev.resume_url || memberProfile?.resume_url || ""
      }));
    }
  }, [user, memberProfile]);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  const { data: job, isLoading } = useQuery({
    queryKey: ["job", jobId || jobSlug],
    queryFn: async () => {
      const identifier = jobId || jobSlug;
      // Try by slug first
      if (identifier) {
        // Public pipe first — works for logged-out visitors (published jobs only)
        const bySlug = await publicList("Job", { slug: identifier });
        if (bySlug[0]) return bySlug[0];
        if (isRecordId(identifier)) {
          const byId = await publicList("Job", { id: identifier });
          if (byId[0]) return byId[0];
        }
        // Fallback for owners/admins previewing drafts (RLS allows their own records)
        const dSlug = await base44.entities.Job.filter({ slug: identifier });
        if (dSlug[0]) return dSlug[0];
        if (isRecordId(identifier)) {
          const dId = await base44.entities.Job.filter({ id: identifier });
          if (dId[0]) return dId[0];
        }
      }
      return null;
    },
    enabled: !!(jobId || jobSlug),
  });

  // Synced jobs carry the employer name but not always a logo, so the image comes
  // from the linked organization record when the job itself has none.
  const { data: employerOrg } = useQuery({
    queryKey: ["job-employer-org", job?.org_id],
    queryFn: async () => {
      const rows = await publicList("Organization", { id: job.org_id });
      return rows[0] || null;
    },
    enabled: isRecordId(job?.org_id),
  });
  const employerLogo = job?.org_logo || employerOrg?.logo || null;

  // Record a job view for analytics (fire-and-forget)
  useEffect(() => {
    if (job?.id) {
      base44.functions.invoke('trackJobView', { job_id: job.id, org_id: job.org_id }).catch(() => {});
    }
  }, [job?.id]);

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["job-bookmark", job?.id, user?.email],
    queryFn: () => base44.entities.JobBookmark.filter({ job_id: job.id, user_email: user.email }),
    enabled: !!job?.id && !!user,
  });

  useEffect(() => { setBookmarked(bookmarks.length > 0); }, [bookmarks]);

  const handleBookmark = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (bookmarked) {
      if (bookmarks[0]) await base44.entities.JobBookmark.delete(bookmarks[0].id);
      setBookmarked(false);
    } else {
      await base44.entities.JobBookmark.create({ job_id: job.id, user_email: user.email });
      setBookmarked(true);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (max 5MB)
    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      toast.error("File size must be under 5MB");
      return;
    }

    // Check allowed file types
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
       toast.error("Please upload a PDF or Word document");
       return;
    }

    setUploadingResume(true);
    try {
      // Use UploadPrivateFile to keep resumes secure
      const res = await base44.integrations.Core.UploadPrivateFile({ file });
      // The return value should contain file_uri
      if (res && res.file_uri) {
         setApplyForm(prev => ({ ...prev, resume_url: res.file_uri }));
         toast.success("Resume uploaded securely!");
      } else {
         throw new Error("Invalid response from server");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to upload resume.");
    } finally {
      setUploadingResume(false);
    }
  };

  const submitApplication = async (e) => {
    e.preventDefault();
    if (!user) return base44.auth.redirectToLogin();
    if (!applyForm.candidate_name || !applyForm.candidate_email) {
      toast.error("Name and email are required");
      return;
    }
    if (!applyForm.resume_url) {
      toast.error("Please upload a resume");
      return;
    }
    
    try {
      await base44.entities.JobApplication.create({
        job_id: job.id,
        org_id: job.org_id,
        job_title: job.title,
        ...applyForm,
        candidate_email: user.email,
      });
      setApplied(true);
      toast.success("Application submitted successfully!");
    } catch (err) {
      toast.error("Failed to submit application");
    }
  };

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-20"><div className="animate-pulse space-y-4"><div className="h-8 bg-black/5 rounded w-1/2" /><div className="h-4 bg-black/5 rounded w-1/3" /><div className="h-64 bg-black/5 rounded" /></div></div>;
  if (!job) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><Briefcase className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">Job not found.</p></div>;

  // Only use external_url as the apply button link, not how_to_apply text.
  // jobApplyLink drops anything that isn't http(s), a safe relative path, or a
  // valid mailto address, so a javascript:/data: value can never be opened.
  const applyUrl = jobApplyLink(job.external_url);
  // Career Center postings keep their application form on the Career Center itself.
  const isCareerCenterApply = !!applyUrl && /careercenter\.gainpower\.org/i.test(applyUrl);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title={`${job.title}${job.org_name ? ` — ${job.org_name}` : ""}`}
        description={job.description ? job.description.replace(/[#*>\-`]/g, "").slice(0, 200) : "Apply now on GAIN Power."}
        image={job.share_image || employerLogo}
        imageAlt={job.share_image_alt || job.title}
      />
      <script type="application/ld+json">
        {JSON.stringify((() => {
          const parseMoney = (v) => {
            if (v === null || v === undefined) return null;
            const n = Number(String(v).replace(/[^0-9.]/g, ""));
            return isNaN(n) || n <= 0 ? null : n;
          };
          const salMin = parseMoney(job.salary_range_from);
          const salMax = parseMoney(job.salary_range_to);
          const payUnit = /hour/i.test(job.pay_type || "") ? "HOUR" : /month/i.test(job.pay_type || "") ? "MONTH" : /week/i.test(job.pay_type || "") ? "WEEK" : /day/i.test(job.pay_type || "") ? "DAY" : "YEAR";
          const EMP_MAP = { full_time: "FULL_TIME", part_time: "PART_TIME", contract: "CONTRACTOR", fellowship: "OTHER", intern: "INTERN" };
          const ld = {
            "@context": "https://schema.org/",
            "@type": "JobPosting",
            "title": job.title,
            "description": job.description || job.job_requirements || job.title,
            "datePosted": job.published_at || job.created_date,
            "validThrough": job.expires_at || moment(job.published_at || job.created_date).add(6, 'months').toISOString(),
            "identifier": {
              "@type": "PropertyValue",
              "name": job.org_name || "GAIN Power",
              "value": job.external_id || job.id
            },
            "hiringOrganization": {
              "@type": "Organization",
              "name": job.use_different_company_name && job.custom_company_name ? job.custom_company_name : job.org_name,
              "logo": employerLogo
            },
            "directApply": !!(job.allow_online_applications || !job.external_url)
          };
          if (EMP_MAP[job.employment_type]) ld.employmentType = EMP_MAP[job.employment_type];
          // Don't tell search engines a figure is yearly when the feed's unit is unclear.
          if ((salMin || salMax) && jobPay(job)?.unit !== "unclear") {
            ld.baseSalary = {
              "@type": "MonetaryAmount",
              "currency": "USD",
              "value": {
                "@type": "QuantitativeValue",
                ...(salMin ? { minValue: salMin } : {}),
                ...(salMax ? { maxValue: salMax } : {}),
                "unitText": payUnit
              }
            };
          }
          if (job.location_type === "remote") {
            ld.jobLocationType = "TELECOMMUTE";
            ld.applicantLocationRequirements = { "@type": "Country", "name": "USA" };
          } else {
            ld.jobLocation = {
              "@type": "Place",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": job.location_text || "United States",
                "addressCountry": "US"
              }
            };
          }
          return ld;
        })())}
      </script>
      <Link to={createPageUrl("Jobs")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </Link>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10 lg:items-start">
      <div className="min-w-0">

      {job.share_image ? (
        <div className="rounded-2xl overflow-hidden mb-8 max-h-80 bg-black/5">
          <img src={job.share_image} alt={job.title} className="w-full h-full object-cover" />
        </div>
      ) : job.featured ? (
        <div className="rounded-2xl overflow-hidden mb-8 max-h-80 bg-black/5 relative">
          <video src="https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/17b571e5d_generated_video.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <h2 className="text-3xl font-black text-white uppercase tracking-wider">Featured Opportunity</h2>
          </div>
        </div>
      ) : null}

      <div className="flex items-start gap-5 mb-8">
        <div className="w-20 h-20 rounded-xl bg-black shrink-0 flex items-center justify-center overflow-hidden ring-1 ring-black/10">
          <JobLogo
            src={employerLogo}
            name={job.org_name}
            imgClassName="w-full h-full object-contain bg-white"
            letterClassName="text-3xl font-black text-white/60 uppercase"
          />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-3xl md:text-4xl font-bold leading-tight">{job.title}</h1>
          {job.org_id ? (
            <Link
              to={`/org/${job.org_id}`}
              className="text-base text-black/50 hover:text-[#144fd9] mt-1 inline-block"
            >
              {job.org_name}
            </Link>
          ) : (job.source_url || (job.source === "career_center" && job.external_id)) ? (
            // Employer not identified (e.g. a recruiter or confidential posting): send
            // people back to the original posting on the GAIN Career Center.
            <a
              href={job.source_url || `https://careercenter.gainpower.org/jobseeker/job/${encodeURIComponent(job.external_id)}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-base text-black/50 hover:text-[#144fd9] mt-1 inline-flex items-center gap-1"
              title="View the original posting on the GAIN Career Center"
            >
              {job.org_name} <ExternalLink className="w-3.5 h-3.5" />
            </a>
          ) : (
            <p className="text-base text-black/50 mt-1">{job.org_name}</p>
          )}
        </div>
      </div>

      <div className="mb-8">
      <div className="flex flex-wrap items-center gap-3">
        {applyUrl ? (
          <Button
            className="bg-black text-white hover:bg-black/80 rounded-full px-6"
            onClick={() => {
              base44.functions.invoke('trackJobView', { job_id: job.id, org_id: job.org_id, event_type: 'job_apply_click' }).catch(() => {});
              window.open(applyUrl, "_blank", "noopener,noreferrer");
            }}
          >
            <ExternalLink className="w-4 h-4 mr-2" /> {isCareerCenterApply ? "Apply on GAIN Career Center" : "Apply Now"}
          </Button>
        ) : !user ? (
          // Signed out: the posting is fully readable, but an application is a
          // member action tied to an account, so offer a clear way in rather than
          // bouncing the click straight to the sign-in wall.
          <div className="flex flex-col gap-2 max-w-md">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full px-6"
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
              >
                Sign in to apply
              </Button>
              <Link to="/waitlist" className="text-sm font-semibold text-[#144fd9] hover:underline">
                Join to apply
              </Link>
            </div>
            <p className="text-xs text-black/50">
              {job.org_name || "This employer"} takes applications on GAIN Power. Sign in as a member to apply and share your profile and resume.
            </p>
          </div>
        ) : (
          <div className="flex gap-2">
            {user && memberProfile?.resume_url ? (
              <Button 
                className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-6 font-bold shadow-sm"
                onClick={async () => {
                  base44.functions.invoke('trackJobView', { job_id: job.id, org_id: job.org_id, event_type: 'job_apply_click' }).catch(() => {});
                  try {
                    await base44.entities.JobApplication.create({
                      job_id: job.id,
                      org_id: job.org_id,
                      job_title: job.title,
                      candidate_name: user.full_name || memberProfile.full_name,
                      candidate_email: user.email,
                      candidate_phone: memberProfile.phone_number || "",
                      resume_url: memberProfile.resume_url,
                      cover_letter: ""
                    });
                    setApplied(true);
                    setShowApplyModal(true);
                    toast.success("1-Click Application submitted!");
                  } catch (err) {
                    toast.error("Failed to submit 1-Click Application.");
                  }
                }}
              >
                ⚡ 1-Click Apply
              </Button>
            ) : null}
            <Button 
              className={user && memberProfile?.resume_url ? "bg-black text-white hover:bg-black/80 rounded-full px-6" : "bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full px-6"}
              onClick={() => {
                if (!user) return base44.auth.redirectToLogin();
                base44.functions.invoke('trackJobView', { job_id: job.id, org_id: job.org_id, event_type: 'job_apply_click' }).catch(() => {});
                setShowApplyModal(true);
              }}
            >
              Apply Internally
            </Button>
          </div>
        )}
        <Button variant="outline" className="rounded-full" onClick={handleBookmark}>
          <Bookmark className={`w-4 h-4 mr-1.5 ${bookmarked ? "fill-black" : ""}`} />
          {bookmarked ? "Saved" : "Save"}
        </Button>
        <ContentSocialShare 
          title={job.title} 
          subtitle={job.org_name} 
          image={job.share_image || employerLogo} 
          badgeText="HIRING NOW" 
          accentColor="#144fd9" 
          shareText={`Check out this job opportunity: ${job.title} at ${job.org_name} on GAIN Power.`} 
          shareUrl={`${window.location.origin}/functions/socialShare?type=job&id=${job.id}&origin=${encodeURIComponent(window.location.origin)}`} 
          className="rounded-full" 
        />
      </div>
      {isCareerCenterApply && (
        <p className="text-xs text-black/45 mt-3">
          This posting lives on the GAIN Power Career Center. Apply there to send your application straight to {job.org_name || "the employer"}.
        </p>
      )}
      </div>

      {job.video_url && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">About this Role</h2>
          <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <VideoInput url={job.video_url} readOnly={true} />
          </div>
        </div>
      )}

      {job.description && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Job Description</h2>
          <div className="job-body max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description) }} />
        </div>
      )}

      {job.job_requirements && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Job Requirements</h2>
          <div className="job-body max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.job_requirements) }} />
        </div>
      )}

      {user && (
        <div className="mt-8 bg-purple-50 border border-purple-100 p-5 rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-bold flex items-center gap-2 text-purple-900">✨ AI Profile Match &amp; Suggestions</h3>
            <Button 
              size="sm" 
              variant="outline" 
              onClick={handleGetAiFeedback} 
              disabled={generatingFeedback}
              className="bg-white text-purple-700 border-purple-200 hover:bg-purple-100"
            >
              {generatingFeedback ? "Analyzing..." : (aiFeedback ? "Refresh Analysis" : "Analyze My Profile")}
            </Button>
          </div>
          {aiFeedback ? (
            <div className="job-body max-w-none mt-4 text-purple-900">
              <ReactMarkdown>{aiFeedback}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm text-purple-800/70">See how your profile matches this job and get actionable tips to stand out.</p>
          )}
        </div>
      )}

      {job.tags?.length > 0 && (
        <div className="mt-8">
          <h3 className="text-sm font-semibold mb-3">Skills &amp; Tags</h3>
          <div className="flex flex-wrap gap-2">
            {job.tags.map((t) => <span key={t} className="text-xs bg-black/5 px-2.5 py-1 rounded-full">{t}</span>)}
          </div>
        </div>
      )}

      </div>

      <aside className="mt-8 lg:mt-0 lg:sticky lg:top-24 space-y-4">
        <div className="rounded-2xl border border-black/10 bg-white p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black/40 mb-4">Job details</h2>
          <dl className="space-y-4 text-sm">
            {job.employment_type && (
              <div className="flex items-start gap-2.5">
                <Briefcase className="w-4 h-4 text-black/30 mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-black/40">Employment type</dt>
                  <dd className="font-medium">{EMP_LABELS[job.employment_type]}</dd>
                </div>
              </div>
            )}
            {(job.location_type || job.location_text || job.locations?.length > 0) && (
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-black/30 mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-black/40">Location</dt>
                  <dd className="font-medium">
                    {[LOC_LABELS[job.location_type], job.location_text].filter(Boolean).join(" · ") || "Multiple locations"}
                  </dd>
                  {job.locations?.length > 0 && (
                    <div className="text-xs text-black/50 mt-1 space-y-0.5">
                      {job.locations.map((loc, i) => (
                        <span key={i} className="block">{[loc.city, loc.state, loc.country].filter(Boolean).join(", ")}</span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
            {formatJobPay(job) && (
              <div className="flex items-start gap-2.5">
                <DollarSign className="w-4 h-4 text-black/30 mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-black/40">Compensation</dt>
                  <dd className="font-medium">
                    {formatJobPay(job)}
                  </dd>
                </div>
              </div>
            )}
            {(job.job_function || job.organization_type) && (
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-black/30 mt-0.5 shrink-0" />
                <div>
                  <dt className="text-xs text-black/40">Category</dt>
                  <dd className="font-medium">{[job.job_function, job.organization_type].filter(Boolean).join(" · ")}</dd>
                </div>
              </div>
            )}
            {job.published_at && (
              <div className="pt-3 border-t border-black/5">
                <dt className="text-xs text-black/40">Posted</dt>
                <dd className="font-medium">{moment(job.published_at).fromNow()}</dd>
              </div>
            )}
          </dl>
        </div>
      </aside>
      </div>

      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-black/10 flex items-center justify-between">
              <h2 className="text-xl font-bold">{applied ? "Application Submitted" : `Apply for ${job.title}`}</h2>
              <button onClick={() => { setShowApplyModal(false); if(applied) setApplied(false); }} className="text-black/50 hover:text-black">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {applied ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-green-200">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">You're all set!</h3>
                  <p className="text-slate-500 mb-8">Your application has been securely sent to {job.org_name}. They will review your resume and cover letter.</p>
                  <div className="flex gap-3 justify-center">
                    <Button variant="outline" onClick={() => { setShowApplyModal(false); setApplied(false); }}>Close</Button>
                    <Link to="/Jobs">
                      <Button className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90">Browse More Jobs</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="mb-6 bg-[#144fd9]/5 border border-[#144fd9]/20 rounded-xl p-4">
                    <p className="text-sm text-[#144fd9]">
                      <strong>Reminder:</strong> Employers can view your platform profile. Make sure your <Link to={createPageUrl("UserDashboard")} className="underline font-semibold">full profile</Link> is filled out and up to date before applying!
                    </p>
                  </div>
                  <form onSubmit={submitApplication} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name *</Label>
                    <Input 
                      value={applyForm.candidate_name} 
                      onChange={e => setApplyForm({...applyForm, candidate_name: e.target.value})} 
                      className="mt-1" 
                      required 
                    />
                  </div>
                  
                  <div>
                    <Label>Email *</Label>
                    <Input 
                      type="email"
                      value={applyForm.candidate_email} 
                      onChange={e => setApplyForm({...applyForm, candidate_email: e.target.value})} 
                      className="mt-1" 
                      required 
                    />
                  </div>
                </div>

                <div>
                  <Label>Phone Number</Label>
                  <Input 
                    type="tel"
                    value={applyForm.candidate_phone} 
                    onChange={e => setApplyForm({...applyForm, candidate_phone: e.target.value})} 
                    className="mt-1" 
                  />
                </div>
                
                <div>
                  <Label>Resume / CV *</Label>
                  <div className="mt-1 flex items-center gap-3">
                    <label className="cursor-pointer px-4 py-2 border border-[#144fd9]/30 bg-[#144fd9]/5 rounded-lg text-sm font-medium text-[#144fd9] hover:bg-[#144fd9]/10 transition-colors flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      {uploadingResume ? "Uploading Securely..." : applyForm.resume_url ? "Replace File" : "Upload File"}
                      <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
                    </label>
                    {applyForm.resume_url && (
                      <div className="flex items-center gap-1 text-sm font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-lg border border-green-200">
                        <Check className="w-4 h-4" /> Uploaded Securely
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-black/40 mt-2 leading-relaxed">
                    Resumes are stored securely and only shared with the employer. PDF or Word doc (Max 5MB).
                  </p>
                </div>

                <div>
                  <Label>Cover Letter / Note</Label>
                  <Textarea 
                    value={applyForm.cover_letter} 
                    onChange={e => setApplyForm({...applyForm, cover_letter: e.target.value})} 
                    className="mt-1" 
                    rows={5}
                    placeholder="Tell the employer why you're a great fit..."
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => setShowApplyModal(false)}>Cancel</Button>
                  <Button type="submit" className="bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">Submit Application</Button>
                </div>
              </form>
              </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}