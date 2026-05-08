import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, UserCheck, Star, Calendar, MapPin, Briefcase, Filter, X, Compass, Target, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import PageMeta from '@/components/shared/PageMeta';

const EXPERTISE_AREAS = [
  "Campaign Management", "Digital Campaigning", "Organizing", "Fundraising",
  "Communications", "Press", "Data & Analytics", "Field", "Political Consulting",
  "Hill Jobs", "State Legislative Jobs", "Advocacy Organizations", "Nonprofit Leadership",
  "Labor Organizing", "Coalition Building", "Operations", "Career Transitions"
];

export default function OfficeHours() {
  const [search, setSearch] = useState("");
  const [selectedExpertise, setSelectedExpertise] = useState([]);
  const [typeFilter, setTypeFilter] = useState("all");
  const [goalFilter, setGoalFilter] = useState("");

  const { data: advisors = [], isLoading } = useQuery({
    queryKey: ["advisors"],
    queryFn: () => base44.entities.AdvisorProfile.filter({ status: "approved" }, "-created_date")
  });

  const toggleExpertise = (area) => {
    setSelectedExpertise(prev => prev.includes(area) ? prev.filter(a => a !== area) : [...prev, area]);
  };

  const filteredAdvisors = advisors.filter(adv => {
    if (typeFilter !== "all" && adv.advisor_type !== typeFilter) return false;
    if (selectedExpertise.length > 0 && !selectedExpertise.some(e => adv.expertise_areas?.includes(e))) return false;
    if (goalFilter) {
      // Simplified goal mapping for MVP
      const goalKeywords = goalFilter.toLowerCase().split(' ');
      const textToSearch = `${adv.bio} ${adv.expertise_areas?.join(' ')} ${adv.session_themes?.join(' ')}`.toLowerCase();
      if (!goalKeywords.some(kw => textToSearch.includes(kw))) return false;
    }
    if (search) {
      const q = search.toLowerCase();
      return (
        adv.full_name?.toLowerCase().includes(q) ||
        adv.title?.toLowerCase().includes(q) ||
        adv.organization?.toLowerCase().includes(q) ||
        adv.bio?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageMeta title="Career Advice & Office Hours" description="Connect with experienced democracy professionals for bounded career advice and professional guidance." />
      
      {/* Hero */}
      <div className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4">GAIN Power Office Hours</h1>
            <p className="text-xl text-slate-300 leading-relaxed mb-8">
              Connect with experienced professionals across the democracy ecosystem for career advice, industry insights, and professional guidance.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button onClick={() => document.getElementById('browse').scrollIntoView({ behavior: 'smooth' })} className="bg-[#12ccf7] text-slate-900 hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 text-lg font-bold">
                Find an Advisor
              </Button>
              <Link to="/AdvisorOnboarding">
                <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 rounded-full px-8 py-6 text-lg font-bold bg-transparent">
                  Become an Advisor
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div id="browse" className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        
        {/* Who Should I Talk To? Guided Flow */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Compass className="w-6 h-6 text-[#144fd9]" />
            <h2 className="text-2xl font-bold text-slate-900">Who should I talk to?</h2>
          </div>
          <p className="text-slate-600 mb-6">Select a goal to discover recommended advisors and resources tailored to your path.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button 
              onClick={() => { setGoalFilter("transitioning into politics"); document.getElementById('advisors-grid').scrollIntoView({behavior: 'smooth'}) }}
              className={`p-5 rounded-2xl border text-left transition-all ${goalFilter === "transitioning into politics" ? "bg-[#144fd9]/5 border-[#144fd9] ring-1 ring-[#144fd9]" : "bg-slate-50 border-slate-200 hover:border-[#144fd9]/50 hover:bg-white"}`}
            >
              <div className="bg-[#12ccf7]/20 w-10 h-10 rounded-full flex items-center justify-center mb-4 text-[#144fd9]">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Transitioning into Politics</h3>
              <p className="text-xs text-slate-500">I want to move from the private sector or a different field into democracy work.</p>
            </button>
            <button 
              onClick={() => { setGoalFilter("manager director leadership"); document.getElementById('advisors-grid').scrollIntoView({behavior: 'smooth'}) }}
              className={`p-5 rounded-2xl border text-left transition-all ${goalFilter === "manager director leadership" ? "bg-[#144fd9]/5 border-[#144fd9] ring-1 ring-[#144fd9]" : "bg-slate-50 border-slate-200 hover:border-[#144fd9]/50 hover:bg-white"}`}
            >
              <div className="bg-[#eb00b0]/20 w-10 h-10 rounded-full flex items-center justify-center mb-4 text-[#eb00b0]">
                <Briefcase className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Stepping into Leadership</h3>
              <p className="text-xs text-slate-500">I'm looking to become a director, manager, or start my own firm.</p>
            </button>
            <button 
              onClick={() => { setGoalFilter("resume portfolio skills"); document.getElementById('advisors-grid').scrollIntoView({behavior: 'smooth'}) }}
              className={`p-5 rounded-2xl border text-left transition-all ${goalFilter === "resume portfolio skills" ? "bg-[#144fd9]/5 border-[#144fd9] ring-1 ring-[#144fd9]" : "bg-slate-50 border-slate-200 hover:border-[#144fd9]/50 hover:bg-white"}`}
            >
              <div className="bg-[#bffa30]/50 w-10 h-10 rounded-full flex items-center justify-center mb-4 text-slate-800">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">Resume & Portfolio Review</h3>
              <p className="text-xs text-slate-500">I need tactical feedback on my materials before I apply to jobs.</p>
            </button>
          </div>
          {goalFilter && (
            <div className="mt-4 flex justify-end">
              <Button variant="ghost" onClick={() => setGoalFilter("")} className="text-slate-500 hover:text-slate-900">
                Clear Selection <X className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </div>

        <div id="advisors-grid" className="flex flex-col lg:flex-row gap-8">
          
          {/* Sidebar Filters */}
          <div className="w-full lg:w-64 shrink-0 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Filter className="w-4 h-4" /> Filters
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Advisor Type</label>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="type" checked={typeFilter === "all"} onChange={() => setTypeFilter("all")} className="accent-[#144fd9]" />
                      All Types
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="type" checked={typeFilter === "free_advice"} onChange={() => setTypeFilter("free_advice")} className="accent-[#144fd9]" />
                      Free Career Advice
                    </label>
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <input type="radio" name="type" checked={typeFilter === "paid_coach"} onChange={() => setTypeFilter("paid_coach")} className="accent-[#144fd9]" />
                      Professional Coaches
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Expertise Areas</label>
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-2">
                    {EXPERTISE_AREAS.map(area => (
                      <label key={area} className="flex items-center gap-2 text-sm cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={selectedExpertise.includes(area)} 
                          onChange={() => toggleExpertise(area)} 
                          className="rounded border-slate-300 text-[#144fd9] focus:ring-[#144fd9]" 
                        />
                        {area}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="mb-6 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <Input 
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, title, organization, or keyword..."
                className="pl-12 py-6 text-lg rounded-2xl bg-white border-slate-200 shadow-sm"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded-full">
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">{filteredAdvisors.length} Advisors Found</h2>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-slate-200 animate-pulse rounded-2xl" />)}
              </div>
            ) : filteredAdvisors.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl">
                <UserCheck className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-slate-900">No advisors found</h3>
                <p className="text-slate-500 mt-2">Try adjusting your filters or search terms.</p>
                <Button variant="outline" onClick={() => { setSearch(""); setSelectedExpertise([]); setTypeFilter("all"); }} className="mt-4">
                  Clear all filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredAdvisors.map(adv => (
                  <Link key={adv.id} to={`/advisor/${adv.id}`} className="block group">
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-md transition-all h-full flex flex-col">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-16 h-16 rounded-full bg-slate-100 shrink-0 overflow-hidden border border-slate-200">
                          {adv.headshot ? (
                            <img src={adv.headshot} alt={adv.full_name} className="w-full h-full object-cover" />
                          ) : (
                            <UserCheck className="w-8 h-8 m-auto mt-4 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-lg text-slate-900 group-hover:text-[#144fd9] transition-colors line-clamp-1">{adv.full_name}</h3>
                            {adv.advisor_type === "paid_coach" ? (
                              <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100 border-none text-[10px] px-1.5 py-0">Pro Coach</Badge>
                            ) : (
                              <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100 border-none text-[10px] px-1.5 py-0">Free Advice</Badge>
                            )}
                            {adv.is_founding_advisor && (
                              <Badge className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-500 hover:to-indigo-500 border-none text-[10px] px-1.5 py-0">Founding</Badge>
                            )}
                            {adv.is_verified && (
                              <Badge className="bg-green-100 text-green-800 hover:bg-green-100 border-none text-[10px] px-1.5 py-0">Verified</Badge>
                            )}
                          </div>
                          <p className="text-sm font-medium text-slate-700 line-clamp-1">{adv.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{adv.organization}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {adv.expertise_areas?.slice(0, 3).map(exp => (
                          <span key={exp} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md">{exp}</span>
                        ))}
                        {adv.expertise_areas?.length > 3 && (
                          <span className="text-[10px] bg-slate-50 text-slate-400 px-2 py-1 rounded-md">+{adv.expertise_areas.length - 3} more</span>
                        )}
                      </div>

                      <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" /> {adv.location || "Remote"}
                        </span>
                        <span className="font-semibold text-[#144fd9] flex items-center gap-1">
                          View Profile & Book <Calendar className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}