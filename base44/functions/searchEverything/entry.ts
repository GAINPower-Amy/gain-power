import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { escapeRegex } from '../../shared/security.ts';

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { q, types } = await req.json();

    if (!q || q.trim().length < 2) {
      return Response.json({ results: {} });
    }

    // Escape the user term before $regex to prevent catastrophic-backtracking
    // (ReDoS) patterns like (a+)+$ from tying up database query capacity.
    const query = escapeRegex(q.trim());
    const searchTypes = types || ['members', 'orgs', 'jobs', 'events', 'posts', 'trainings', 'resources'];
    const results: Record<string, any[]> = {};

    const searchAll = [
      // Members
      searchTypes.includes('members') && base44.asServiceRole.entities.MemberProfile.filter(
        {
          $and: [
            { status: 'approved' },
            { $or: [
              { full_name: { $regex: query, $options: 'i' } },
              { current_title: { $regex: query, $options: 'i' } },
              { current_employer: { $regex: query, $options: 'i' } },
              { location: { $regex: query, $options: 'i' } },
              { skills: { $regex: query, $options: 'i' } },
              { bio: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-created_date', 5
      ).then(members => {
        results.members = members.map(m => ({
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
            { $or: [{ listing_status: 'public' }, { status: 'approved' }] },
            { $or: [
              { org_name: { $regex: query, $options: 'i' } },
              { tagline: { $regex: query, $options: 'i' } },
              { about: { $regex: query, $options: 'i' } },
              { tags: { $regex: query, $options: 'i' } },
              { primary_location: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-created_date', 10
      ).then(orgs => {
        results.orgs = orgs.map(o => ({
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
        {
          $and: [
            { status: 'published' },
            { $or: [
              { title: { $regex: query, $options: 'i' } },
              { org_name: { $regex: query, $options: 'i' } },
              { description: { $regex: query, $options: 'i' } },
              { location_text: { $regex: query, $options: 'i' } },
              { tags: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-published_at', 5
      ).then(jobs => {
        results.jobs = jobs.map(j => ({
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
        {
          $and: [
            { status: 'published' },
            { $or: [
              { title: { $regex: query, $options: 'i' } },
              { description: { $regex: query, $options: 'i' } },
              { location: { $regex: query, $options: 'i' } },
              { event_type: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, 'start_datetime', 5
      ).then(events => {
        results.events = events.map(e => ({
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
        {
          $and: [
            { status: 'published' },
            { $or: [
              { title: { $regex: query, $options: 'i' } },
              { body: { $regex: query, $options: 'i' } },
              { author_name: { $regex: query, $options: 'i' } },
              { tags: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-published_at', 5
      ).then(posts => {
        results.posts = posts.map(p => ({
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
        {
          $and: [
            { status: 'published' },
            { $or: [
              { title: { $regex: query, $options: 'i' } },
              { description: { $regex: query, $options: 'i' } },
              { provider: { $regex: query, $options: 'i' } },
              { tags: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-created_date', 5
      ).then(trainings => {
        results.trainings = trainings.map(t => ({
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
        {
          $and: [
            { status: 'approved' },
            { $or: [
              { title: { $regex: query, $options: 'i' } },
              { description: { $regex: query, $options: 'i' } },
              { creator_name: { $regex: query, $options: 'i' } },
              { category: { $regex: query, $options: 'i' } }
            ]}
          ]
        }, '-created_date', 5
      ).then(resources => {
        results.resources = resources.map(r => ({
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

    const totalHits = Object.values(results).reduce((sum, arr) => sum + (arr?.length || 0), 0);

    return Response.json({ results, totalHits, query: q });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}