import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

export default function MentionTag({ mention }) {
  const { data, isLoading } = useQuery({
    queryKey: ['resolve-mention', mention],
    queryFn: async () => {
      try {
        const orgs = await base44.entities.Organization.filter({ slug: mention });
        if (orgs.length > 0) return { type: 'org', id: orgs[0].slug || orgs[0].id };
        
        const orgsByName = await base44.entities.Organization.filter({ org_name: mention });
        if (orgsByName.length > 0) return { type: 'org', id: orgsByName[0].slug || orgsByName[0].id };
        
        const members = await base44.entities.MemberProfile.filter({ full_name: mention });
        if (members.length > 0) return { type: 'member', id: members[0].user_email };

        const allMembers = await base44.entities.MemberProfile.list("-created_date", 100);
        const match = allMembers.find(m => 
          m.full_name?.toLowerCase().replace(/\s+/g, '') === mention.toLowerCase() ||
          m.user_email?.split('@')[0].toLowerCase() === mention.toLowerCase()
        );
        if (match) return { type: 'member', id: match.user_email };
      } catch (e) {
        console.error(e);
      }
      return { type: 'unknown', id: mention };
    },
    staleTime: 1000 * 60 * 60,
  });

  if (isLoading || !data || data.type === 'unknown') {
    return <span className="text-[#144fd9] font-medium bg-[#144fd9]/5 px-1 rounded">@{mention}</span>;
  }

  const link = data.type === 'org' ? `/org/${data.id}` : `/member/${data.id}`;
  
  return (
    <Link to={link} className="text-[#144fd9] font-medium hover:underline bg-[#144fd9]/10 px-1 rounded transition-colors hover:bg-[#144fd9]/20">
      @{mention}
    </Link>
  );
}