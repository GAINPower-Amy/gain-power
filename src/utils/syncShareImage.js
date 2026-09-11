// Sync helpers: generate a branded share image, upload it, and store the URL.
import { base44 } from "@/api/base44Client";
import { generateShareImageBlob } from "./generateShareImage";

async function uploadBlob(blob, filename = "share.png") {
  const file = new File([blob], filename, { type: "image/png" });
  const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
  return file_url;
}

export async function generateAndUpload(opts) {
  const blob = await generateShareImageBlob(opts);
  return uploadBlob(blob);
}

export async function syncOrgShareImage(org) {
  const url = await generateAndUpload({
    title: org.org_name || "Organization",
    subtitle: org.tagline || org.primary_location || "GAIN Power Directory",
    logoUrl: org.logo,
    backgroundUrl: org.cover_image
  });
  await base44.entities.Organization.update(org.id, { share_image: url });
  return url;
}

export async function syncJobShareImage(job) {
  let logoUrl = job.org_logo || null;
  let backgroundUrl = null;
  if (job.org_id) {
    try {
      const org = await base44.entities.Organization.get(job.org_id);
      logoUrl = logoUrl || org.logo || null;
      backgroundUrl = org.cover_image || null;
    } catch (e) {
      /* fall back to cached fields */
    }
  }
  const url = await generateAndUpload({
    title: job.title || "Job",
    subtitle: job.org_name || "GAIN Power Jobs",
    logoUrl,
    backgroundUrl
  });
  await base44.entities.Job.update(job.id, { share_image: url });
  return url;
}

export async function syncPostShareImage(post) {
  const url = await generateAndUpload({
    title: post.title || "Article",
    subtitle: post.org_name || "GAIN Power",
    backgroundUrl: post.featured_image
  });
  await base44.entities.Post.update(post.id, { share_image: url });
  return url;
}

export async function syncMemberShareImage(profile) {
  const url = await generateAndUpload({
    title: profile.full_name || "Member",
    subtitle: profile.current_title || profile.industry || "GAIN Power Member",
    backgroundUrl: profile.headshot
  });
  await base44.entities.MemberProfile.update(profile.id, { share_image: url });
  return url;
}

// Directory list pages — static branded images, no record to update.
// Returns the public URL for the admin to wire into OG meta.
export async function syncDirectoryShareImage(label, subtitle) {
  return generateAndUpload({
    title: label,
    subtitle,
    footerLabel: "GAINPOWER.ORG"
  });
}

export const DIRECTORY_PAGES = [
  {
    slug: "directory",
    label: "Organizations Directory",
    subtitle: "Browse the pro-democracy ecosystem"
  },
  {
    slug: "consultants",
    label: "Consultants & Vendors",
    subtitle: "Trusted political service providers"
  },
  {
    slug: "nonprofits",
    label: "Nonprofits, PACs & Committees",
    subtitle: "Advocacy and electoral organizations"
  },
  {
    slug: "campaigns",
    label: "Candidate Campaigns",
    subtitle: "Campaigns hiring across the country"
  },
  {
    slug: "people",
    label: "People Network",
    subtitle: "Connect with pro-democracy professionals"
  },
  {
    slug: "jobs",
    label: "Jobs & Careers",
    subtitle: "Find your next role in democracy"
  }
];