export function calculateProfileScore(profile) {
  let score = 0;
  const missing = [];
  if (!profile) return { score: 0, missing: [] };
  
  if (profile.full_name?.trim()) score += 5; else missing.push({ label: 'Add your full name', pts: 5, field: 'full_name' });
  if (profile.headshot) score += 15; else missing.push({ label: 'Add a headshot', pts: 15, field: 'headshot' });
  if (profile.bio?.trim()) score += 15; else missing.push({ label: 'Write a bio', pts: 15, field: 'bio' });
  if (profile.current_title?.trim()) score += 10; else missing.push({ label: 'Add your current title', pts: 10, field: 'current_title' });
  if (profile.current_employer?.trim()) score += 10; else missing.push({ label: 'Add your current employer', pts: 10, field: 'current_employer' });
  if (profile.location?.trim()) score += 5; else missing.push({ label: 'Add your location', pts: 5, field: 'location' });
  if (profile.linkedin_url?.trim()) score += 10; else missing.push({ label: 'Add your LinkedIn URL', pts: 10, field: 'linkedin_url' });
  if (profile.skills?.length > 0) score += 10; else missing.push({ label: 'Add some skills', pts: 10, field: 'skills' });
  if (profile.political_skills?.length > 0) score += 10; else missing.push({ label: 'Add political skills', pts: 10, field: 'political_skills' });
  if (profile.here_to?.length > 0) score += 5; else missing.push({ label: 'Select what you are here to do', pts: 5, field: 'here_to' });
  
  const hasValues = profile.values_pro_democracy || profile.values_reproductive_freedom || profile.values_union_friendly || profile.values_climate_action || profile.values_racial_justice || profile.values_gender_equity;
  if (hasValues) score += 5; else missing.push({ label: 'Select your values alignment', pts: 5, field: 'values' });

  return { score, missing };
}