import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ChevronLeft, Plus, Trash2, Edit, Save, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoInput from "@/components/shared/VideoInput";
import { toast } from "sonner";

export default function AdminTestimonials() {
  const [user, setUser] = useState(null);
  const qc = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") return;
      setUser(me);
    })();
  }, []);

  const { data: testimonials = [], refetch } = useQuery({
    queryKey: ["admin-site-testimonials"],
    queryFn: () => base44.entities.SiteTestimonial.list("-created_date", 100),
    enabled: !!user,
  });

  const [form, setForm] = useState({ quote: "", author_name: "", author_title: "", author_org: "", status: "published", video_link: "", featured_image: "" });
  const [editingId, setEditingId] = useState(null);
  const [videoFile, setVideoFile] = useState(null);
  const [recordedBlob, setRecordedBlob] = useState(null);
  const [headshotFile, setHeadshotFile] = useState(null);
  const [headshotPreview, setHeadshotPreview] = useState("");
  const [featuredImageFile, setFeaturedImageFile] = useState(null);
  const [featuredImagePreview, setFeaturedImagePreview] = useState("");

  const blobToBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const saveM = useMutation({
    mutationFn: async () => {
      let video_file_url = form.video_file_url || "";
      const videoToUpload = recordedBlob || videoFile;
      if (videoToUpload) {
        const base64File = await blobToBase64(videoToUpload);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        video_file_url = uploadRes.file_url;
      }
      
      let author_headshot = form.author_headshot || "";
      if (headshotFile) {
        const base64File = await blobToBase64(headshotFile);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        author_headshot = uploadRes.file_url;
      }
      
      let featured_image = form.featured_image || "";
      if (featuredImageFile) {
        const base64File = await blobToBase64(featuredImageFile);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        featured_image = uploadRes.file_url;
      }

      const payload = { ...form, video_file_url, author_headshot, featured_image };
      if (editingId) {
        return base44.entities.SiteTestimonial.update(editingId, payload);
      } else {
        return base44.entities.SiteTestimonial.create(payload);
      }
    },
    onSuccess: () => { 
      refetch(); 
      resetForm();
    },
  });

  const deleteM = useMutation({
    mutationFn: (id) => base44.entities.SiteTestimonial.delete(id),
    onSuccess: () => refetch(),
  });

  const resetForm = () => {
    setEditingId(null);
    setForm({ quote: "", author_name: "", author_title: "", author_org: "", status: "published", video_link: "", featured_image: "" });
    setVideoFile(null);
    setRecordedBlob(null);
    setHeadshotFile(null);
    setHeadshotPreview("");
    setFeaturedImageFile(null);
    setFeaturedImagePreview("");
  };

  const handleHeadshotChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setHeadshotFile(file);
      setHeadshotPreview(URL.createObjectURL(file));
    }
  };

  const handleFeaturedImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFeaturedImageFile(file);
      setFeaturedImagePreview(URL.createObjectURL(file));
    }
  };

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to="/AdminDashboard" className="text-black/40 hover:text-black">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Platform Testimonials</h1>
          <p className="text-black/50 text-sm mt-1">Manage testimonials shown on the home page</p>
        </div>
      </div>
      
      <div className="mb-8 p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-between flex-wrap gap-4">
        <div>
          <p className="font-semibold text-blue-900 text-sm">Want to collect more testimonials?</p>
          <p className="text-blue-700 text-xs mt-1">Share the submission form link with your community.</p>
        </div>
        <Button variant="outline" size="sm" className="bg-white" onClick={() => {
          navigator.clipboard.writeText(window.location.origin + "/SubmitTestimonial");
          toast.success("Link copied to clipboard!");
        }}>
          Copy Form Link
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-4">
          <h2 className="font-semibold">{editingId ? "Edit Testimonial" : "Add Testimonial"}</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-1">Quote</label>
              <textarea value={form.quote} onChange={e => setForm({ ...form, quote: e.target.value })} rows={4} className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none" placeholder="Their quote..." />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-1">Author Name</label>
              <input value={form.author_name} onChange={e => setForm({ ...form, author_name: e.target.value })} className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" placeholder="e.g. Jane Doe" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-1">Author Title (Optional)</label>
              <input value={form.author_title} onChange={e => setForm({ ...form, author_title: e.target.value })} className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" placeholder="e.g. Campaign Manager" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-1">Author Organization (Optional)</label>
              <input value={form.author_org} onChange={e => setForm({ ...form, author_org: e.target.value })} className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" placeholder="e.g. GAIN Power" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Author Headshot</label>
              <div className="flex items-center gap-4">
                {(headshotPreview || form.author_headshot) && (
                  <img src={headshotPreview || form.author_headshot} alt="Preview" className="w-12 h-12 rounded-full object-cover" />
                )}
                <label className="cursor-pointer px-4 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors">
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleHeadshotChange} />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Status</label>
              <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30">
                <option value="published">Published</option>
                <option value="pending">Pending</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="pt-4 border-t border-black/10">
              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Large Photo Embed (Optional)</label>
              <div className="flex flex-col gap-3 mb-4">
                {(featuredImagePreview || form.featured_image) && (
                  <img src={featuredImagePreview || form.featured_image} alt="Preview" className="w-full h-32 object-cover rounded-xl" />
                )}
                <label className="cursor-pointer self-start px-4 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors">
                  Upload Large Photo
                  <input type="file" accept="image/*" className="hidden" onChange={handleFeaturedImageChange} />
                </label>
              </div>

              <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2 mt-6">Video (Optional, overrides photo)</label>
              <VideoInput 
                videoLink={form.video_link} 
                onVideoLinkChange={(val) => setForm({ ...form, video_link: val })}
                videoFile={videoFile}
                onVideoFileChange={setVideoFile}
                recordedBlob={recordedBlob}
                onRecordedBlobChange={setRecordedBlob}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                onClick={() => saveM.mutate()} 
                disabled={!form.quote || !form.author_name || saveM.isPending} 
                className="bg-black text-white hover:bg-black/80 rounded-full text-xs font-bold uppercase tracking-wider flex-1"
              >
                {saveM.isPending ? "Saving..." : (editingId ? "Save Changes" : "Add Testimonial")}
              </Button>
              {editingId && (
                <Button variant="ghost" onClick={resetForm} className="rounded-full">Cancel</Button>
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <h2 className="font-semibold mb-4">All Testimonials</h2>
          {testimonials.length === 0 ? (
            <div className="text-center py-12 text-black/30 border border-dashed border-black/10 rounded-2xl">
              <Quote className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No platform testimonials yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {testimonials.map(t => (
                <div key={t.id} className="border border-black/10 rounded-xl p-4 flex items-start gap-4 bg-white">
                  {t.author_headshot ? (
                    <img src={t.author_headshot} className="w-12 h-12 rounded-full object-cover shrink-0" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-black/5 flex items-center justify-center shrink-0 font-bold text-black/30">
                      {t.author_name[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm italic text-black/80 mb-2">"{t.quote}"</p>
                    <p className="font-semibold text-sm">{t.author_name}</p>
                    {(t.author_title || t.author_org) && (
                      <p className="text-xs text-black/40">{[t.author_title, t.author_org].filter(Boolean).join(", ")}</p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${t.status === 'published' ? 'bg-green-50 text-green-700' : t.status === 'pending' ? 'bg-yellow-50 text-yellow-700' : 'bg-black/5 text-black/50'}`}>
                        {t.status}
                      </span>
                      {(t.video_link || t.video_file_url) && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">Has Video</span>
                      )}
                      {!t.video_link && !t.video_file_url && t.featured_image && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700">Has Photo Embed</span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => {
                      setEditingId(t.id);
                      setForm({
                        quote: t.quote,
                        author_name: t.author_name,
                        author_title: t.author_title || "",
                        author_org: t.author_org || "",
                        status: t.status || "published",
                        video_link: t.video_link || "",
                        author_headshot: t.author_headshot || "",
                        featured_image: t.featured_image || ""
                      });
                      setVideoFile(null);
                      setRecordedBlob(null);
                      setHeadshotPreview("");
                      setFeaturedImageFile(null);
                      setFeaturedImagePreview("");
                    }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700" onClick={() => {
                      if(confirm('Are you sure you want to delete this?')) deleteM.mutate(t.id);
                    }}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}