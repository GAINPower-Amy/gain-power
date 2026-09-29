import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, GraduationCap, Play, Clock, ArrowRight, User, Calendar, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { publicList } from "@/lib/publicContent";
import AdBanner from "@/components/shared/AdBanner";

// Temporarily hidden — will return once content is ready.
// { key: "training-courses", label: "Training Courses", icon: GraduationCap },
// { key: "event-replays", label: "Event Replays", icon: Play },
const TABS = [
  { key: "career-advice", label: "Career Advice", icon: BookOpen },
];

export default function Resources() {
  const [activeTab, setActiveTab] = useState("career-advice");

  const { data: articles = [], isLoading: articlesLoading } = useQuery({
    queryKey: ["resources-thought-leadership"],
    queryFn: () => base44.entities.ThoughtLeadership.filter({ status: "published" }, "-published_at", 50),
    staleTime: 60000,
  });

  const { data: trainings = [], isLoading: trainingsLoading } = useQuery({
    queryKey: ["resources-trainings"],
    queryFn: () => base44.entities.Training.filter({ status: "published" }, "-created_date", 50),
    staleTime: 60000,
  });

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ["resources-event-replays"],
    queryFn: async () => {
      const all = await publicList("Event", { status: "published" }, "-start_time", 100);
      const now = new Date().toISOString();
      return all.filter((e) => e.start_time && e.start_time < now && e.recording_video_url);
    },
    staleTime: 60000,
  });

  const CATEGORY_COLORS = {
    organizing: "bg-amber-50 text-amber-700 border-amber-200",
    tech: "bg-blue-50 text-blue-700 border-blue-200",
    leadership: "bg-purple-50 text-purple-700 border-purple-200",
    fundraising: "bg-emerald-50 text-emerald-700 border-emerald-200",
    field: "bg-orange-50 text-orange-700 border-orange-200",
    strategy: "bg-rose-50 text-rose-700 border-rose-200",
    communications: "bg-cyan-50 text-cyan-700 border-cyan-200",
    general: "bg-slate-50 text-slate-700 border-slate-200",
  };

  const TRAINING_FORMAT_LABELS = {
    video: "Video",
    course: "Course",
    webinar: "Webinar",
    workshop: "Workshop",
    certification: "Certification",
    article: "Article",
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-r from-[#12ccf7] to-[#12ccf7]/80 text-black py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl md:text-4xl font-black mb-2">Resources</h1>
          <p className="text-black/70 max-w-xl">
            Career advice to help you grow in the progressive movement.
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-black/10 bg-white sticky top-[129px] z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex gap-0 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-2 px-5 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    isActive
                      ? "border-[#12ccf7] text-black"
                      : "border-transparent text-black/50 hover:text-black/80"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* ── CAREER ADVICE ── */}
        {activeTab === "career-advice" && (
          <div>
            {articlesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-40 bg-black/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-black/10 rounded-xl">
                <BookOpen className="w-12 h-12 text-black/15 mx-auto" />
                <h3 className="mt-4 text-lg font-bold text-black/50">No articles yet</h3>
                <p className="text-sm text-black/40 mt-1">Check back soon for career advice from progressive leaders.</p>
                <Link to="/SubmitArticle">
                  <Button className="mt-6 bg-[#12ccf7] text-black rounded-full">+ Submit an Article</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {articles.map((article) => (
                  <Link
                    key={article.id}
                    to={`/ThoughtLeadershipDetail?id=${article.id}`}
                    className="group block bg-white border border-black/10 rounded-xl p-5 hover:border-[#12ccf7]/50 hover:shadow-md transition-all"
                  >
                    {article.featured_image && (
                      <img
                        src={article.featured_image}
                        alt=""
                        className="w-full h-40 object-cover rounded-lg mb-4"
                      />
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      {article.category && (
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-medium ${CATEGORY_COLORS[article.category] || CATEGORY_COLORS.general}`}
                        >
                          {article.category}
                        </Badge>
                      )}
                      {article.read_time_minutes && (
                        <span className="text-[10px] text-black/40 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {article.read_time_minutes} min read
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-black group-hover:text-[#12ccf7] transition-colors leading-snug">
                      {article.title}
                    </h3>
                    {article.excerpt && (
                      <p className="text-sm text-black/50 mt-1.5 line-clamp-2">{article.excerpt}</p>
                    )}
                    <div className="flex items-center gap-2 mt-3 text-xs text-black/40">
                      {article.author_headshot && (
                        <img src={article.author_headshot} alt="" className="w-5 h-5 rounded-full object-cover" />
                      )}
                      <span>{article.author_name}</span>
                      {article.author_title && <span>· {article.author_title}</span>}
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Link to full Thought Leadership */}
            {articles.length > 0 && (
              <div className="mt-8 text-center">
                <Link to="/ThoughtLeadership">
                  <Button variant="outline" className="rounded-full text-sm">
                    View all articles <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── TRAINING COURSES ── */}
        {activeTab === "training-courses" && (
          <div>
            {trainingsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-48 bg-black/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : trainings.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-black/10 rounded-xl">
                <GraduationCap className="w-12 h-12 text-black/15 mx-auto" />
                <h3 className="mt-4 text-lg font-bold text-black/50">No training courses yet</h3>
                <p className="text-sm text-black/40 mt-1">Training programs will appear here once published.</p>
                <Link to="/SubmitResource" className="mt-4 inline-block">
                  <Button size="sm" className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full">
                    Submit a Training Resource
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trainings.map((training) => (
                  <div
                    key={training.id}
                    className="bg-white border border-black/10 rounded-xl p-5 hover:border-[#12ccf7]/50 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      {training.format && (
                        <Badge
                          variant="outline"
                          className="text-[10px] font-medium bg-[#12ccf7]/10 text-[#12ccf7] border-[#12ccf7]/20"
                        >
                          {TRAINING_FORMAT_LABELS[training.format] || training.format}
                        </Badge>
                      )}
                      {training.cost_model && (
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-medium ${
                            training.cost_model === "free"
                              ? "bg-green-50 text-green-700 border-green-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {training.cost_model === "free" ? "Free" : training.cost_model === "scholarship_available" ? "Scholarship" : "Paid"}
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-bold text-black mb-1.5 leading-snug">{training.title}</h3>
                    {training.description && (
                      <p className="text-sm text-black/50 line-clamp-2 mb-3 flex-1">{training.description}</p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <div className="text-xs text-black/40">
                        {training.provider && <span>{training.provider}</span>}
                        {training.duration && <span className="ml-2">· {training.duration}</span>}
                      </div>
                      {training.url && (
                        <a
                          href={training.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[#144fd9] hover:underline flex items-center gap-1"
                        >
                          View <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {trainings.length > 0 && (
              <div className="mt-8 text-center">
                <Link to="/SubmitResource">
                  <Button variant="outline" className="rounded-full text-sm">
                    Submit a Training Resource <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ── EVENT REPLAYS ── */}
        {activeTab === "event-replays" && (
          <div>
            {eventsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-44 bg-black/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : events.length === 0 ? (
              <div className="text-center py-20 border-2 border-dashed border-black/10 rounded-xl">
                <Play className="w-12 h-12 text-black/15 mx-auto" />
                <h3 className="mt-4 text-lg font-bold text-black/50">No event replays yet</h3>
                <p className="text-sm text-black/40 mt-1">
                  Recordings from past events will appear here once available.
                </p>
                <Link to="/Events" className="mt-4 inline-block">
                  <Button size="sm" variant="outline" className="rounded-full">
                    Browse Upcoming Events
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="bg-white border border-black/10 rounded-xl overflow-hidden hover:border-[#12ccf7]/50 hover:shadow-md transition-all"
                  >
                    {event.featured_image && (
                      <img
                        src={event.featured_image}
                        alt=""
                        className="w-full h-40 object-cover"
                      />
                    )}
                    <div className="p-5">
                      <h3 className="font-bold text-black mb-1.5 leading-snug">{event.title}</h3>
                      {event.description && (
                        <p className="text-sm text-black/50 line-clamp-2 mb-3">{event.description}</p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-black/40 mb-4">
                        {event.start_time && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {new Date(event.start_time).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        )}
                        {event.org_name && (
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" /> {event.org_name}
                          </span>
                        )}
                      </div>
                      {event.recording_video_url && (
                        <a
                          href={event.recording_video_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#144fd9] hover:underline"
                        >
                          <Play className="w-4 h-4" /> Watch Replay
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {events.length > 0 && (
              <div className="mt-8 text-center">
                <Link to="/Events">
                  <Button variant="outline" className="rounded-full text-sm">
                    Browse all events <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                    </Link>
                    </div>
                    )}
                    </div>
                    )}
                    </div>

                    <div className="max-w-7xl mx-auto px-4 py-6">
                    <AdBanner placement="resources_sidebar" className="h-32" />
                    </div>
                    </div>
                    );
                    }