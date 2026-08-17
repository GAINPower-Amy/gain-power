import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2, Save, ChevronLeft, Star, Lock, BookOpen, Quote } from "lucide-react";
import VideoInput from "@/components/shared/VideoInput";
import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";

export default function OrgPremiumEdit() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState("case_studies");
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) { base44.auth.redirectToLogin(); return; }
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: org } = useQuery({
    queryKey: ["org", orgId],
    queryFn: async () => { const r = await base44.entities.Organization.filter({ id: orgId }); return r[0]; },
    enabled: !!orgId,
  });

  const { data: orgAccess } = useQuery({
    queryKey: ["premium-org-access", orgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrgAccess", { org_id: orgId });
      return response?.data?.access || null;
    },
    enabled: !!orgId && !!user,
  });

  const { data: caseStudies = [], refetch: refetchCS } = useQuery({
    queryKey: ["cs-edit", orgId],
    queryFn: () => base44.entities.CaseStudy.filter({ org_id: orgId }, "sort_order", 50),
    enabled: !!orgId,
  });

  const { data: testimonials = [], refetch: refetchT } = useQuery({
    queryKey: ["t-edit", orgId],
    queryFn: () => base44.entities.Testimonial.filter({ org_id: orgId }, "sort_order", 50),
    enabled: !!orgId,
  });

  const isPaid = org?.membership_plan && org.membership_plan !== "none";
  const canEdit = !!orgAccess?.can_edit;

  // Case study state
  const [csForm, setCsForm] = useState({ title: "", client_name: "", challenge: "", solution: "", result: "", featured_image: "", tags: "", status: "published" });
  const [editingCS, setEditingCS] = useState(null);
  const [uploadingMedia, setUploadingMedia] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);

  const saveCS = useMutation({
    mutationFn: (data) => editingCS ? base44.entities.CaseStudy.update(editingCS.id, data) : base44.entities.CaseStudy.create({ ...data, org_id: orgId }),
    onSuccess: () => { 
      refetchCS(); 
      setEditingCS(null); 
      setCsForm({ title: "", client_name: "", challenge: "", solution: "", result: "", featured_image: "", tags: "", status: "published" }); 
      setMediaFiles([]);
    },
  });

  const handleFeaturedImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingMedia(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setCsForm({ ...csForm, featured_image: file_url });
    setUploadingMedia(false);
  };

  const handleMediaUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploadingMedia(true);
    
    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      const type = file.type.startsWith("image/") ? "image" : 
                   file.type.startsWith("video/") ? "video" :
                   file.type.startsWith("audio/") ? "audio" :
                   file.type === "application/pdf" ? "pdf" : "image";
      
      setMediaFiles(prev => [...prev, { url: file_url, type, caption: "" }]);
    }
    setUploadingMedia(false);
  };

  const deleteCS = useMutation({
    mutationFn: (id) => base44.entities.CaseStudy.delete(id),
    onSuccess: () => refetchCS(),
  });

  // Testimonial state
  const [tForm, setTForm] = useState({ quote: "", author_name: "", author_title: "", author_org: "", status: "published", video_link: "" });
  const [editingT, setEditingT] = useState(null);
  const [tVideoFile, setTVideoFile] = useState(null);
  const [tRecordedBlob, setTRecordedBlob] = useState(null);

  const blobToBase64 = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  const saveT = useMutation({
    mutationFn: async (data) => {
      let video_file_url = data.video_file_url || "";
      const videoToUpload = tRecordedBlob || tVideoFile;
      if (videoToUpload) {
        const base64File = await blobToBase64(videoToUpload);
        const uploadRes = await base44.integrations.Core.UploadFile({ file: base64File });
        video_file_url = uploadRes.file_url;
      }
      
      const payload = { ...data, video_file_url };
      return editingT ? base44.entities.Testimonial.update(editingT.id, payload) : base44.entities.Testimonial.create({ ...payload, org_id: orgId });
    },
    onSuccess: () => { 
      refetchT(); 
      setEditingT(null); 
      setTForm({ quote: "", author_name: "", author_title: "", author_org: "", status: "published", video_link: "" }); 
      setTVideoFile(null);
      setTRecordedBlob(null);
    },
  });

  const deleteT = useMutation({
    mutationFn: (id) => base44.entities.Testimonial.delete(id),
    onSuccess: () => refetchT(),
  });

  if (!canEdit && user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Lock className="w-12 h-12 text-black/10 mx-auto mb-4" />
        <p className="font-bold text-lg mb-2">Access Denied</p>
        <p className="text-black/40 text-sm">You don't have permission to edit this organization's premium content.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Link to={createPageUrl("OrgDashboard")} className="text-black/40 hover:text-black">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight">Premium Profile Content</h1>
          <p className="text-sm text-black/40 mt-0.5">{org?.org_name}</p>
        </div>
      </div>

      {/* Paid status banner */}
      {!isPaid && (
        <div className="mb-8 p-5 bg-black text-white rounded-2xl flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-bold flex items-center gap-2"><Star className="w-4 h-4 text-yellow-400 fill-yellow-400" /> Upgrade to show this content publicly</p>
            <p className="text-white/50 text-sm mt-0.5">You can add portfolio items and testimonials now, but visitors won't see them until you upgrade your membership plan.</p>
          </div>
          <Link to={createPageUrl("OrgMembershipUpgrade") + `?org_id=${orgId}`}>
            <Button className="bg-white text-black hover:bg-white/90 rounded-full text-xs font-bold uppercase tracking-wider shrink-0">
              Upgrade Plan
            </Button>
          </Link>
        </div>
      )}

      {/* Section tabs */}
      <div className="flex gap-2 mb-8 border-b border-black/10 pb-0">
        {[
          { id: "case_studies", label: "Portfolio", icon: BookOpen },
          { id: "testimonials", label: "Clients", icon: Quote },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors ${
              activeSection === s.id ? "border-black text-black" : "border-transparent text-black/40 hover:text-black"
            }`}
          >
            <s.icon className="w-4 h-4" />
            {s.label}
          </button>
        ))}
      </div>

      {/* Case Studies */}
      {activeSection === "case_studies" && (
        <div className="space-y-6">
          {/* Form */}
          <div className="border border-black/10 rounded-2xl p-6">
            <h3 className="font-bold mb-4 text-sm uppercase tracking-wider">
              {editingCS ? "Edit Portfolio Item" : "Add Portfolio Item"}
            </h3>
            <div className="space-y-4">
              <input value={csForm.title} onChange={e => setCsForm({ ...csForm, title: e.target.value })} placeholder="Portfolio item title *" className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" />
              <input value={csForm.client_name} onChange={e => setCsForm({ ...csForm, client_name: e.target.value })} placeholder="Client / Campaign name" className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" />
              
              <div className="grid md:grid-cols-3 gap-3">
                <textarea value={csForm.challenge} onChange={e => setCsForm({ ...csForm, challenge: e.target.value })} placeholder="The challenge…" rows={3} className="border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none" />
                <textarea value={csForm.solution} onChange={e => setCsForm({ ...csForm, solution: e.target.value })} placeholder="Our solution…" rows={3} className="border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none" />
                <textarea value={csForm.result} onChange={e => setCsForm({ ...csForm, result: e.target.value })} placeholder="The result…" rows={3} className="border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none" />
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Featured Image</label>
                {csForm.featured_image && <img src={csForm.featured_image} className="w-full h-32 object-cover rounded-lg mb-2" />}
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors">
                  {uploadingMedia ? "Uploading..." : csForm.featured_image ? "Replace Image" : "Upload Featured Image"}
                  <input type="file" accept="image/*" className="hidden" onChange={handleFeaturedImageUpload} disabled={uploadingMedia} />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Portfolio Media (Images, Videos, Audio, PDFs)</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  {mediaFiles.map((media, idx) => (
                    <div key={idx} className="relative border border-black/10 rounded-lg p-2">
                      {media.type === "image" && <img src={media.url} className="w-full h-20 object-cover rounded" />}
                      {media.type === "video" && <div className="w-full h-20 bg-black/5 rounded flex items-center justify-center text-xs">Video</div>}
                      {media.type === "audio" && <div className="w-full h-20 bg-black/5 rounded flex items-center justify-center text-xs">Audio</div>}
                      {media.type === "pdf" && <div className="w-full h-20 bg-black/5 rounded flex items-center justify-center text-xs">PDF</div>}
                      <button onClick={() => setMediaFiles(prev => prev.filter((_, i) => i !== idx))} className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">×</button>
                      <input value={media.caption} onChange={e => setMediaFiles(prev => prev.map((m, i) => i === idx ? { ...m, caption: e.target.value } : m))} placeholder="Caption" className="w-full text-xs border border-black/10 rounded px-2 py-1 mt-1" />
                    </div>
                  ))}
                </div>
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border border-black/10 rounded-lg text-sm hover:bg-black/5 transition-colors">
                  {uploadingMedia ? "Uploading..." : "Upload Media"}
                  <input type="file" accept="image/*,video/*,audio/*,.pdf" multiple className="hidden" onChange={handleMediaUpload} disabled={uploadingMedia} />
                </label>
                <p className="text-xs text-black/40 mt-1">Supports: Images, Videos, Audio files, PDFs</p>
              </div>

              <input value={csForm.tags} onChange={e => setCsForm({ ...csForm, tags: e.target.value })} placeholder="Tags (comma separated)" className="w-full border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" />
              
              <div className="flex gap-2">
                <Button onClick={() => saveCS.mutate({ 
                  ...csForm, 
                  tags: csForm.tags ? csForm.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
                  media_files: mediaFiles
                })} disabled={!csForm.title || saveCS.isPending} className="bg-black text-white hover:bg-black/80 rounded-full text-xs font-bold uppercase tracking-wider gap-2">
                  <Save className="w-3.5 h-3.5" /> {editingCS ? "Save Changes" : "Add Portfolio Item"}
                </Button>
                {editingCS && (
                  <Button variant="ghost" onClick={() => { setEditingCS(null); setCsForm({ title: "", client_name: "", challenge: "", solution: "", result: "", featured_image: "", tags: "", status: "published" }); setMediaFiles([]); }} className="text-xs text-black/40">Cancel</Button>
                )}
              </div>
            </div>
          </div>

          {/* List */}
          {caseStudies.length === 0 ? (
            <p className="text-center py-8 text-black/30 text-sm">No portfolio items yet. Add your first one above.</p>
          ) : (
            <div className="space-y-3">
              {caseStudies.map((cs) => (
                <div key={cs.id} className="border border-black/8 rounded-xl p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{cs.title}</p>
                    {cs.client_name && <p className="text-xs text-black/40">{cs.client_name}</p>}
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1 inline-block ${cs.status === "published" ? "bg-green-50 text-green-700" : "bg-black/5 text-black/40"}`}>{cs.status}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" className="rounded-full text-xs" onClick={() => { 
                      setEditingCS(cs); 
                      setCsForm({ 
                        title: cs.title, 
                        client_name: cs.client_name || "", 
                        challenge: cs.challenge || "", 
                        solution: cs.solution || "", 
                        result: cs.result || "", 
                        featured_image: cs.featured_image || "",
                        tags: cs.tags?.join(", ") || "", 
                        status: cs.status 
                      }); 
                      setMediaFiles(cs.media_files || []);
                    }}>Edit</Button>
                    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => deleteCS.mutate(cs.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Clients */}
      {activeSection === "testimonials" && (
        <div className="space-y-6">
          <div className="border border-black/10 rounded-2xl p-6">
            <h3 className="font-bold mb-4 text-sm uppercase tracking-wider">
              {editingT ? "Edit Client" : "Add Client"}
            </h3>
            <div className="space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <input value={tForm.author_org} onChange={e => setTForm({ ...tForm, author_org: e.target.value })} placeholder="Client Organization / Campaign Name *" className="border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30" />
                <textarea value={tForm.quote} onChange={e => setTForm({ ...tForm, quote: e.target.value })} placeholder="Testimonial Quote" rows={3} className="border border-black/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black/30 resize-none" />
              </div>
              <div className="mt-4">
                <label className="block text-xs font-semibold text-black/50 uppercase tracking-wide mb-2">Video Testimonial (Optional)</label>
                <VideoInput 
                  videoLink={tForm.video_link} 
                  onVideoLinkChange={(val) => setTForm({ ...tForm, video_link: val })}
                  videoFile={tVideoFile}
                  onVideoFileChange={setTVideoFile}
                  recordedBlob={tRecordedBlob}
                  onRecordedBlobChange={setTRecordedBlob}
                />
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={() => saveT.mutate({ ...tForm, author_name: tForm.author_org })} disabled={!tForm.author_org || saveT.isPending} className="bg-black text-white hover:bg-black/80 rounded-full text-xs font-bold uppercase tracking-wider gap-2">
                  <Save className="w-3.5 h-3.5" /> {saveT.isPending ? "Saving..." : (editingT ? "Save Changes" : "Add Client")}
                </Button>
                {editingT && (
                  <Button variant="ghost" onClick={() => { 
                    setEditingT(null); 
                    setTForm({ quote: "", author_name: "", author_title: "", author_org: "", status: "published", video_link: "" }); 
                    setTVideoFile(null);
                    setTRecordedBlob(null);
                  }} className="text-xs text-black/40">Cancel</Button>
                )}
              </div>
            </div>
          </div>

          {testimonials.length === 0 ? (
            <p className="text-center py-8 text-black/30 text-sm">No clients listed yet. Add your first one above.</p>
          ) : (
            <div className="space-y-3">
              {testimonials.map((t) => (
                <div key={t.id} className="border border-black/8 rounded-xl p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm">{t.author_org || t.author_name}</p>
                    {t.quote && <p className="text-xs text-[#144fd9] truncate">{t.quote}</p>}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button variant="outline" size="sm" className="rounded-full text-xs" onClick={() => { 
                      setEditingT(t); 
                      setTForm({ 
                        quote: t.quote || "", 
                        author_name: t.author_name, 
                        author_title: t.author_title || "", 
                        author_org: t.author_org || "", 
                        status: t.status,
                        video_link: t.video_link || "",
                        video_file_url: t.video_file_url || ""
                      }); 
                    }}>Edit</Button>
                    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700" onClick={() => deleteT.mutate(t.id)}><Trash2 className="w-4 h-4" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}