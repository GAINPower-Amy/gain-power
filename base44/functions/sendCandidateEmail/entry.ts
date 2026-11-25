import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { application_id, email_type, template_id } = await req.json();

    if (!application_id || (!email_type && !template_id)) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Fetch the application and organization
    const app = await base44.asServiceRole.entities.JobApplication.get(application_id);
    if (!app) {
      return Response.json({ error: 'Application not found' }, { status: 404 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(app.org_id);
    if (!org) {
      return Response.json({ error: 'Organization not found' }, { status: 404 });
    }

    // Authorize against the caller's permanent GAIN identity, not the current login email.
    if (user.role !== 'admin') {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const identity = identities[0];
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: app.org_id, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: app.org_id, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: app.org_id, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      const isAuthorized = memberships.some((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
      if (!isAuthorized) return Response.json({ error: 'Unauthorized: you do not manage this organization' }, { status: 403 });
    }

    const candidate_email = app.candidate_email;
    if (!candidate_email) {
      return Response.json({ error: 'Candidate email not found' }, { status: 400 });
    }

    const candidate_name = (app.candidate_name || 'Candidate').split(' ')[0]; // Use first name
    const job_title = app.job_title || 'the position';
    const org_name = org.org_name || 'our organization';

    let subject = '';
    let body = '';

    if (template_id) {
      const template = await base44.asServiceRole.entities.EmailTemplate.get(template_id);
      if (!template) {
        return Response.json({ error: 'Template not found' }, { status: 404 });
      }
      
      // Use functions for replacement to avoid issues with special characters like $ in names
      subject = template.subject
        .replace(/{{candidate_name}}/g, () => candidate_name)
        .replace(/{{job_title}}/g, () => job_title)
        .replace(/{{org_name}}/g, () => org_name);
      
      body = template.body
        .replace(/{{candidate_name}}/g, () => escapeHtml(candidate_name))
        .replace(/{{job_title}}/g, () => escapeHtml(job_title))
        .replace(/{{org_name}}/g, () => escapeHtml(org_name));
    } else if (email_type === 'acknowledgement') {
      subject = `Application Received: ${job_title} at ${org_name}`;
      body = `Hi ${escapeHtml(candidate_name)},

Thank you for applying for the ${escapeHtml(job_title)} position at ${escapeHtml(org_name)}. 

We have received your application and our team is currently reviewing your qualifications. If your profile is a strong match for the role, we will reach out to schedule an interview.

Thanks again for your interest in joining our team!

Best regards,
The Team at ${escapeHtml(org_name)}`;
    } else if (email_type === 'interview') {
      subject = `Interview Invitation: ${job_title} at ${org_name}`;
      body = `Hi ${escapeHtml(candidate_name)},

Thank you for applying for the ${escapeHtml(job_title)} position at ${escapeHtml(org_name)}. 

We were very impressed by your background and would love to invite you to an interview to discuss your experience and how it aligns with our needs.

Please let us know your availability over the next few days, or if you have a scheduling link we can use to find a time.

We look forward to speaking with you soon!

Best regards,
The Team at ${escapeHtml(org_name)}`;
    } else if (email_type === 'rejection') {
      subject = `Update regarding your application for ${job_title} at ${org_name}`;
      body = `Hi ${escapeHtml(candidate_name)},

Thank you for taking the time to apply for the ${escapeHtml(job_title)} position at ${escapeHtml(org_name)} and for sharing your background with us.

While we were impressed by your experience, we have decided to move forward with other candidates whose qualifications more closely align with our current needs for this particular role. 

We appreciate your interest in our organization and wish you the best of luck in your job search.

Best regards,
The Team at ${escapeHtml(org_name)}`;
    } else {
      return Response.json({ error: 'Invalid email type' }, { status: 400 });
    }

    // Use the core SendEmail integration
    await base44.asServiceRole.integrations.Core.SendEmail({
      to: candidate_email,
      subject: subject,
      body: body,
      from_name: org_name
    });

    return Response.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error("Error sending email:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});