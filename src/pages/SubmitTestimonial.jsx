import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, Quote, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoInput from "@/components/shared/VideoInput";
import { toast } from "sonner";

export default function SubmitTestimonial() {
  const [user, setUser] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin(window.location.href);
      const me = await base44.auth.me();
      setUser(me);
      
      // Pre-fill name if available
      setForm(prev => ({
        ...prev,
        author_name: me.full_name || ""
      }));
    })();
  }, []);

  const [form, setForm] = useState({ 
    quote: "", 
    author_name: "", 
    author_title: "", 
    author_org: "", 
    status: "pending", 
    video_link: "", 
    featured_image: "" 
  });
  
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

  const submitM = useMutation({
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
      return base44.entities.SiteTestimonial.create(payload);
    },
    onSuccess: () => { 
      setSubmitted(true);
      toast.success("Testimonial submitted successfully!");
    },
    onError: (err) => {
      toast.error("Failed to submit testimonial: " + err.message);
    }
  });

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

  if (submitted) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-black uppercase tracking-tight mb-4">Thank You!</h1>
        <p className="text-black/60 leading-relaxed mb-8">
          Your testimonial has been successfully submitted and is pending review by our team. We appreciate you sharing your experience with GAIN Power!
        </p>
        <Button onClick={() => navigate("/")} className="bg-black text-white hover:bg-black/80 rounded-full px-8">
          Return to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight flex items-center gap-3">
          <Quote className="w-8 h-8 text-[#12ccf7]" /> Share Your Story
        </h1>
        <p className="text-black/60 mt-2 text-lg">Tell us how GAIN Power has helped you or your organization.</p>
      </div>

      <div className="bg-white border border-black/10 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-black/80 mb-2">Your Testimonial Quote <span className="text-red-500">*</span></label>
            <textarea 
              value={form.quote} 
              onChange={e => setForm({ ...form, quote: e.target.value })} 
              rows={4} 
              className="w-full border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/30 resize-none" 
              placeholder="What has been your experience using GAIN Power? How has it helped you?" 
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-black/80 mb-2">Your Name <span className="text-red-500">*</span></label>
              <input 
                value={form.author_name} 
                onChange={e => setForm({ ...form, author_name: e.target.value })} 
                className="w-full border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/30" 
                placeholder="Jane Doe" 
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-black/80 mb-2">Your Title</label>
              <input 
                value={form.author_title} 
                onChange={e => setForm({ ...form, author_title: e.target.value })} 
                className="w-full border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/30" 
                placeholder="e.g. Campaign Manager" 
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-black/80 mb-2">Organization</label>
              <input 
                value={form.author_org} 
                onChange={e => setForm({ ...form, author_org: e.target.value })} 
                className="w-full border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:border-black/30 focus:ring-1 focus:ring-black/30" 
                placeholder="e.g. GAIN Power" 
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-black/80 mb-1">Profile Photo (Headshot)</label>
            <p className="text-xs text-black/50 mb-3">Recommended size: 400x400px. Your photo will be cropped into a circle.</p>
            <div className="flex items-center gap-5">
              {(headshotPreview) ? (
                <img src={headshotPreview} alt="Preview" className="w-16 h-16 rounded-full object-cover border border-black/10" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-black/5 flex items-center justify-center text-black/30 font-semibold border border-black/10">
                  {form.author_name ? form.author_name[0].toUpperCase() : "?"}
                </div>
              )}
              <label className="cursor-pointer px-5 py-2.5 border border-black/10 rounded-xl text-sm font-medium hover:bg-black/5 transition-colors">
                Choose Image
                <input type="file" accept="image/*" className="hidden" onChange={handleHeadshotChange} />
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-black/10">
            <h3 className="text-lg font-bold mb-1">Make it Stand Out</h3>
            <p className="text-sm text-black/50 mb-6">Add a video message or a large featured photo to be displayed alongside your quote.</p>
            
            <div className="space-y-8">
              <div>
                <label className="block text-sm font-semibold text-black/80 mb-1">1. Add a Large Photo Embed</label>
                <p className="text-xs text-black/50 mb-3">Recommended size: 1280x720px (16:9 ratio). This image will be displayed prominently next to your quote.</p>
                <div className="flex flex-col gap-3">
                  {(featuredImagePreview) && (
                    <img src={featuredImagePreview} alt="Featured Preview" className="w-full md:w-2/3 aspect-video object-cover rounded-xl border border-black/10" />
                  )}
                  <label className="cursor-pointer self-start px-5 py-2.5 border border-black/10 rounded-xl text-sm font-medium hover:bg-black/5 transition-colors">
                    Upload Large Photo
                    <input type="file" accept="image/*" className="hidden" onChange={handleFeaturedImageChange} />
                  </label>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="h-px bg-black/10 flex-1"></div>
                  <span className="text-xs font-bold text-black/40 uppercase">OR</span>
                  <div className="h-px bg-black/10 flex-1"></div>
                </div>
                
                <label className="block text-sm font-semibold text-black/80 mb-3">2. Add a Video Message</label>
                <VideoInput 
                  videoLink={form.video_link} 
                  onVideoLinkChange={(val) => setForm({ ...form, video_link: val })}
                  videoFile={videoFile}
                  onVideoFileChange={setVideoFile}
                  recordedBlob={recordedBlob}
                  onRecordedBlobChange={setRecordedBlob}
                />
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-black/10 flex justify-end">
            <Button 
              onClick={() => submitM.mutate()} 
              disabled={!form.quote || !form.author_name || submitM.isPending} 
              className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 text-sm font-bold uppercase tracking-wider flex items-center gap-2"
            >
              {submitM.isPending ? "Submitting..." : (
                <>
                  <Send className="w-4 h-4" /> Submit Testimonial
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}