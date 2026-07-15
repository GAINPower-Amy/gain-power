import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ArrowRight, Users, Calendar, MessageSquare, Sparkles, Heart, Zap } from 'lucide-react';

export default function CommunityHub() {
  const { data: featuredMembers = [], isLoading: loadingMembers } = useQuery({
    queryKey: ['communityHubMembers'],
    queryFn: () => base44.entities.MemberProfile.filter({ status: 'approved' }, '-created_date', 6)
  });

  const { data: upcomingEvents = [], isLoading: loadingEvents } = useQuery({
    queryKey: ['communityHubEvents'],
    queryFn: () => base44.entities.Event.filter({ status: 'published' }, 'start_time', 3)
  });

  const communityTools = [
    { icon: Users, title: 'Find People', desc: 'Search and connect with progressive professionals', path: '/People', color: 'text-[#144fd9] bg-[#144fd9]/10' },
    { icon: Calendar, title: 'Events', desc: 'Discover networking, training, and campaign events', path: '/Events', color: 'text-[#12ccf7] bg-[#12ccf7]/10' },
    { icon: MessageSquare, title: 'Activity Feed', desc: 'See what your network is talking about', path: '/ActivityFeed', color: 'text-[#eb00b0] bg-[#eb00b0]/10' },
    { icon: Sparkles, title: 'Ecosystem Map', desc: 'Visualize the progressive ecosystem', path: '/EcosystemMap', color: 'text-[#8ec800] bg-[#bffa30]/20' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#144fd9] via-[#144fd9] to-[#12ccf7] text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1517048676732-d65bc937f952?w=1200&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-6">Community & Networking</span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase leading-none mb-6">Connect with the Movement</h1>
            <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-2xl">Join 10,000+ progressive professionals — organizers, strategists, communicators, and leaders building a better democracy together.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/Join"><Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8">Join the Network</Button></Link>
              <Link to="/People"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">Browse Members</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Community Tools */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tight">Explore the Community</h2>
          <p className="text-sm text-black/50 mt-1">Connect, discover, and engage with fellow progressives</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {communityTools.map((tool) => (
            <Link key={tool.title} to={tool.path} className="group p-6 bg-white border border-black/10 rounded-2xl hover:border-[#144fd9] hover:shadow-lg transition-all">
              <div className={`w-12 h-12 rounded-xl ${tool.color} flex items-center justify-center mb-4`}>
                <tool.icon className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-black group-hover:text-[#144fd9] transition-colors mb-1">{tool.title}</h3>
              <p className="text-sm text-black/50">{tool.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Members */}
      <section className="bg-black/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">New Members</h2>
              <p className="text-sm text-black/50 mt-1">Recent additions to the GAIN Power community</p>
            </div>
            <Link to="/People"><Button variant="outline" className="!rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {loadingMembers ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-40 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : featuredMembers.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredMembers.map((member) => (
                <Link key={member.id} to={`/member/${member.slug || member.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-[#144fd9] hover:shadow-lg transition-all">
                  <div className="flex items-center gap-3 mb-3">
                    {member.headshot ? <img src={member.headshot} alt="" className="w-12 h-12 rounded-full object-cover" /> : <div className="w-12 h-12 rounded-full bg-[#144fd9]/10 flex items-center justify-center"><Users className="w-6 h-6 text-[#144fd9]" /></div>}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-black group-hover:text-[#144fd9] transition-colors line-clamp-1">{member.full_name}</h3>
                      {member.current_title && <p className="text-xs text-black/50 line-clamp-1">{member.current_title}</p>}
                    </div>
                  </div>
                  {member.bio && <p className="text-xs text-black/50 line-clamp-2">{member.bio}</p>}
                  {member.location && <p className="text-xs text-black/40 mt-2">{member.location}</p>}
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-black/40">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No members to display. <Link to="/People" className="text-[#144fd9] font-semibold">Browse all members →</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight">Upcoming Events</h2>
            <p className="text-sm text-black/50 mt-1">Trainings, networking, and community gatherings</p>
          </div>
          <Link to="/Events"><Button variant="outline" className="!rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
        </div>
        {loadingEvents ? (
          <div className="grid sm:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-black/5 rounded-2xl animate-pulse" />)}
          </div>
        ) : upcomingEvents.length > 0 ? (
          <div className="grid sm:grid-cols-3 gap-4">
            {upcomingEvents.map((event) => {
              const eventDate = event.start_time ? new Date(event.start_time) : null;
              return (
                <Link key={event.id} to={`/event/${event.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-[#144fd9] hover:shadow-lg transition-all">
                  {eventDate && (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#144fd9] mb-3">
                      <Calendar className="w-3.5 h-3.5" />
                      {eventDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  )}
                  <h3 className="font-bold text-sm text-black group-hover:text-[#144fd9] transition-colors line-clamp-2 mb-2">{event.title}</h3>
                  <p className="text-xs text-black/50 capitalize">{event.event_type?.replace('_', ' ') || 'Event'}</p>
                  {event.location && <p className="text-xs text-black/40 mt-1">{event.location}</p>}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-black/40">
            <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>No upcoming events. <Link to="/Events" className="text-[#144fd9] font-semibold">Browse all events →</Link></p>
          </div>
        )}
      </section>

      {/* Join CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#144fd9] to-[#12ccf7] rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#bffa30]/20 rounded-full blur-3xl" />
          <div className="relative max-w-xl">
            <Zap className="w-10 h-10 text-[#bffa30] mb-4" />
            <h2 className="text-2xl sm:text-3xl font-black uppercase mb-4">Become a Member</h2>
            <p className="text-white/80 mb-6">Create your profile, connect with peers, access career tools, and join the movement for a stronger democracy.</p>
            <Link to="/Join"><Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8">Join GAIN Power</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}