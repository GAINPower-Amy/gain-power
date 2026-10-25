import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Sparkles, Clock, Tag } from "lucide-react";
import EventCard from "@/components/shared/EventCard";
import { format } from "date-fns";

export default function PersonalizedFeed() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: profiles = [] } = useQuery({
    queryKey: ["member-profile", user?.id],
    queryFn: async () => {
      const r = await base44.functions.invoke('getMyMemberProfile', {});
      const p = (r?.data || r)?.profile;
      return p ? [p] : [];
    },
    enabled: !!user
  });

  const { data: follows = [] } = useQuery({
    queryKey: ["org-follows", user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ user_email: user.email }),
    enabled: !!user
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["feed-posts"],
    queryFn: () => base44.entities.Post.filter({ status: "published" }, "-published_at", 100),
    enabled: !!user
  });

  const { data: events = [] } = useQuery({
    queryKey: ["feed-events"],
    queryFn: () => base44.entities.Event.filter({ status: "published" }, "-created_date", 100),
    enabled: !!user
  });

  const { data: articles = [] } = useQuery({
    queryKey: ["feed-articles"],
    queryFn: () => base44.entities.ThoughtLeadership.filter({ status: "published" }, "-published_at", 100),
    enabled: !!user
  });

  const myProfile = profiles[0];
  const userSkills = myProfile?.skills || [];
  const followedOrgIds = follows.map(f => f.org_id);

  const feedItems = useMemo(() => {
    if (!user) return [];

    let items = [];

    posts.forEach(post => {
      let score = 0;
      let reasons = [];
      if (followedOrgIds.includes(post.org_id)) {
        score += 10;
        reasons.push("From a followed organization");
      }
      const postTags = post.tags || [];
      const matchingSkills = userSkills.filter(s => 
        postTags.some(t => t.toLowerCase() === s.toLowerCase()) || 
        post.title.toLowerCase().includes(s.toLowerCase())
      );
      if (matchingSkills.length > 0) {
        score += matchingSkills.length * 5;
        reasons.push(`Matches your skills: ${matchingSkills.slice(0, 2).join(', ')}`);
      }
      
      if (score > 0) {
        items.push({
          type: 'post',
          item: post,
          score,
          reasons,
          date: new Date(post.published_at || post.created_date).getTime()
        });
      }
    });

    events.forEach(event => {
      let score = 0;
      let reasons = [];
      if (followedOrgIds.includes(event.org_id)) {
        score += 10;
        reasons.push("From a followed organization");
      }
      const eventTags = event.tags || [];
      const matchingSkills = userSkills.filter(s => 
        eventTags.some(t => t.toLowerCase() === s.toLowerCase()) || 
        (event.title && event.title.toLowerCase().includes(s.toLowerCase()))
      );
      if (matchingSkills.length > 0) {
        score += matchingSkills.length * 5;
        reasons.push(`Matches your skills: ${matchingSkills.slice(0, 2).join(', ')}`);
      }
      
      if (score > 0) {
        items.push({
          type: 'event',
          item: event,
          score,
          reasons,
          date: new Date(event.start_datetime || event.created_date).getTime()
        });
      }
    });

    articles.forEach(article => {
      let score = 0;
      let reasons = [];
      const articleTags = article.tags || [];
      const matchingSkills = userSkills.filter(s => 
        articleTags.some(t => t.toLowerCase() === s.toLowerCase()) || 
        (article.title && article.title.toLowerCase().includes(s.toLowerCase())) ||
        (article.category && article.category.toLowerCase() === s.toLowerCase())
      );
      if (matchingSkills.length > 0) {
        score += matchingSkills.length * 5;
        reasons.push(`Matches your interests: ${matchingSkills.slice(0, 2).join(', ')}`);
      }
      
      if (score > 0) {
        items.push({
          type: 'article',
          item: article,
          score,
          reasons,
          date: new Date(article.published_at || article.created_date).getTime()
        });
      }
    });

    return items.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.date - a.date;
    });

  }, [posts, events, articles, userSkills, followedOrgIds, user]);

  if (!user) return <div className="py-24 text-center">Please log in to view your personalized feed.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#12ccf7] to-[#144fd9] flex items-center justify-center text-white">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">For You</h1>
          <p className="text-black/50">Personalized content based on your interests and followed organizations.</p>
        </div>
      </div>

      {feedItems.length === 0 ? (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-12 text-center">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-black/20" />
          <h3 className="text-lg font-bold mb-2">No recommendations yet</h3>
          <p className="text-black/50 max-w-md mx-auto mb-6">
            We need to know more about what you like! Follow organizations or add more skills to your profile to get personalized recommendations here.
          </p>
          <div className="flex gap-4 justify-center">
            <Link to="/democracydirectories" className="bg-black text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-black/80">
              Browse Organizations
            </Link>
            <Link to="/UserDashboard" className="bg-black/5 text-black px-6 py-2 rounded-full font-medium text-sm hover:bg-black/10">
              Update Profile
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {feedItems.map((feedItem, idx) => (
            <div key={`${feedItem.type}-${feedItem.item.id}-${idx}`} className="bg-white border border-black/10 rounded-2xl overflow-hidden hover:shadow-md transition-all">
              <div className="bg-slate-50 px-5 py-2.5 border-b border-black/5 flex items-center gap-2 text-xs font-semibold text-black/60">
                <Sparkles className="w-3.5 h-3.5 text-[#144fd9]" />
                {feedItem.reasons[0]}
              </div>
              
              <div className="p-5">
                {feedItem.type === 'event' && (
                  <EventCard event={feedItem.item} />
                )}
                
                {feedItem.type === 'post' && (
                  <div className="flex flex-col sm:flex-row gap-5">
                    {feedItem.item.featured_image && (
                      <img src={feedItem.item.featured_image} alt={feedItem.item.title} className="w-full sm:w-48 h-32 object-cover rounded-xl shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#144fd9] bg-[#144fd9]/10 px-2 py-0.5 rounded-full">
                          Post
                        </span>
                        <span className="text-xs text-black/40 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {feedItem.item.published_at || feedItem.item.created_date ? format(new Date(feedItem.item.published_at || feedItem.item.created_date), 'MMM d, yyyy') : ''}
                        </span>
                      </div>
                      <Link to={`/PostDetail?id=${feedItem.item.id}`} className="text-xl font-bold hover:text-[#144fd9] transition-colors line-clamp-2 mb-2">
                        {feedItem.item.title}
                      </Link>
                      <p className="text-sm text-black/60 mb-3">By {feedItem.item.org_name || feedItem.item.author_name}</p>
                      {feedItem.item.tags && feedItem.item.tags.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
                          {feedItem.item.tags.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] bg-black/5 px-2 py-1 rounded-full flex items-center gap-1">
                              <Tag className="w-3 h-3" /> {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {feedItem.type === 'article' && (
                  <div className="flex flex-col sm:flex-row gap-5">
                    {feedItem.item.featured_image && (
                      <img src={feedItem.item.featured_image} alt={feedItem.item.title} className="w-full sm:w-48 h-32 object-cover rounded-xl shrink-0" />
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#eb00b0] bg-[#eb00b0]/10 px-2 py-0.5 rounded-full">
                          Article
                        </span>
                        <span className="text-xs text-black/40 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {feedItem.item.published_at || feedItem.item.created_date ? format(new Date(feedItem.item.published_at || feedItem.item.created_date), 'MMM d, yyyy') : ''}
                        </span>
                      </div>
                      <Link to={`/ThoughtLeadershipDetail?id=${feedItem.item.id}`} className="text-xl font-bold hover:text-[#eb00b0] transition-colors line-clamp-2 mb-2">
                        {feedItem.item.title}
                      </Link>
                      <p className="text-sm text-black/60 line-clamp-2 mb-3">{feedItem.item.excerpt}</p>
                      <div className="flex items-center gap-2 text-xs text-black/50">
                        {feedItem.item.author_headshot && (
                          <img src={feedItem.item.author_headshot} className="w-5 h-5 rounded-full" alt={feedItem.item.author_name} />
                        )}
                        <span>{feedItem.item.author_name}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}