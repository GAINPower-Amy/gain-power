import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { PlusCircle, Download, FileText, Search } from "lucide-react";

export default function DigitalMarketplace() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const { data: resources = [], isLoading } = useQuery({
    queryKey: ["digital_resources"],
    queryFn: () => base44.entities.DigitalResource.filter({ status: "approved" }, "-created_date", 100),
  });

  const filteredResources = resources.filter(r => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "all" || r.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="bg-slate-50 min-h-screen pb-24">
      <div className="bg-black text-white py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl font-black uppercase tracking-tight mb-4">Digital Resource Marketplace</h1>
          <p className="text-white/60 mb-8 max-w-xl">
            Buy and sell templates, guides, data lists, and tools created by the progressive community.
          </p>
          <div className="flex gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
              <input 
                placeholder="Search resources..." 
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-full text-black focus:outline-none" 
              />
            </div>
            <select value={category} onChange={e => setCategory(e.target.value)} className="px-4 py-3 rounded-full text-black focus:outline-none bg-white">
              <option value="all">All Categories</option>
              <option value="template">Templates</option>
              <option value="software_template">Software Templates</option>
              <option value="van_script">VAN Scripts</option>
              <option value="training_deck">Training Decks</option>
              <option value="guide">Guides / eBooks</option>
              <option value="data">Data / Lists</option>
              <option value="toolkit">Toolkits</option>
              <option value="general">General</option>
            </select>
            <Link to="/SubmitDigitalResource" className="bg-[#bffa30] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider flex items-center gap-2 hover:bg-[#bffa30]/90 whitespace-nowrap">
              <PlusCircle className="w-5 h-5" /> Share a Resource
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-black/5 rounded-2xl" />)}
          </div>
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-24 text-black/50">No resources found.</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map(resource => (
              <Link key={resource.id} to={`/DigitalResourceDetail?id=${resource.id}`} className="bg-white border rounded-2xl overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
                <div className="aspect-video bg-slate-100 flex items-center justify-center relative overflow-hidden">
                  {resource.cover_image ? (
                    <img src={resource.cover_image} alt={resource.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <FileText className="w-12 h-12 text-black/20" />
                  )}
                  <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                    {resource.price > 0 ? `$${resource.price}` : 'Free'}
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h3 className="font-bold text-lg mb-2 line-clamp-2">{resource.title}</h3>
                  <p className="text-black/60 text-sm line-clamp-2 mb-4 flex-1">{resource.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-black/50">By {resource.creator_name}</span>
                    <span className="text-[#144fd9] font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                      View <Download className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}