import React, { useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Building2, AlertCircle, MapPin, Tag, ShieldAlert, Briefcase, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useNavigate } from 'react-router-dom';

const ALL_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
  'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
  'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
  'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY', 'DC'
];

export default function AdminEcosystemGaps() {
  const navigate = useNavigate();

  const { data: orgs = [], isLoading: orgsLoading } = useQuery({
    queryKey: ['admin-directory-orgs'],
    queryFn: () => base44.entities.Organization.filter({ status: 'approved' }, '-created_date', 2000),
  });

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ['admin-directory-members'],
    queryFn: () => base44.entities.MemberProfile.filter({ status: 'approved' }, '-created_date', 2000),
  });

  const isLoading = orgsLoading || membersLoading;

  const { stateStats, issueStats, typeStats, categoryStats, skillStats, stateGaps, issueGaps, typeGaps, categoryGaps, skillGaps, totalOrgs, totalMembers } = useMemo(() => {
    const sStats = {};
    ALL_STATES.forEach(s => sStats[s] = 0);
    const iStats = {};
    const tStats = {};
    const cStats = {};
    const skStats = {};

    let total = 0;
    let memberTotal = 0;

    orgs.forEach(org => {
      total++;
      
      // Process states
      let orgStates = new Set();
      if (org.primary_location) {
        const parts = org.primary_location.split(',');
        if (parts.length > 1) {
          const s = parts[parts.length - 1].trim().toUpperCase();
          if (ALL_STATES.includes(s)) orgStates.add(s);
        }
      }
      if (Array.isArray(org.states_served)) {
        org.states_served.forEach(s => {
          if (ALL_STATES.includes(s)) orgStates.add(s);
        });
      }
      
      orgStates.forEach(s => {
        sStats[s] += 1;
      });

      // Process issues
      if (Array.isArray(org.issue_focus)) {
        org.issue_focus.forEach(issue => {
          const formatted = issue.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
          if (!iStats[formatted]) iStats[formatted] = 0;
          iStats[formatted] += 1;
        });
      }

      // Process org types
      if (org.org_type) {
        const formatted = org.org_type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
        if (!tStats[formatted]) tStats[formatted] = 0;
        tStats[formatted] += 1;
      }

      // Process professional categories (categories)
      if (Array.isArray(org.categories)) {
        org.categories.forEach(cat => {
          if (!cStats[cat]) cStats[cat] = 0;
          cStats[cat] += 1;
        });
      }
    });

    members.forEach(member => {
      memberTotal++;
      if (Array.isArray(member.skills)) {
        member.skills.forEach(skill => {
          if (!skStats[skill]) skStats[skill] = 0;
          skStats[skill] += 1;
        });
      }
    });

    const sArray = Object.entries(sStats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    const iArray = Object.entries(iStats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    const tArray = Object.entries(tStats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    const cArray = Object.entries(cStats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    const skArray = Object.entries(skStats).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);

    // Identify gaps (bottom 20% or lowest counts)
    const sGaps = [...sArray].reverse().slice(0, 10); // Lowest 10 states
    const iGaps = [...iArray].reverse().slice(0, Math.max(5, Math.floor(iArray.length * 0.2)));
    const tGaps = [...tArray].reverse().slice(0, Math.max(5, Math.floor(tArray.length * 0.2)));
    const cGaps = [...cArray].reverse().slice(0, Math.max(5, Math.floor(cArray.length * 0.2)));
    const skGaps = [...skArray].reverse().slice(0, Math.max(5, Math.floor(skArray.length * 0.2)));

    return {
      stateStats: sArray,
      issueStats: iArray,
      typeStats: tArray,
      categoryStats: cArray,
      skillStats: skArray,
      stateGaps: sGaps,
      issueGaps: iGaps,
      typeGaps: tGaps,
      categoryGaps: cGaps,
      skillGaps: skGaps,
      totalOrgs: total,
      totalMembers: memberTotal
    };
  }, [orgs, members]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Ecosystem Gap Report</h1>
            <p className="text-slate-500 mt-1">
              Analyzing directory density across {totalOrgs} verified organizations. 
              <br/><span className="text-amber-600 font-medium">Note: Gaps reflect our current database coverage, not necessarily the actual progressive ecosystem.</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-red-100 bg-red-50/30 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-red-800 flex items-center gap-2 text-lg">
                <MapPin className="w-5 h-5 text-red-600" />
                Critical Geographic Gaps
              </CardTitle>
              <CardDescription className="text-red-600/80">States with the lowest organizational coverage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stateGaps.slice(0, 5).map((stat, i) => (
                  <div key={stat.name} className="flex items-center justify-between bg-white p-3 rounded-lg border border-red-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-red-100 text-red-700 text-xs font-bold">{i + 1}</span>
                      <span className="font-semibold text-slate-900">{stat.name}</span>
                    </div>
                    <span className="text-sm font-medium text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                      {stat.count} {stat.count === 1 ? 'org' : 'orgs'}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-orange-100 bg-orange-50/30 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-orange-800 flex items-center gap-2 text-lg">
                <Tag className="w-5 h-5 text-orange-600" />
                Critical Issue Gaps
              </CardTitle>
              <CardDescription className="text-orange-600/80">Issue areas with the lowest representation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {issueGaps.slice(0, 5).map((stat, i) => (
                  <div key={stat.name} className="flex items-center justify-between bg-white p-3 rounded-lg border border-orange-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">{i + 1}</span>
                      <span className="font-semibold text-slate-900 truncate max-w-[200px]" title={stat.name}>{stat.name}</span>
                    </div>
                    <span className="text-sm font-medium text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full shrink-0">
                      {stat.count} {stat.count === 1 ? 'org' : 'orgs'}
                    </span>
                  </div>
                ))}
                {issueGaps.length === 0 && (
                  <p className="text-sm text-slate-500 italic p-3 text-center">Not enough issue data to identify gaps.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-blue-100 bg-blue-50/30 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-blue-800 flex items-center gap-2 text-lg">
                <Building2 className="w-5 h-5 text-blue-600" />
                Organization Type Gaps
              </CardTitle>
              <CardDescription className="text-blue-600/80">Underrepresented organization types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {typeGaps.slice(0, 5).map((stat, i) => (
                  <div key={stat.name} className="flex items-center justify-between bg-white p-3 rounded-lg border border-blue-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-xs font-bold">{i + 1}</span>
                      <span className="font-semibold text-slate-900 truncate max-w-[200px]" title={stat.name}>{stat.name}</span>
                    </div>
                    <span className="text-sm font-medium text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full shrink-0">
                      {stat.count} {stat.count === 1 ? 'org' : 'orgs'}
                    </span>
                  </div>
                ))}
                {typeGaps.length === 0 && (
                  <p className="text-sm text-slate-500 italic p-3 text-center">Not enough data to identify gaps.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-purple-100 bg-purple-50/30 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-purple-800 flex items-center gap-2 text-lg">
                <Briefcase className="w-5 h-5 text-purple-600" />
                Professional Category Gaps
              </CardTitle>
              <CardDescription className="text-purple-600/80">Underrepresented member skills &amp; categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {skillGaps.slice(0, 5).map((stat, i) => (
                  <div key={stat.name} className="flex items-center justify-between bg-white p-3 rounded-lg border border-purple-100 shadow-sm">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-100 text-purple-700 text-xs font-bold">{i + 1}</span>
                      <span className="font-semibold text-slate-900 truncate max-w-[200px]" title={stat.name}>{stat.name}</span>
                    </div>
                    <span className="text-sm font-medium text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full shrink-0">
                      {stat.count} {stat.count === 1 ? 'member' : 'members'}
                    </span>
                  </div>
                ))}
                {skillGaps.length === 0 && (
                  <p className="text-sm text-slate-500 italic p-3 text-center">Not enough data to identify gaps.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">State Density Distribution</CardTitle>
              <CardDescription>Top 15 states by organization count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stateStats.slice(0, 15)} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                      {stateStats.slice(0, 15).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#144fd9" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Issue Focus Distribution</CardTitle>
              <CardDescription>Top 10 issue areas by organization count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={issueStats.slice(0, 10)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} width={120} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {issueStats.slice(0, 10).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#12ccf7" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Organization Type Distribution</CardTitle>
              <CardDescription>Top 10 organization types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={typeStats.slice(0, 10)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} width={120} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {typeStats.slice(0, 10).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#4ade80" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Professional Category Distribution</CardTitle>
              <CardDescription>Top 10 member skills</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillStats.slice(0, 10)} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#475569' }} width={120} />
                    <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {skillStats.slice(0, 10).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill="#a78bfa" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}