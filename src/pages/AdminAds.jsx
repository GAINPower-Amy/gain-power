import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Link as LinkIcon, Trash2, Edit2, Check, X, Clock, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";

const PLACEMENT_LABELS = {
  activity_feed: "Activity Feed",
  directory_sidebar: "Directory Sidebar",
  article_inline: "Article Inline",
  global_bottom: "Global Bottom",
  home_sidebar: "Home Sidebar",
  home_feed_left: "Dashboard Left Rail",
  jobs_sidebar: "Jobs Sidebar",
  resources_sidebar: "Resources Sidebar"
};

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  expired: "bg-black/10 text-black/50"
};

export default function AdminAds() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [editingAd, setEditingAd] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    base44.auth.me().then(me => {
      if (me?.role !== 'admin') base44.auth.redirectToLogin();
      setUser(me);
    }).catch(() => base44.auth.redirectToLogin());
  }, []);

  const { data: ads = [], isLoading } = useQuery({
    queryKey: ["admin-ads"],
    queryFn: () => base44.entities.Advertisement.filter({}, "-created_date", 200),
    enabled: !!user && user.role === 'admin'
  });

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (data.id) return await base44.entities.Advertisement.update(data.id, data);
      return await base44.entities.Advertisement.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-ads"] });
      setEditingAd(null);
      toast.success("Advertisement saved!");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Advertisement.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-ads"] });
      toast.success("Advertisement deleted.");
    }
  });

  const updateStatus = async (ad, status) => {
    const patch = { status };
    if (status === "approved") patch.is_active = true;
    if (status === "rejected") patch.is_active = false;
    await base44.entities.Advertisement.update(ad.id, patch);
    queryClient.invalidateQueries({ queryKey: ["admin-ads"] });
    toast.success(`Ad ${status}.`);
  };

  const toggleActive = async (ad) => {
    await base44.entities.Advertisement.update(ad.id, { is_active: !ad.is_active });
    queryClient.invalidateQueries({ queryKey: ["admin-ads"] });
  };

  // Ad banner images are shown to all site visitors (including logged-out on public
  // pages), so they must live in public storage.
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setEditingAd(prev => ({ ...prev, image_url: file_url }));
      toast.success("Image uploaded.");
    } catch (err) {
      toast.error("Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (!user || user.role !== 'admin') return <div className="p-10 text-center">Loading...</div>;

  const filteredAds = statusFilter === "all" ? ads : ads.filter(a => (a.status || "pending") === statusFilter);
  const pendingCount = ads.filter(a => (a.status || "pending") === "pending").length;

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Advertisement Management</h1>
          <p className="text-black/50 text-sm mt-1">Manage banner ads, sponsorships, and self-serve purchases</p>
        </div>
        <Button onClick={() => setEditingAd({ title: "", partner_name: "", image_url: "", link_url: "", placement: "activity_feed", is_active: true, status: "approved", weight: 1 })}>
          <Plus className="w-4 h-4 mr-2" /> New Ad
        </Button>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6">
        {["all", "pending", "approved", "rejected", "expired"].map(s => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${statusFilter === s ? "bg-black text-white" : "bg-black/5 text-black/50 hover:bg-black/10"}`}
          >
            {s === "all" ? "All" : s}
            {s === "pending" && pendingCount > 0 && <span className="ml-1.5 bg-amber-500 text-white rounded-full px-1.5 text-[10px]">{pendingCount}</span>}
          </button>
        ))}
      </div>

      {editingAd && (
        <div className="bg-white p-6 rounded-2xl border border-black/10 shadow-sm mb-8">
          <h2 className="text-lg font-bold mb-4">{editingAd.id ? 'Edit Ad' : 'Create Ad'}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs font-semibold text-black/60 mb-1 block">Title (Internal)</label>
              <Input value={editingAd.title} onChange={e => setEditingAd({...editingAd, title: e.target.value})} placeholder="e.g. Summer Campaign '26" />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/60 mb-1 block">Partner / Sponsor Name</label>
              <Input value={editingAd.partner_name || ""} onChange={e => setEditingAd({...editingAd, partner_name: e.target.value})} placeholder="e.g. Acme Corp" />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-black/60 mb-1 block">Placement</label>
              <Select value={editingAd.placement} onValueChange={v => setEditingAd({...editingAd, placement: v})}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(PLACEMENT_LABELS).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-black/60 mb-1 block">Image URL</label>
              <div className="flex gap-2">
                <Input value={editingAd.image_url} onChange={e => setEditingAd({...editingAd, image_url: e.target.value})} placeholder="https://... or /internal-path" />
                <label className={`shrink-0 inline-flex items-center gap-2 px-3 h-9 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${uploading ? "bg-black/10 text-black/40" : "bg-black text-white hover:bg-black/80"}`}>
                  <Upload className="w-3.5 h-3.5" /> {uploading ? "Uploading..." : "Upload"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={uploading} />
                </label>
              </div>
              {editingAd.image_url && <img src={editingAd.image_url} alt="" className="mt-2 h-20 rounded object-cover border border-black/10" />}
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-black/60 mb-1 block">Target Link URL</label>
              <Input value={editingAd.link_url} onChange={e => setEditingAd({...editingAd, link_url: e.target.value})} placeholder="https://..." />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/60 mb-1 block">Priority Weight</label>
              <Input type="number" min="1" value={editingAd.weight || 1} onChange={e => setEditingAd({...editingAd, weight: parseInt(e.target.value) || 1})} placeholder="1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-black/60 mb-1 block">Run Window</label>
              <div className="flex gap-2">
                <Input type="date" value={editingAd.starts_at ? editingAd.starts_at.slice(0, 10) : ""} onChange={e => setEditingAd({...editingAd, starts_at: e.target.value ? new Date(e.target.value).toISOString() : null})} />
                <Input type="date" value={editingAd.ends_at ? editingAd.ends_at.slice(0, 10) : ""} onChange={e => setEditingAd({...editingAd, ends_at: e.target.value ? new Date(e.target.value).toISOString() : null})} />
              </div>
            </div>
            <div className="md:col-span-2 flex items-center gap-2 mt-2">
              <Checkbox id="active-check" checked={editingAd.is_active} onCheckedChange={c => setEditingAd({...editingAd, is_active: c})} />
              <label htmlFor="active-check" className="text-sm font-medium">Ad is currently active (displayed to users)</label>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => saveMutation.mutate(editingAd)} className="bg-[#144fd9] text-white">Save Ad</Button>
            <Button variant="outline" onClick={() => setEditingAd(null)}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-black/10 overflow-hidden overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/5 text-black/60 font-semibold text-xs uppercase">
            <tr>
              <th className="p-4">Ad Info</th>
              <th className="p-4">Placement</th>
              <th className="p-4">Run Window</th>
              <th className="p-4">Stats</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {filteredAds.length === 0 && (
              <tr><td colSpan={6} className="p-8 text-center text-black/40">No advertisements found.</td></tr>
            )}
            {filteredAds.map(ad => (
              <tr key={ad.id} className="hover:bg-black/[0.02]">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={ad.image_url || 'https://placehold.co/100x50/eee/999?text=No+Image'} alt="" className="w-16 h-10 object-cover rounded" />
                    <div>
                      <p className="font-semibold">{ad.title}</p>
                      {ad.partner_name && <p className="text-[10px] text-black/50 mb-1">{ad.partner_name}</p>}
                      {ad.purchaser_email && <p className="text-[10px] text-black/40">Purchased by {ad.purchaser_email}</p>}
                      <a href={ad.link_url} target="_blank" rel="noreferrer" className="text-[10px] text-[#144fd9] hover:underline flex items-center gap-1">
                        <LinkIcon className="w-3 h-3" /> Preview Link
                      </a>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="text-xs font-mono bg-black/5 rounded px-2 py-1">{PLACEMENT_LABELS[ad.placement] || ad.placement}</span>
                </td>
                <td className="p-4">
                  <p className="text-xs">{fmtDate(ad.starts_at)}</p>
                  <p className="text-xs text-black/40">to {fmtDate(ad.ends_at)}</p>
                </td>
                <td className="p-4">
                  <p className="text-xs mb-1"><span className="font-semibold">{ad.impressions || 0}</span> Views</p>
                  <p className="text-xs mb-1"><span className="font-semibold">{ad.clicks || 0}</span> Clicks</p>
                  <p className="text-[10px] text-black/50">CTR: {ad.impressions ? ((ad.clicks || 0) / ad.impressions * 100).toFixed(1) : 0}%</p>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[ad.status || "pending"]}`}>
                    {ad.status || "pending"}
                  </span>
                  {ad.is_active && <p className="text-[10px] text-green-600 mt-1">● Live</p>}
                </td>
                <td className="p-4 text-right whitespace-nowrap">
                  {(ad.status || "pending") === "pending" && (
                    <>
                      <Button variant="ghost" size="icon" onClick={() => updateStatus(ad, "approved")} title="Approve" className="text-green-600 hover:bg-green-50"><Check className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => updateStatus(ad, "rejected")} title="Reject" className="text-red-500 hover:bg-red-50"><X className="w-4 h-4" /></Button>
                    </>
                  )}
                  {(ad.status === "approved") && (
                    <button onClick={() => toggleActive(ad)} className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${ad.is_active ? 'bg-green-100 text-green-700' : 'bg-black/10 text-black/50'}`}>
                      {ad.is_active ? 'Live' : 'Paused'}
                    </button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => setEditingAd(ad)}><Edit2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(ad.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50"><Trash2 className="w-4 h-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}