import React, { useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, Copy, ExternalLink, Image as ImageIcon, AlignLeft, MapPin, Briefcase, CheckCircle2, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

export default function AdminProfileCompleteness() {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['admin-directory-completeness'],
    queryFn: () => base44.entities.MemberProfile.filter({}, '-created_date', 2000),
  });

  const { stats, analyzedMembers } = useMemo(() => {
    let missingHeadshot = 0;
    let missingBio = 0;
    let missingLocation = 0;
    let missingSkills = 0;
    let missingCurrentRole = 0;

    const analyzed = members.map(member => {
      const gaps = [];
      if (!member.headshot) { gaps.push('Headshot'); missingHeadshot++; }
      if (!member.bio) { gaps.push('Bio'); missingBio++; }
      if (!member.location) { gaps.push('Location'); missingLocation++; }
      if (!member.skills || member.skills.length === 0) { gaps.push('Skills'); missingSkills++; }
      if (!member.current_title && !member.current_employer) { gaps.push('Current Role'); missingCurrentRole++; }

      return {
        ...member,
        gaps,
        gapCount: gaps.length
      };
    }).sort((a, b) => b.gapCount - a.gapCount);

    return {
      stats: {
        total: members.length,
        missingHeadshot,
        missingBio,
        missingLocation,
        missingSkills,
        missingCurrentRole,
        fullyComplete: members.length - analyzed.filter(m => m.gapCount > 0).length
      },
      analyzedMembers: analyzed
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    if (!searchTerm) return analyzedMembers;
    const lower = searchTerm.toLowerCase();
    return analyzedMembers.filter(m => 
      m.full_name?.toLowerCase().includes(lower) || 
      m.user_email?.toLowerCase().includes(lower)
    );
  }, [analyzedMembers, searchTerm]);

  const copyEmail = (email) => {
    navigator.clipboard.writeText(email);
    toast.success('Email copied to clipboard');
  };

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
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Profile Completeness Report</h1>
          <p className="text-slate-500 mt-1">Identify directory members missing key profile information.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4 flex flex-col items-center text-center">
              <UserCircle className="w-8 h-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Total Members</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex flex-col items-center text-center">
              <CheckCircle2 className="w-8 h-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold text-slate-900">{stats.fullyComplete}</p>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Fully Complete</p>
            </CardContent>
          </Card>
          <Card className="border-red-100 bg-red-50/30 shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <ImageIcon className="w-8 h-8 text-red-500 mb-2" />
              <p className="text-2xl font-bold text-red-700">{stats.missingHeadshot}</p>
              <p className="text-xs text-red-600 uppercase tracking-wider">No Headshot</p>
            </CardContent>
          </Card>
          <Card className="border-orange-100 bg-orange-50/30 shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <AlignLeft className="w-8 h-8 text-orange-500 mb-2" />
              <p className="text-2xl font-bold text-orange-700">{stats.missingBio}</p>
              <p className="text-xs text-orange-600 uppercase tracking-wider">No Bio</p>
            </CardContent>
          </Card>
          <Card className="border-amber-100 bg-amber-50/30 shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <Briefcase className="w-8 h-8 text-amber-500 mb-2" />
              <p className="text-2xl font-bold text-amber-700">{stats.missingSkills}</p>
              <p className="text-xs text-amber-600 uppercase tracking-wider">No Skills</p>
            </CardContent>
          </Card>
          <Card className="border-purple-100 bg-purple-50/30 shadow-sm">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <MapPin className="w-8 h-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold text-purple-700">{stats.missingLocation}</p>
              <p className="text-xs text-purple-600 uppercase tracking-wider">No Location</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div>
              <CardTitle>Member Gaps</CardTitle>
              <CardDescription>Members needing profile updates</CardDescription>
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
                    <th className="px-6 py-3 font-medium">Member</th>
                    <th className="px-6 py-3 font-medium">Email</th>
                    <th className="px-6 py-3 font-medium">Missing Information</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredMembers.filter(m => m.gapCount > 0).map(member => (
                    <tr key={member.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4">
                        <Link to={`/profile/${member.slug}`} target="_blank" className="font-medium text-slate-900 hover:text-blue-600 hover:underline">{member.full_name}</Link>
                        <div className="text-xs text-slate-500 mt-0.5 capitalize">{member.status.replace('_', ' ')}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {member.user_email}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {member.gaps.map(gap => (
                            <Badge key={gap} variant="secondary" className="bg-red-50 text-red-700 hover:bg-red-100 border-red-100 font-normal">
                              {gap}
                            </Badge>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => copyEmail(member.user_email)} title="Copy Email">
                            <Copy className="w-4 h-4 text-slate-500" />
                          </Button>
                          <Button variant="ghost" size="icon" asChild title="View Profile">
                            <Link to={`/profile/${member.slug}`} target="_blank">
                              <ExternalLink className="w-4 h-4 text-slate-500" />
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredMembers.filter(m => m.gapCount > 0).length === 0 && (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-500">
                        No members found with missing information.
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