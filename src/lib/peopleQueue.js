const emailOf = (value) => String(value || "").trim().toLowerCase();

// One entry per person waiting. The same person can have an application, a profile
// and repeat applications, so they are matched by email and shown once.
export function buildPeopleQueue(applications, pendingProfiles, approvedProfiles = []) {
  const approved = new Set(approvedProfiles.map((p) => emailOf(p.user_email)));
  const people = new Map();
  const entry = (email, id) => {
    const key = email || id;
    if (!people.has(key)) people.set(key, { key, email, application: null, repeats: [], profile: null });
    return people.get(key);
  };

  [...applications]
    .sort((a, b) => b.created_date.localeCompare(a.created_date))
    .forEach((application) => {
      const person = entry(emailOf(application.email), application.id);
      if (person.application) person.repeats.push(application);
      else person.application = application;
    });
  pendingProfiles.forEach((profile) => {
    const person = entry(emailOf(profile.user_email), profile.id);
    if (!person.profile || profile.created_date > person.profile.created_date) person.profile = profile;
  });

  const since = (p) => p.application?.created_date || p.profile.created_date;
  const fast = (p) => (p.application?.tier === "Fast-track" ? 1 : 0);
  return [...people.values()]
    .map((p) => ({ ...p, alreadyMember: approved.has(p.email), since: since(p) }))
    .sort((a, b) => fast(b) - fast(a) || b.since.localeCompare(a.since));
}
