import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicList } from '@/lib/publicContent';
import { Button } from '@/components/ui/button';
import {
  ArrowRight, Building2, CheckCircle2, Heart, Vote,
  Landmark, Users, Plus, Newspaper, Bot,
} from 'lucide-react';

const orgTypes = [
  { label: 'Government & Public Institutions', icon: Landmark, desc: 'Official offices, agencies, legislative bodies, and public institutions', path: '/democracydirectories/government' },
  { label: 'Businesses, Consultants & Vendors', icon: Building2, desc: 'Firms, freelancers, technology companies, and service providers', path: '/democracydirectories/marketplace' },
  { label: 'Media', icon: Newspaper, desc: 'Journalism, publishers, independent media, and creators', path: '/DirectoryMedia' },
  { label: 'Nonprofits & Advocacy', icon: Heart, desc: '501(c)(3) and 501(c)(4) organizations fighting for progressive causes', path: '/democracydirectories/nonprofits' },
  { label: 'PACs & Super PACs', icon: Vote, desc: 'Political action committees supporting progressive candidates and issues', path: '/democracydirectories/political' },
  { label: 'Candidate Campaigns', icon: Users, desc: 'Democratic and progressive campaigns at every level', path: '/DirectoryCampaigns' },
  { label: 'Party Committees', icon: Landmark, desc: 'Democratic party committees at the national, state, and local level', path: '/democracydirectories/political' },
];

export default function Directory() {
  const { data: featuredOrgs = [], isLoading } = useQuery({
    queryKey: ['directoryFeatured'],
    queryFn: () => publicList('Organization', { featured: true }, '-created_date', 6),
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-white/10 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              Organization Directory
            </span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase leading-none mb-6">
              Discover Pro-Democracy Organizations
            </h1>
            <p className="text-lg sm:text-xl text-white/70 mb-8 max-w-2xl">
              Explore government, political organizations, nonprofits, businesses, and media across the democracy ecosystem.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/democracydirectories/nonprofits"><Button className="bg-white text-black hover:bg-white/90 rounded-full px-8">Browse Nonprofits</Button></Link>
              <Link to="/DirectoryCampaigns"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">Browse Campaigns</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Type */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-start justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-black">Browse by Type</h2>
            <p className="text-sm text-black/50 mt-1">Find organizations by their structure and mission</p>
          </div>
          <div className="flex flex-col items-end gap-3 shrink-0">
            <Link to="/CareerAgent" className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white text-sm font-bold rounded-full hover:bg-black/80 transition-colors">
              <Bot className="w-4 h-4" /> AI Assistant
            </Link>
            <Link
              to="/Apply?intent=org"
              aria-label="Create an organization page"
              className="w-11 h-11 rounded-full bg-[#bffa30] text-black flex items-center justify-center shadow-md hover:bg-[#bffa30]/90 transition-colors"
            >
              <Plus className="w-6 h-6" />
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {orgTypes.map((type) => (
            <Link
              key={type.label}
              to={type.path}
              className="group p-6 bg-white border border-black/10 rounded-2xl hover:border-black hover:shadow-md transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center shrink-0 text-black">
                  <type.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-black">{type.label}</h3>
                  <p className="text-sm text-black/50 mt-1">{type.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Organizations */}
      <section className="bg-black/[0.03] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight text-black">Featured Organizations</h2>
              <p className="text-sm text-black/50 mt-1">Organizations making an impact in the progressive movement</p>
            </div>
            <Link to="/democracydirectories/nonprofits"><Button variant="outline" className="!rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : featuredOrgs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredOrgs.map((org) => (
                <Link key={org.id} to={`/org/${org.slug || org.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-black hover:shadow-md transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    {org.logo ? <img src={org.logo} alt="" className="w-12 h-12 rounded-xl object-contain" /> : <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center"><Building2 className="w-6 h-6 text-black" /></div>}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-black line-clamp-1">{org.org_name}</h3>
                      {org.tagline && <p className="text-xs text-black/50 line-clamp-2 mt-0.5">{org.tagline}</p>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs text-black/50">
                    {org.primary_location && <span className="px-2 py-0.5 bg-black/5 rounded-full">{org.primary_location}</span>}
                    {org.is_verified && <span className="px-2 py-0.5 bg-[#00bf63]/10 text-[#00bf63] rounded-full font-semibold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Verified</span>}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-black/40">
              <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No featured organizations right now. <Link to="/democracydirectories/nonprofits" className="text-black font-semibold underline">Browse all →</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* Create / Claim CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden bg-black rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" />
          <div className="relative max-w-xl">
            <Plus className="w-10 h-10 text-[#bffa30] mb-4" />
            <h2 className="text-2xl sm:text-3xl font-black uppercase mb-4">List Your Organization</h2>
            <p className="text-white/70 mb-6">Get discovered by thousands of progressive professionals, recruits, and partners. Claim your existing profile or create a new one — it's free.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/Apply?intent=org"><Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8">Create Organization Page</Button></Link>
              <Link to="/WhyListYourOrg"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">Learn More</Button></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}