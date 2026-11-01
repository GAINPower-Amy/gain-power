import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import moment from 'moment';
import { BarChart2 } from 'lucide-react';

export default function Analytics() {
  const { data: applications = [], isLoading: loadingApps } = useQuery({
    queryKey: ['analytics-applications'],
    queryFn: () => base44.entities.JobApplication.filter({}, '-created_date', 1000)
  });

  const { data: rsvps = [], isLoading: loadingRsvps } = useQuery({
    queryKey: ['analytics-rsvps'],
    queryFn: () => base44.entities.EventRSVP.filter({}, '-created_date', 1000)
  });

  const { data: orgs = [], isLoading: loadingOrgs } = useQuery({
    queryKey: ['analytics-orgs'],
    queryFn: () => base44.entities.Organization.filter({}, '-view_count', 15)
  });

  // Process data for Job Applications over time (by month)
  const processApplications = () => {
    const counts = {};
    applications.forEach(app => {
      if (!app.created_date) return;
      const month = moment(app.created_date).format('YYYY-MM');
      counts[month] = (counts[month] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name: moment(name, 'YYYY-MM').format('MMM YYYY'), count }));
  };

  // Process Event RSVPs by month
  const processRsvps = () => {
    const counts = {};
    rsvps.forEach(rsvp => {
      if (!rsvp.created_date) return;
      const month = moment(rsvp.created_date).format('YYYY-MM');
      counts[month] = (counts[month] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ name: moment(name, 'YYYY-MM').format('MMM YYYY'), count }));
  };

  // Process most active orgs (by views)
  const processOrgs = () => {
    return orgs
      .filter(org => org.view_count > 0)
      .map(org => ({
        name: org.org_name,
        views: org.view_count || 0
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);
  };

  if (loadingApps || loadingRsvps || loadingOrgs) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-black text-white rounded-xl flex items-center justify-center">
          <BarChart2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Platform Analytics</h1>
          <p className="text-black/50 mt-1">Key metrics and engagement across the network.</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
          <h2 className="text-lg font-semibold mb-6">Job Applications Over Time</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={processApplications()} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="count" name="Applications" stroke="#144fd9" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
          <h2 className="text-lg font-semibold mb-6">Event RSVPs by Month</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={processRsvps()} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <RechartsTooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" name="RSVPs" fill="#00bf63" radius={[4, 4, 0, 0]} maxBarSize={50} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm">
        <h2 className="text-lg font-semibold mb-6">Most Active Organizations (By Profile Views)</h2>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={processOrgs()} layout="vertical" margin={{ top: 5, right: 20, bottom: 5, left: 100 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={150} axisLine={false} tickLine={false} tick={{ fill: '#4b5563', fontSize: 12, fontWeight: 500 }} />
              <RechartsTooltip 
                cursor={{ fill: '#f3f4f6' }}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="views" name="Profile Views" fill="#000000" radius={[0, 4, 4, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}