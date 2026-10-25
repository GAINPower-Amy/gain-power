import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { publicList } from '@/lib/publicContent';
import { Link } from 'react-router-dom';
import { TrendingUp, Building2, Eye } from 'lucide-react';

export default function TrendingOrgs() {
  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ['trending-orgs'],
    queryFn: async () => {
      const orgs = await publicList('Organization', {}, '-view_count', 8);
      return orgs.filter(o => o.view_count > 0).slice(0, 6);
    },
    staleTime: 10 * 60 * 1000,
  });

  if (isLoading || orgs.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-[#eb00b0] flex items-center justify-center">
          <TrendingUp className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight">Trending Now</h2>
        <Link to="/democracydirectories" className="ml-auto text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors">
          View All →
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {orgs.map((org) => (
          <Link
            key={org.id}
            to={`/org/${org.slug || org.id}`}
            className="group bg-white rounded-xl border border-black/10 p-4 hover:shadow-md hover:-translate-y-0.5 transition-all text-center"
          >
            <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-black/[0.03] flex items-center justify-center overflow-hidden border border-black/5">
              {org.logo ? (
                <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
              ) : (
                <Building2 className="w-6 h-6 text-black/20" />
              )}
            </div>
            <p className="text-xs font-semibold text-black line-clamp-2 leading-tight group-hover:text-[#eb00b0] transition-colors">
              {org.org_name}
            </p>
            <div className="flex items-center justify-center gap-1 mt-2 text-[10px] text-black/40">
              <Eye className="w-3 h-3" />
              {org.view_count} view{org.view_count !== 1 ? 's' : ''}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}