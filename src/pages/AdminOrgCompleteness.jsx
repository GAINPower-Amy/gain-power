import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import {
  Building2, CheckCircle2, Image as ImageIcon, AlignLeft, MapPin,
  Globe, Copy, ExternalLink, Tag, FileText
} from 'lucide-react';

export default function AdminOrgCompleteness() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['admin-org-completeness'],
    queryFn: () => publicList('Organization', {}, '-created_date', 2000),
  });

  const { stats, analyzedOrgs } = useMemo(() => {
    let missingLogo = 0;
    let missingAbout = 0;
    let missingLocation = 0;
    let missingWebsite = 0;
    let missingTagline = 0;
    let missingIssueFocus = 0;

    const analyzed = orgs.map(org => {
      const gaps = [];
      if (!org.logo) { gaps.push('Logo'); missingLogo++; }
      if (!org.about) { gaps.push('About'); missingAbout++; }
      if (!org.primary_location) { gaps.push('Location'); missingLocation++; }
      if (!org.website) { gaps.push('Website'); missingWebsite++; }
      if (!org.tagline) { gaps.push('Tagline'); missingTagline++; }
      if (!org.issue_focus || org.issue_focus.length === 0) { gaps.push('Issue Focus'); missingIssueFocus++; }

      return { ...org, gaps, gapCount: gaps.length };
    }).sort((a, b) => b.gapCount - a.gapCount);

    return {
      stats: {
        total: orgs.length,
        fullyComplete: orgs.length - analyzed.filter(o => o.gapCount > 0).length,
        missingLogo,
        missingAbout,
        missingLocation,
        missingWebsite,
        missingTagline,
        missingIssueFocus,
      },
      analyzedOrgs: analyzed,
    };
  }, [orgs]);

  const filteredOrgs = useMemo(() => {
    if (!searchTerm) return analyzedOrgs;
    const lower = searchTerm.toLowerCase();
    return analyzedOrgs.filter(o =>
      o.org_name?.toLowerCase().includes(lower) ||
      o.contact_email?.toLowerCase().includes(lower)
    );
  }, [analyzedOrgs, searchTerm]);

  const copyEmail = (email) => {
    if (!email) return toast.error('No email on file');
    navigator.clipboard.writeText(email);
    toast.success('Email copied!');
  };

  const gapColors = {
    'Logo':        'bg-red-50 text-red-700 border-red-100',
    'About':       'bg-orange-50 text-orange-700 border-orange-100',
    'Location':    'bg-purple-50 text-purple-700 border-purple-100',
    'Website':     'bg-blue-50 text-blue-700 border-blue-100',
    'Tagline':     'bg-amber-50 text-amber-700 border-amber-100',
    'Issue Focus': 'bg-green-50 text-green-700 border-green-100',
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Org Profile Completeness Report</h1>
          <p className="text-slate-500 mt-1">Identify approved organizations missing key profile information.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <Card className="col-span-2 md:col-span-1">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Building2 className="w-8 h-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Total Orgs</p>
            </CardContent>
          </Card>
          <Card className="col-span-2 md:col-span-1">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold text-slate-900">{stats.fullyComplete}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Fully Complete</p>
            </CardContent>
          </Card>
          <Card className="border-red-100 bg-red-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <ImageIcon className="w-8 h-8 text-red-500 mb-2" />
              <p className="text-2xl font-bold text-red-700">{stats.missingLogo}</p>
              <p className="text-xs text-red-600 uppercase tracking-wider">No Logo</p>
            </CardContent>
          </Card>
          <Card className="border-orange-100 bg-orange-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <AlignLeft className="w-8 h-8 text-orange-500 mb-2" />
              <p className="text-2xl font-bold text-orange-700">{stats.missingAbout}</p>
              <p className="text-xs text-orange-600 uppercase tracking-wider">No About</p>
            </CardContent>
          </Card>
          <Card className="border-purple-100 bg-purple-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <MapPin className="w-8 h-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold text-purple-700">{stats.missingLocation}</p>
              <p className="text-xs text-purple-600 uppercase tracking-wider">No Location</p>
            </CardContent>
          </Card>
          <Card className="border-blue-100 bg-blue-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Globe className="w-8 h-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold text-blue-700">{stats.missingWebsite}</p>
              <p className="text-xs text-blue-600 uppercase tracking-wider">No Website</p>
            </CardContent>
          </Card>
          <Card className="border-amber-100 bg-amber-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <FileText className="w-8 h-8 text-amber-500 mb-2" />
              <p className="text-2xl font-bold text-amber-700">{stats.missingTagline}</p>
              <p className="text-xs text-amber-600 uppercase tracking-wider">No Tagline</p>
            </CardContent>
          </Card>
          <Card className="border-green-100 bg-green-50/30">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Tag className="w-8 h-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold text-green-700">{stats.missingIssueFocus}</p>
              <p className="text-xs text-green-600 uppercase tracking-wider">No Issue Focus</p>
            </CardContent>
          </Card>
        </div>

        {/* Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle>Org Gaps</CardTitle>
              <CardDescription>Organizations needing profile updates</CardDescription>
            </div>
            <div className="w-72">
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">Organization</th>
                    <th className="px-6 py-3 font-medium">Contact Email</th>
                    <th className="px-6 py-3 font-medium">Missing Information</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredOrgs.filter(o => o.gapCount > 0).map(org => (
                    <tr key={org.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {org.logo ? (
                            <img src={org.logo} alt={org.org_name} className="w-8 h-8 rounded object-cover border border-slate-200" />
                          ) : (
                            <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center border border-slate-200">
                              <Building2 className="w-4 h-4 text-slate-400" />
                            </div>
                          )}
                          <div>
                            <Link to={`/org/${org.slug || org.id}`} target="_blank" className="font-medium text-slate-900 hover:text-blue-600 hover:underline">{org.org_name}</Link>
                            <div className="text-xs text-slate-500 mt-0.5 capitalize">{org.org_type?.replace(/_/g, ' ')}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {org.contact_email || <span className="text-slate-300 italic">No email</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {org.gaps.map(gap => (
                            <Badge key={gap} variant="secondary" className={`font-normal border ${gapColors[gap] || 'bg-slate-50 text-slate-700'}`}>
                              {gap}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => copyEmail(org.contact_email)} title="Copy Email">
                            <Copy className="w-4 h-4 text-slate-500" />
                          </Button>
                          <Button variant="ghost" size="icon" asChild title="View Org Profile">
                            <Link to={`/org/${org.slug || org.id}`} target="_blank">
                              <ExternalLink className="w-4 h-4 text-slate-500" />
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredOrgs.filter(o => o.gapCount > 0).length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                        No organizations found with missing information.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}