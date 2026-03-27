import React, { useEffect, useState, useRef } from "react";
import { ExternalLink, Twitter, Instagram, RefreshCw } from "lucide-react";

// Bluesky SVG icon
const BlueSkyIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
    <path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.204-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8Z" />
  </svg>
);

function TwitterFeed({ url }) {
  const containerRef = useRef(null);
  const [loaded, setLoaded] = useState(false);

  // Extract handle from URL
  const handle = url?.replace(/https?:\/\/(www\.)?(twitter\.com|x\.com)\//, "").split("/")[0].split("?")[0];

  useEffect(() => {
    if (!handle) return;

    const loadWidget = () => {
      if (window.twttr?.widgets) {
        window.twttr.widgets.createTimeline(
          { sourceType: "profile", screenName: handle },
          containerRef.current,
          { height: 500, chrome: "nofooter noheader", theme: "light", tweetLimit: 5 }
        ).then(() => setLoaded(true));
      }
    };

    if (!window.twttr) {
      const script = document.createElement("script");
      script.src = "https://platform.twitter.com/widgets.js";
      script.async = true;
      script.onload = loadWidget;
      document.head.appendChild(script);
    } else {
      loadWidget();
    }
  }, [handle]);

  if (!handle) return null;

  return (
    <div className="border border-black/10 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-black/8 bg-black/[0.02]">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Twitter className="w-4 h-4 text-[#1da1f2]" /> X / Twitter
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black flex items-center gap-1">
          @{handle} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <div ref={containerRef} className="min-h-[200px] flex items-center justify-center">
        {!loaded && (
          <div className="flex items-center gap-2 text-sm text-black/30 py-8">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading feed...
          </div>
        )}
      </div>
    </div>
  );
}

function BlueskyFeed({ url }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Extract handle from URL like https://bsky.app/profile/handle.bsky.social
  const handle = url?.replace(/https?:\/\/bsky\.app\/profile\//, "").split("/")[0];

  useEffect(() => {
    if (!handle) return;
    setLoading(true);
    fetch(`https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${handle}&limit=6`)
      .then((r) => r.json())
      .then((data) => {
        const items = (data.feed || []).filter((f) => !f.reason).map((f) => f.post);
        setPosts(items);
        setLoading(false);
      })
      .catch(() => { setError(true); setLoading(false); });
  }, [handle]);

  if (!handle) return null;

  return (
    <div className="border border-black/10 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-black/8 bg-black/[0.02]">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <BlueSkyIcon /> Bluesky
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black flex items-center gap-1">
          @{handle} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <div className="divide-y divide-black/6">
        {loading && (
          <div className="flex items-center justify-center gap-2 text-sm text-black/30 py-8">
            <RefreshCw className="w-4 h-4 animate-spin" /> Loading feed...
          </div>
        )}
        {error && (
          <div className="text-center py-8 text-sm text-black/30">
            Could not load feed.{" "}
            <a href={url} target="_blank" rel="noopener noreferrer" className="text-[#0085ff] hover:underline">View on Bluesky →</a>
          </div>
        )}
        {posts.map((post, i) => {
          const text = post.record?.text || "";
          const date = post.record?.createdAt ? new Date(post.record.createdAt).toLocaleDateString() : "";
          const postUrl = `https://bsky.app/profile/${handle}/post/${post.uri?.split("/").pop()}`;
          return (
            <a key={i} href={postUrl} target="_blank" rel="noopener noreferrer" className="flex gap-3 px-4 py-4 hover:bg-black/[0.02] transition-colors block">
              <div className="w-8 h-8 rounded-full bg-[#0085ff]/10 flex items-center justify-center shrink-0 mt-0.5">
                <BlueSkyIcon />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-black/80 leading-relaxed whitespace-pre-line line-clamp-4">{text}</p>
                {post.embed?.images?.length > 0 && (
                  <img src={post.embed.images[0].thumb} alt="" className="mt-2 rounded-lg max-h-40 object-cover" />
                )}
                <p className="text-xs text-black/30 mt-1.5">{date} · {post.likeCount || 0} likes</p>
              </div>
            </a>
          );
        })}
        {!loading && !error && posts.length === 0 && (
          <p className="text-center py-8 text-sm text-black/30">No posts found.</p>
        )}
      </div>
    </div>
  );
}

function InstagramCard({ url }) {
  const handle = url?.replace(/https?:\/\/(www\.)?instagram\.com\//, "").split("/")[0].split("?")[0];
  return (
    <div className="border border-black/10 rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-black/8 bg-black/[0.02]">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Instagram className="w-4 h-4 text-[#e1306c]" /> Instagram
        </div>
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black flex items-center gap-1">
          @{handle} <ExternalLink className="w-3 h-3" />
        </a>
      </div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 px-6 py-6 hover:bg-black/[0.02] transition-colors"
      >
        <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#f09433] via-[#e1306c] to-[#833ab4] flex items-center justify-center text-white text-xl font-bold shrink-0">
          {handle?.[0]?.toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-sm">@{handle}</p>
          <p className="text-xs text-black/40 mt-0.5">View profile on Instagram</p>
          <span className="inline-flex items-center gap-1 mt-2 text-xs text-[#e1306c] font-medium">
            Follow on Instagram <ExternalLink className="w-3 h-3" />
          </span>
        </div>
      </a>
    </div>
  );
}

export default function SocialFeedTab({ org }) {
  const hasSocials = org.social_twitter || org.social_instagram || org.social_bluesky;

  if (!hasSocials) {
    return (
      <div className="text-center py-16 text-black/30">
        <p>No social profiles linked yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 py-8">
      {org.social_twitter && <TwitterFeed url={org.social_twitter} />}
      {org.social_bluesky && <BlueskyFeed url={org.social_bluesky} />}
      {org.social_instagram && <InstagramCard url={org.social_instagram} />}
    </div>
  );
}