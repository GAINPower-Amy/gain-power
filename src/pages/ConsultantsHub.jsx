import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { Button } from '@/components/ui/button';
import { ArrowRight, Building2, LayoutGrid, ShoppingCart, CheckCircle2, ArrowUpRight } from 'lucide-react';

export default function ConsultantsHub() {
  const { data: featuredOrgs = [], isLoading } = useQuery({
    queryKey: ['consultantsHubFeatured'],
    queryFn: () => publicList('Organization', { featured: true }, '-created_date', 6)
  });

  const categories = [
    { label: 'Political Consulting', icon: '🏛️', filter: 'political_consulting' },
    { label: 'Tech & Data', icon: '💻', filter: 'tech_data_vendor' },
    { label: 'Creative & Media', icon: '🎨', filter: 'creative_media_vendor' },
    { label: 'Fundraising', icon: '💰', filter: 'fundraising_vendor' },
    { label: 'Field Organizing', icon: '🚪', filter: 'field_organizing_vendor' },
    { label: 'Legal & Compliance', icon: '⚖️', filter: 'legal_compliance_accounting' },
    { label: 'Training & Coaching', icon: '🎓', filter: 'training_coaching' },
    { label: 'Digital Ads', icon: '📣', filter: 'digital_ads' },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#12ccf7] via-[#12ccf7] to-[#144fd9] text-black">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1556761175-b413da4baf72?w=1200&auto=format&fit=crop')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-black/10 backdrop-blur-sm rounded-full text-xs font-bold uppercase tracking-wider mb-6">Consultant & Vendor Directory</span>
            <h1 className="text-4xl sm:text-6xl font-black uppercase leading-none mb-6">Find Trusted Progressive Consultants</h1>
            <p className="text-lg sm:text-xl text-black/80 mb-8 max-w-2xl">Browse vetted vendors, consultants, and service providers who work with Democratic and progressive campaigns, nonprofits, and causes.</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/DirectoryConsultants"><Button className="bg-black text-white hover:bg-black/80 rounded-full px-8">Browse All Consultants</Button></Link>
              <Link to="/ServicesHub"><Button variant="outline" className="bg-white/80 border-black/10 hover:bg-white rounded-full px-8">Browse Services Marketplace</Button></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Category Browse */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-8">
          <h2 className="text-2xl font-black uppercase tracking-tight">Browse by Category</h2>
          <p className="text-sm text-black/50 mt-1">Find the right expertise for your campaign or organization</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link key={cat.label} to={`/DirectoryConsultants?org_type=${cat.filter}`} className="group p-5 bg-white border border-black/10 rounded-2xl hover:border-[#12ccf7] hover:shadow-lg transition-all">
              <div className="text-3xl mb-3">{cat.icon}</div>
              <h3 className="font-bold text-sm text-black group-hover:text-[#12ccf7] transition-colors">{cat.label}</h3>
              <ArrowUpRight className="w-4 h-4 text-black/30 group-hover:text-[#12ccf7] transition-colors mt-2" />
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Consultants */}
      <section className="bg-black/5 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Featured Consultants & Vendors</h2>
              <p className="text-sm text-black/50 mt-1">Top-rated firms and service providers</p>
            </div>
            <Link to="/DirectoryConsultants"><Button variant="outline" className="rounded-full">View All <ArrowRight className="w-4 h-4" /></Button></Link>
          </div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-48 bg-black/5 rounded-2xl animate-pulse" />)}
            </div>
          ) : featuredOrgs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredOrgs.map((org) => (
                <Link key={org.id} to={`/org/${org.slug || org.id}`} className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-[#12ccf7] hover:shadow-lg transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    {org.logo ? <img src={org.logo} alt="" className="w-12 h-12 rounded-xl object-cover" /> : <div className="w-12 h-12 rounded-xl bg-[#12ccf7]/10 flex items-center justify-center"><Building2 className="w-6 h-6 text-[#12ccf7]" /></div>}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-black group-hover:text-[#8ec800] transition-colors line-clamp-1">{org.org_name}</h3>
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
              <p>No featured consultants right now. <Link to="/DirectoryConsultants" className="text-[#12ccf7] font-semibold">Browse all →</Link></p>
            </div>
          )}
        </div>
      </section>

      {/* Services Marketplace Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid md:grid-cols-2 gap-6">
          <Link to="/ServicesHub" className="group relative overflow-hidden bg-gradient-to-br from-slate-900 to-black rounded-3xl p-8 text-white hover:shadow-2xl transition-all">
            <LayoutGrid className="w-10 h-10 text-[#12ccf7] mb-4" />
            <h3 className="text-xl font-black uppercase mb-2">Services Marketplace</h3>
            <p className="text-white/70 text-sm mb-4">Buy ready-made services — graphic design, copywriting, video editing, and more. Fast turnaround, transparent pricing.</p>
            <span className="text-sm font-semibold text-[#bffa30] flex items-center gap-1">Browse Services <ArrowRight className="w-4 h-4 text-[#12ccf7] group-hover:text-[#12ccf7]" /></span>
          </Link>
          <Link to="/GigCreate" className="group relative overflow-hidden bg-gradient-to-br from-[#12ccf7] to-[#144fd9] rounded-3xl p-8 text-white hover:shadow-2xl transition-all">
            <ShoppingCart className="w-10 h-10 text-black mb-4" />
            <h3 className="text-xl font-black uppercase mb-2">Sell on GAIN</h3>
            <p className="text-black/70 text-sm mb-4">Offer your services to the progressive community. Set your prices, manage orders, and get paid.</p>
            <span className="text-sm font-semibold text-black flex items-center gap-1">Start Selling <ArrowRight className="w-4 h-4" /></span>
          </Link>
        </div>
      </section>
    </div>
  );
}