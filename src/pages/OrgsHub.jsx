import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { Button } from '@/components/ui/button';
import { ArrowRight, Building2, CheckCircle2, Heart, Vote, Landmark, Users, Plus } from 'lucide-react';

export default function OrgsHub() {
  const { data: featuredOrgs = [], isLoading } = useQuery({
    queryKey: ['orgsHubFeatured'],
    queryFn: () => publicList('Organization', { featured: true }, '-created_date', 6)
  });

  const orgTypes = [
    { label: 'Government & Public Institutions', icon: Landmark, desc: 'Official offices, agencies, legislative bodies, and public institutions', path: '/DirectoryGovernment', color: 'text-[#144fd9] bg-[#144fd9]/10' },
    { label: 'Businesses, Consultants & Vendors', icon: Building2, desc: 'Firms, freelancers, technology companies, and service providers', path: '/DirectoryBusinesses', color: 'text-[#12ccf7] bg-[#12ccf7]/10' },
    { label: 'Media', icon: Building2, desc: 'Journalism, publishers, independent media, and creators', path: '/DirectoryMedia', color: 'text-[#00bf63] bg-[#00bf63]/10' },
    { label: 'Nonprofits & Advocacy', icon: Heart, desc: '501(c)(3) and 501(c)(4) organizations fighting for progressive causes', path: '/DirectoryNonprofits', color: 'text-[#eb00b0] bg-[#eb00b0]/10' },
    { label: 'PACs & Super PACs', icon: Vote, desc: 'Political action committees supporting progressive candidates and issues', path: '/DirectoryPolitical', color: 'text-[#144fd9] bg-[#144fd9]/10' },
    { label: 'Candidate Campaigns', icon: Users, desc: 'Democratic and progressive campaigns at every level', path: '/DirectoryCampaigns', color: 'text-[#12ccf7] bg-[#12ccf7]/10' },
    { label: 'Party Committees', icon: Landmark, desc: 'Democratic party committees at the national, state, and local level', path: '/DirectoryPolitical', color: 'text-[#00bf63] bg-[#00bf63]/10' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#eb00b0] via-[#eb00b0] to-[#144fd9] text-white">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1531206736667-89e68805e49a?w=1200&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-6">Organization Directory</span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase leading-none mb-6">Discover Pro-Democracy Organizations</h1>
            <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-2xl">Explore government, political organizations, nonprofits, businesses, and media across the democracy ecosystem.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/DirectoryNonprofits"><Button className="bg-white text-black hover:bg-white/90 rounded-full px-8">Browse Nonprofits</Button></Link>
              <Link to="/DirectoryCampaigns"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">Browse Campaigns</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Browse by Type */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tight">Browse by Type</h2>
          <p className="text-sm text-black/50 mt-1">Find organizations by their structure and mission</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {orgTypes.map((type) => (
            <Link key={type.label} to={type.path} className="group p-6 bg-white border border-black/10 rounded-2xl hover:border-[#eb00b0] hover:shadow-lg transition-all">
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl ${type.color} flex items-center justify-center shrink-0`}>
                  <type.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-black group-hover:text-[#eb00b0] transition-colors">{type.label}</h3>
                  <p className="text-sm text-black/50 mt-1">{type.desc}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Organizations */}
      <section className="bg-black/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Featured Organizations</h2>
              <p className="text-sm text-black/50 mt-1">Organizations making an impact in the progressive movement</p>
            </div>
            <Link to="/DirectoryNonprofits"><Button variant="outline" className="!rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : featuredOrgs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredOrgs.map((org) => (
                <Link key={org.id} to={`/org/${org.slug || org.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-[#eb00b0] hover:shadow-lg transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    {org.logo ? <img src={org.logo} alt="" className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 rounded-xl bg-[#eb00b0]/10 flex items-center justify-center"><Building2 className="w-6 h-6 text-[#eb00b0]" /></div>}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-black group-hover:text-[#eb00b0] transition-colors line-clamp-1">{org.org_name}</h3>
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
              <p>No featured organizations right now. <Link to="/DirectoryNonprofits" className="text-[#eb00b0] font-semibold">Browse all →</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* Create / Claim CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#eb00b0] to-[#144fd9] rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="relative max-w-xl">
            <Plus className="w-10 h-10 text-white mb-4" />
            <h2 className="text-2xl sm:text-3xl font-black uppercase mb-4">List Your Organization</h2>
            <p className="text-white/80 mb-6">Get discovered by thousands of progressive professionals, recruits, and partners. Claim your existing profile or create a new one — it's free.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/Apply?intent=org"><Button className="bg-white text-[#eb00b0] hover:bg-white/90 rounded-full px-8">Create Organization Page</Button></Link>
              <Link to="/WhyListYourOrg"><Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">Learn More</Button></Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}