import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const { event, data } = await req.json();

        if (event.type !== 'create') return Response.json({ ok: true });

        const messageId = event?.entity_id || data?.id;
        if (!messageId) return Response.json({ ok: true, skipped: 'missing_message_id' });
        const message = await base44.asServiceRole.entities.Message.get(messageId).catch(() => null);
        if (!message?.conversation_id || !message?.sender_email) return Response.json({ ok: true, skipped: 'message_not_found' });

        // Get the conversation to find other participants
        const conversations = await base44.asServiceRole.entities.Conversation.filter({ id: message.conversation_id });
        const convo = conversations[0];
        if (!convo?.participant_emails?.length) return Response.json({ ok: true });

        // Notify all participants except the sender
        const recipients = convo.participant_emails.filter((e) => e !== message.sender_email);

        const notificationLink = `/Messages?conversation_id=${message.conversation_id}&message_id=${message.id}`;
        await Promise.all(
            recipients.map(async (email) => {
                const existing = await base44.asServiceRole.entities.Notification.filter({
                    user_email: email,
                    type: 'message',
                    link: notificationLink,
                });
                if (existing.length) return;

                await base44.asServiceRole.entities.Notification.create({
                    user_email: email,
                    type: 'message',
                    title: `New message from ${message.sender_name || message.sender_email}`,
                    message: message.content ? message.content.substring(0, 100) : 'You have a new message.',
                    link: notificationLink,
                    is_read: false,
                });
                
                await base44.asServiceRole.integrations.Core.SendEmail({
                    to: email,
                    from_name: "GAIN Power",
                    subject: `New message from ${message.sender_name || message.sender_email}`,
                    body: `You have received a new message from ${message.sender_name || message.sender_email} on GAIN Power.\n\nMessage preview:\n"${message.content ? message.content.substring(0, 200) : ''}..."\n\nView and reply here: https://gainpower.app${notificationLink}`
                });
            })
        );

        return Response.json({ ok: true, notified: recipients.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});