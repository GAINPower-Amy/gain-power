import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { Users, Building2, Briefcase, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PlatformStats() {
  const { data: memberCount = 0 } = useQuery({
    queryKey: ['platform-member-count'],
    queryFn: async () => {
      const profiles = await base44.entities.MemberProfile.filter({ status: 'approved' }, '', 500);
      return profiles.length;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: orgCount = 0 } = useQuery({
    queryKey: ['platform-org-count'],
    queryFn: async () => {
      const orgs = await publicList('Organization', {}, '', 500);
      return orgs.length;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: jobCount = 0 } = useQuery({
    queryKey: ['platform-job-count'],
    queryFn: async () => {
      const jobs = await base44.entities.Job.filter({ status: 'published' }, '', 500);
      return jobs.length;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: eventCount = 0 } = useQuery({
    queryKey: ['platform-event-count'],
    queryFn: async () => {
      const events = await base44.entities.Event.filter({ status: 'published' }, '', 500);
      return events.length;
    },
    staleTime: 5 * 60 * 1000,
  });

  const stats = [
    { icon: Users, label: 'Members', count: memberCount, href: '/People', color: 'bg-[#12ccf7]' },
    { icon: Building2, label: 'Organizations', count: orgCount, href: '/democracydirectories', color: 'bg-[#eb00b0]' },
    { icon: Briefcase, label: 'Open Jobs', count: jobCount, href: '/Jobs', color: 'bg-[#bffa30]' },
    { icon: Calendar, label: 'Upcoming Events', count: eventCount, href: '/Events', color: 'bg-[#00bf63]' },
  ];

  return (
    <div className="bg-white border-b border-black/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-black/5">
          {stats.map((stat) => (
            <Link
              key={stat.label}
              to={stat.href}
              className="flex items-center gap-3 py-4 px-4 hover:bg-black/[0.02] transition-colors group"
            >
              <div className={`w-9 h-9 rounded-lg ${stat.color} flex items-center justify-center shrink-0`}>
                <stat.icon className="w-4 h-4 text-black" />
              </div>
              <div>
                <div className="text-lg font-bold text-black leading-tight">
                  {stat.count > 0 ? stat.count.toLocaleString() : '—'}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-black/40 group-hover:text-black/60 transition-colors">
                  {stat.label}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}