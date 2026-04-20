import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
} 


export const isIframe = window.self !== window.top;

export const calculateProfileCompletion = (profile) => {
  if (!profile) return { score: 0, missing: [] };
  let score = 0;
  const missing = [];

  if (profile.full_name && profile.full_name.trim()) score += 5;
  else missing.push({ label: "Add your full name", points: 5 });

  if (profile.headshot) score += 15;
  else missing.push({ label: "Add a headshot", points: 15 });

  if (profile.bio && profile.bio.trim()) score += 15;
  else missing.push({ label: "Write a bio", points: 15 });

  if (profile.current_title && profile.current_title.trim()) score += 10;
  else missing.push({ label: "Add your current title", points: 10 });

  if (profile.current_employer && profile.current_employer.trim()) score += 10;
  else missing.push({ label: "Add your current employer", points: 10 });

  if (profile.location && profile.location.trim()) score += 5;
  else missing.push({ label: "Add your location", points: 5 });

  if (profile.linkedin_url && profile.linkedin_url.trim()) score += 10;
  else missing.push({ label: "Add your LinkedIn URL", points: 10 });

  if (profile.skills && profile.skills.length > 0) score += 10;
  else missing.push({ label: "Add your other skills", points: 10 });

  if (profile.political_skills && profile.political_skills.length > 0) score += 10;
  else missing.push({ label: "Add your political skills", points: 10 });

  if (profile.here_to && profile.here_to.length > 0) score += 5;
  else missing.push({ label: "Select what you're here to do", points: 5 });

  const hasValues = profile.values_pro_democracy || profile.values_reproductive_freedom || profile.values_union_friendly || profile.values_climate_action || profile.values_racial_justice || profile.values_gender_equity;
  if (hasValues) score += 5;
  else missing.push({ label: "Select your values alignment", points: 5 });

  return { score, missing };
};