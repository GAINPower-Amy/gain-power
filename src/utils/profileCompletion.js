export function calculateProfileCompletion(profile) {
  if (!profile) return { score: 0, missing: [] };
  let score = 0;
  const missing = [];

  if (profile.full_name && profile.full_name.trim()) score += 5;
  else missing.push({ label: "Add your full name", points: 5, field: "full_name" });

  if (profile.headshot && profile.headshot.trim()) score += 15;
  else missing.push({ label: "Add a headshot", points: 15, field: "headshot" });

  if (profile.bio && profile.bio.trim()) score += 15;
  else missing.push({ label: "Write a bio", points: 15, field: "bio" });

  if (profile.current_title && profile.current_title.trim()) score += 10;
  else missing.push({ label: "Add your current title", points: 10, field: "current_title" });

  if (profile.current_employer && profile.current_employer.trim()) score += 10;
  else missing.push({ label: "Add your current employer", points: 10, field: "current_employer" });

  if (profile.location && profile.location.trim()) score += 5;
  else missing.push({ label: "Add your location", points: 5, field: "location" });

  if (profile.linkedin_url && profile.linkedin_url.trim()) score += 10;
  else missing.push({ label: "Add your LinkedIn URL", points: 10, field: "linkedin_url" });

  if (profile.skills && profile.skills.length > 0) score += 10;
  else missing.push({ label: "Add your skills", points: 10, field: "skills" });

  if (profile.political_skills && profile.political_skills.length > 0) score += 10;
  else missing.push({ label: "Add your political skills", points: 10, field: "political_skills" });

  if (profile.here_to && profile.here_to.length > 0) score += 5;
  else missing.push({ label: "Select what you're here to do", points: 5, field: "here_to" });

  const hasValues = profile.values_pro_democracy || profile.values_reproductive_freedom || profile.values_union_friendly || profile.values_climate_action || profile.values_racial_justice || profile.values_gender_equity;
  if (hasValues) score += 5;
  else missing.push({ label: "Select your values alignment", points: 5, field: "values" });

  return { score, missing };
}