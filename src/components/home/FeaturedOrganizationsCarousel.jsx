import React from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { ArrowRight, Building2 } from 'lucide-react';
import { createPageUrl } from "@/utils";

export default function FeaturedOrganizationsCarousel() {
  const { data: orgs = [] } = useQuery({
    queryKey: ["featured-orgs-carousel"],
    queryFn: () => base44.entities.Organization.filter({ 
      status: "approved", 
      featured: true,
      membership_plan: { $in: ["essentials", "organization_member", "talent_partner", "leadership_partner", "leadership_circle", "job_spiders", "infrastructure_partner"] }
    }, "-created_date", 12),
  });

  if (orgs.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/50 mb-1">Partners</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">GAIN Power Partners</h2>
          <p className="text-xs text-black/60 mt-1">Organizations that support GAIN Power through partnership. Not an endorsement.</p>
        </div>
        <Link
          to="/democracydirectory"
          className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1"
        >
          Browse All <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <Carousel
        opts={{
          align: "start",
          loop: true,
        }}
        className="w-full"
      >
        <CarouselContent className="-ml-4">
          {orgs.map((org) => (
            <CarouselItem key={org.id} className="pl-4 basis-[60%] sm:basis-1/3 lg:basis-1/4">
              <Link 
                to={`/org/${org.slug || org.id}`}
                className="group flex flex-col h-full bg-white border border-black/10 rounded-2xl p-6 hover:border-[#12ccf7]/50 hover:shadow-lg transition-all"
              >
                <div className="aspect-square mb-4 rounded-xl overflow-hidden bg-black/5 flex items-center justify-center p-4 border border-black/5">
                  {org.logo ? (
                    <img 
                      src={org.logo} 
                      alt={org.org_name} 
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <Building2 className="w-12 h-12 text-black/20" />
                  )}
                </div>
                <h3 className="font-bold text-center text-sm md:text-base line-clamp-2 group-hover:text-[#12ccf7] transition-colors mt-auto">
                  {org.org_name}
                </h3>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="flex justify-end gap-2 mt-6 pr-4">
            <CarouselPrevious className="static translate-y-0 h-10 w-10 border-black/20 hover:bg-black/5 hover:text-black" />
            <CarouselNext className="static translate-y-0 h-10 w-10 border-black/20 hover:bg-black/5 hover:text-black" />
        </div>
      </Carousel>
    </section>
  );
}