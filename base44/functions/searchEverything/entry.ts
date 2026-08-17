import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { q, types } = await req.json();

    if (!q || q.trim().length < 2) {
      return Response.json({ results: [] });
    }

    const query = q.trim().toLowerCase();
    const searchTypes = types || ['members', 'orgs', 'jobs', 'events', 'posts', 'trainings', 'resources'];
    const results = {};

    const searchAll = [
      // Members
      searchTypes.includes('members') && base44.asServiceRole.entities.MemberProfile.filter(
        { status: 'approved' }, '-created_date', 5
      ).then(members => {
        results.members = members.filter(m =>
          (m.full_name || '').toLowerCase().includes(query) ||
          (m.current_title || '').toLowerCase().includes(query) ||
          (m.current_employer || '').toLowerCase().includes(query) ||
          (m.location || '').toLowerCase().includes(query) ||
          (m.skills || []).some(s => s.toLowerCase().includes(query)) ||
          (m.bio || '').toLowerCase().includes(query)
        ).map(m => ({
          id: m.id,
          title: m.full_name,
          subtitle: `${m.current_title || ''}${m.current_title && m.current_employer ? ' at ' : ''}${m.current_employer || ''}`,
          image: m.headshot,
          type: 'member',
          url: `/profile/${m.slug || m.id}`,
          match: 'profile'
        }));
      }),

      // Organizations
      searchTypes.includes('orgs') && base44.asServiceRole.entities.Organization.filter(
        {
          $and: [
            { status: { $nin: ['archived'] } },
            { listing_status: { $nin: ['archived', 'removed'] } },
            { $or: [{ listing_status: 'public' }, { status: 'approved' }] }
          ]
        }, '-created_date', 10
      ).then(orgs => {
        results.orgs = orgs.filter(o =>
          (o.org_name || '').toLowerCase().includes(query) ||
          (o.tagline || '').toLowerCase().includes(query) ||
          (o.about || '').toLowerCase().includes(query) ||
          (o.tags || []).some(t => t.toLowerCase().includes(query)) ||
          (o.primary_location || '').toLowerCase().includes(query)
        ).map(o => ({
          id: o.id,
          title: o.org_name,
          subtitle: o.tagline || o.org_type || '',
          image: o.logo,
          type: 'org',
          url: `/org/${o.slug || o.id}`,
          match: 'organization'
        }));
      }),

      // Jobs
      searchTypes.includes('jobs') && base44.asServiceRole.entities.Job.filter(
        { status: 'published' }, '-published_at', 5
      ).then(jobs => {
        results.jobs = jobs.filter(j =>
          (j.title || '').toLowerCase().includes(query) ||
          (j.org_name || '').toLowerCase().includes(query) ||
          (j.description || '').toLowerCase().includes(query) ||
          (j.location_text || '').toLowerCase().includes(query) ||
          (j.tags || []).some(t => t.toLowerCase().includes(query))
        ).map(j => ({
          id: j.id,
          title: j.title,
          subtitle: `${j.org_name || ''} · ${j.location_text || ''}`,
          image: j.org_logo,
          type: 'job',
          url: `/job/${j.slug || j.id}`,
          match: 'job'
        }));
      }),

      // Events
      searchTypes.includes('events') && base44.asServiceRole.entities.Event.filter(
        { status: 'published' }, 'start_datetime', 5
      ).then(events => {
        results.events = events.filter(e =>
          (e.title || '').toLowerCase().includes(query) ||
          (e.description || '').toLowerCase().includes(query) ||
          (e.location || '').toLowerCase().includes(query) ||
          (e.event_type || '').toLowerCase().includes(query)
        ).map(e => ({
          id: e.id,
          title: e.title,
          subtitle: e.event_type || '',
          image: e.featured_image,
          type: 'event',
          url: `/event/${e.slug || e.id}`,
          match: 'event'
        }));
      }),

      // Posts
      searchTypes.includes('posts') && base44.asServiceRole.entities.Post.filter(
        { status: 'published' }, '-published_at', 5
      ).then(posts => {
        results.posts = posts.filter(p =>
          (p.title || '').toLowerCase().includes(query) ||
          (p.body || '').toLowerCase().includes(query) ||
          (p.author_name || '').toLowerCase().includes(query) ||
          (p.tags || []).some(t => t.toLowerCase().includes(query))
        ).map(p => ({
          id: p.id,
          title: p.title,
          subtitle: `by ${p.author_name || p.org_name || 'GAIN Power'}`,
          image: p.featured_image,
          type: 'post',
          url: `/post/${p.id}`,
          match: 'post'
        }));
      }),

      // Trainings
      searchTypes.includes('trainings') && base44.asServiceRole.entities.Training.filter(
        { status: 'published' }, '-created_date', 5
      ).then(trainings => {
        results.trainings = trainings.filter(t =>
          (t.title || '').toLowerCase().includes(query) ||
          (t.description || '').toLowerCase().includes(query) ||
          (t.provider || '').toLowerCase().includes(query) ||
          (t.tags || []).some(tg => tg.toLowerCase().includes(query))
        ).map(t => ({
          id: t.id,
          title: t.title,
          subtitle: `by ${t.provider || ''} · ${t.format || ''}`,
          image: t.share_image,
          type: 'training',
          url: `/LearningDashboard`,
          match: 'training'
        }));
      }),

      // Digital Resources
      searchTypes.includes('resources') && base44.asServiceRole.entities.DigitalResource.filter(
        { status: 'approved' }, '-created_date', 5
      ).then(resources => {
        results.resources = resources.filter(r =>
          (r.title || '').toLowerCase().includes(query) ||
          (r.description || '').toLowerCase().includes(query) ||
          (r.creator_name || '').toLowerCase().includes(query) ||
          (r.category || '').toLowerCase().includes(query)
        ).map(r => ({
          id: r.id,
          title: r.title,
          subtitle: `by ${r.creator_name || ''} · ${r.price ? `$${r.price}` : 'Free'}`,
          image: r.cover_image,
          type: 'resource',
          url: `/resource/${r.id}`,
          match: 'resource'
        }));
      }),
    ];

    await Promise.all(searchAll);

    // Build summary
    const totalHits = Object.values(results).reduce((sum, arr) => sum + (arr?.length || 0), 0);

    return Response.json({ results, totalHits, query: q });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});