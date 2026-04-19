import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Building2, Search, MapPin, Globe } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Marketplace() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: orgs, isLoading } = useQuery({
    queryKey: ["marketplace-orgs"],
    queryFn: () =>
      base44.entities.Organization.filter({
        status: "approved",
        join_marketplace: true,
      }),
  });

  const filteredOrgs = orgs?.filter((org) => {
    if (!searchQuery) return true;
    const lowerQuery = searchQuery.toLowerCase();
    return (
      org.org_name?.toLowerCase().includes(lowerQuery) ||
      org.tagline?.toLowerCase().includes(lowerQuery) ||
      org.org_type?.toLowerCase().includes(lowerQuery)
    );
  }) || [];

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-12 text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-slate-900">
            Consultant & Services Marketplace
          </h1>
          <p className="text-xl text-slate-600 mb-8">
            Discover and hire verified vendors, consultants, and services ready to work with your organization.
          </p>

          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search marketplace..."
              className="w-full pl-12 pr-4 py-4 text-lg rounded-2xl border-slate-200 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-black rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredOrgs.map((org) => (
              <Link
                key={org.id}
                to={`/org/${org.slug || org.id}`}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all group flex flex-col"
              >
                <div className="h-32 bg-slate-100 relative">
                  {org.cover_image && (
                    <img
                      src={org.cover_image}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute -bottom-10 left-6">
                    <div className="w-20 h-20 rounded-xl bg-white shadow-md p-2 flex items-center justify-center border border-slate-100 overflow-hidden">
                      {org.logo ? (
                        <img
                          src={org.logo}
                          alt={org.org_name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Building2 className="w-8 h-8 text-slate-300" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-14 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-black transition-colors line-clamp-1 mb-1">
                    {org.org_name}
                  </h3>
                  
                  <div className="text-sm font-medium text-[#12ccf7] mb-3 uppercase tracking-wider">
                    {org.org_type?.replace(/_/g, " ")}
                  </div>

                  {org.tagline && (
                    <p className="text-slate-600 text-sm line-clamp-2 mb-4 flex-1">
                      {org.tagline}
                    </p>
                  )}

                  <div className="flex items-center gap-4 mt-auto pt-4 border-t border-slate-100 text-sm text-slate-500">
                    {org.primary_location && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4" />
                        <span className="line-clamp-1">{org.primary_location}</span>
                      </div>
                    )}
                    {org.remote_only && (
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-4 h-4" />
                        <span>Remote</span>
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            ))}

            {filteredOrgs.length === 0 && (
              <div className="col-span-full py-20 text-center">
                <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No vendors found</h3>
                <p className="text-slate-500">
                  Try adjusting your search criteria to find what you're looking for.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}