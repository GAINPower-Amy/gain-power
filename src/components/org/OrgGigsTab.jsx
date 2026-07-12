import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Sparkles, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import GigCard from '@/components/gigs/GigCard';

export default function OrgGigsTab({ memberEmails = [], claimedByEmail, isOrgMember, orgName }) {
  const allEmails = useMemo(() => {
    const emails = new Set(memberEmails.filter(Boolean));
    if (claimedByEmail) emails.add(claimedByEmail);
    return Array.from(emails);
  }, [memberEmails, claimedByEmail]);

  const { data: gigs = [], isLoading } = useQuery({
    queryKey: ['org-gigs', allEmails.join(',')],
    queryFn: () => {
      if (allEmails.length === 0) return [];
      return base44.entities.Gig.filter({
        seller_email: { $in: allEmails },
        status: 'published'
      }, '-created_date', 20);
    },
    enabled: allEmails.length > 0,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array(3).fill(0).map((_, i) => (
          <div key={i} className="h-64 bg-black/5 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (gigs.length === 0) {
    return (
      <div className="text-center py-12">
        <Sparkles className="w-10 h-10 text-black/10 mx-auto" />
        <p className="mt-4 text-black/40">
          {isOrgMember
            ? 'No services listed yet. Create a gig to offer packaged services to the community.'
            : 'This organization hasn\'t listed any quick services yet.'}
        </p>
        {isOrgMember && (
          <Link to="/GigCreate" className="inline-flex items-center gap-2 mt-4 bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#12ccf7]/90">
            <Plus className="w-4 h-4" /> Create a Gig
          </Link>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-black/50">{gigs.length} service{gigs.length !== 1 ? 's' : ''} available from {orgName}</p>
        {isOrgMember && (
          <Link to="/GigCreate">
            <Button size="sm" className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full text-xs font-bold uppercase tracking-wider">
              <Plus className="w-3 h-3 mr-1" /> Add Service
            </Button>
          </Link>
        )}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {gigs.map(gig => <GigCard key={gig.id} gig={gig} />)}
      </div>
    </div>
  );
}