import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        const user = await base44.auth.me();
        if (!user) {
            return Response.json({ error: "Unauthorized" }, { status: 401 });
        }
        if (user.role !== "admin") {
            return Response.json({ error: "Forbidden — admin only" }, { status: 403 });
        }
        
        const body = await req.json().catch(() => ({}));
        const { text, linkUrl, organizationUrn } = body;
        
        if (!text) {
            return Response.json({ error: "Missing 'text' parameter" }, { status: 400 });
        }

        const { accessToken } = await base44.asServiceRole.connectors.getConnection("linkedin");
        if (!accessToken) {
            return Response.json({ error: "LinkedIn not connected" }, { status: 400 });
        }

        let authorUrn = organizationUrn;

        // If no organization specified, post as the connected user
        if (!authorUrn) {
            const userRes = await fetch("https://api.linkedin.com/v2/userinfo", {
                headers: { "Authorization": `Bearer ${accessToken}` }
            });
            if (!userRes.ok) {
                const err = await userRes.text();
                return Response.json({ error: "Failed to get userinfo: " + err }, { status: 400 });
            }
            const userData = await userRes.json();
            authorUrn = `urn:li:person:${userData.sub}`;
        }

        const payload = {
            author: authorUrn,
            lifecycleState: "PUBLISHED",
            specificContent: {
                "com.linkedin.ugc.ShareContent": {
                    shareCommentary: { text },
                    shareMediaCategory: linkUrl ? "ARTICLE" : "NONE",
                    media: linkUrl ? [{ status: "READY", originalUrl: linkUrl }] : []
                }
            },
            visibility: {
                "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
            }
        };

        const postRes = await fetch("https://api.linkedin.com/v2/ugcPosts", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Content-Type": "application/json",
                "X-Restli-Protocol-Version": "2.0.0"
            },
            body: JSON.stringify(payload)
        });

        if (!postRes.ok) {
            const err = await postRes.text();
            return Response.json({ error: "Failed to post to LinkedIn: " + err }, { status: 400 });
        }

        const postData = await postRes.json();
        return Response.json({ success: true, post: postData });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});