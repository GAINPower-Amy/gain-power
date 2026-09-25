import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Megaphone, CheckCircle, Upload, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const PLACEMENTS = [
  { id: "home_sidebar", name: "Home Page Sidebar", price: 1200, dims: "300×600px (vertical, 1:2)", desc: "Premium visibility on the GAIN Power homepage — seen by every signed-in member on landing." },
  { id: "global_bottom", name: "Global Bottom Banner", price: 1000, dims: "1200×150px (wide, 8:1)", desc: "Persistent banner at the bottom of every page across the entire platform." },
  { id: "directory_sidebar", name: "Directory Sidebar", price: 750, dims: "300×600px (vertical, 1:2)", desc: "Vertical ad in the organization directory sidebar — high-intent browsing audience." },
  { id: "jobs_sidebar", name: "Jobs Sidebar", price: 600, dims: "300×600px (vertical, 1:2)", desc: "Sidebar ad on the job board — reaches active job seekers and recruiters." },
  { id: "activity_feed", name: "Activity Feed Banner", price: 500, dims: "1200×250px (landscape, ~5:1)", desc: "Horizontal banner in the community activity feed — social, engaged audience." },
  { id: "article_inline", name: "Article Inline Banner", price: 400, dims: "1200×300px (landscape, 4:1)", desc: "Inline banner within thought leadership articles — readers in learning mode." },
  { id: "resources_sidebar", name: "Resources Sidebar", price: 300, dims: "300×600px (vertical, 1:2)", desc: "Sidebar ad on the resources hub — budget-friendly entry point." }
];

export default function AdvertiseWithGAIN() {
  const [user, setUser] = useState(null);
  const [placement, setPlacement] = useState("home_sidebar");
  const [title, setTitle] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") setSuccess(true);
  }, []);

  const uploadFile = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file (PNG or JPG).");
      return;
    }
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setImageUrl(file_url);
      toast.success("Banner image uploaded.");
    } catch (err) {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleUpload = (e) => uploadFile(e.target.files?.[0]);

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          uploadFile(file);
          return;
        }
      }
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !imageUrl || !linkUrl.trim()) {
      toast.error("Please fill in all fields and upload a banner image.");
      return;
    }
    if (!placement) {
      toast.error("Please select an ad placement.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await base44.functions.invoke("checkoutAdPlacement", {
        placement,
        title: title.trim(),
        partner_name: partnerName.trim(),
        image_url: imageUrl,
        link_url: linkUrl.trim()
      });
      if (res?.data?.url) {
        window.location.href = res.data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err) {
      toast.error(err?.message || "Could not start checkout. Please try again.");
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-black/40" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-3xl font-black mb-3">Payment Received!</h1>
        <p className="text-black/60 text-lg mb-8">
          Your ad has been submitted for review. Our team will approve it within 1–2 business days, and you'll receive an email confirmation once it goes live. Ads run for 30 days from approval.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/"><Button variant="outline">Back to Home</Button></Link>
          <Link to="/AdvertiseWithGAIN"><Button className="bg-[#144fd9] text-white">Place Another Ad</Button></Link>
        </div>
      </div>
    );
  }

  const selectedPlacement = PLACEMENTS.find(p => p.id === placement);

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-[#12ccf7]/10 text-[#144fd9] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
          <Megaphone className="w-4 h-4" /> Advertising
        </div>
        <h1 className="text-4xl font-black mb-3">Advertise on GAIN Power</h1>
        <p className="text-black/60 text-lg max-w-2xl mx-auto">
          Reach the pro-democracy workforce. Sponsored banner ads run for 30 days on high-traffic pages across the platform. All ads are reviewed and approved before going live.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Placement picker + ad details */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">1. Choose a Placement</h2>
            <div className="space-y-2">
              {PLACEMENTS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setPlacement(p.id)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${placement === p.id ? "border-[#144fd9] bg-blue-50" : "border-black/10 hover:border-black/30"}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-sm">{p.name}</p>
                      <p className="text-xs text-black/50 mt-1">{p.desc}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-black text-lg">${p.price}</p>
                      <p className="text-[10px] text-black/40">/30 days</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Ad creative + checkout */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">2. Ad Details</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-black/60">Campaign Title (internal)</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Summer Voter Drive 2026" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-black/60">Partner / Organization Name</Label>
                <Input value={partnerName} onChange={e => setPartnerName(e.target.value)} placeholder="e.g. Acme Organizing" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-black/60">Banner Image</Label>
                <p className="text-[11px] text-black/45 mt-0.5">
                  Recommended size for <strong>{selectedPlacement?.name}</strong>: <strong>{selectedPlacement?.dims}</strong>. Use a high-resolution PNG or JPG under <strong>2&nbsp;MB</strong>. Keep text minimal — banners render small on mobile. Avoid busy backgrounds; bold colors and a clear logo read best.
                </p>
                <div className="mt-2">
                  {imageUrl ? (
                    <div className="relative">
                      <img src={imageUrl} alt="Banner preview" className="w-full h-32 object-cover rounded-lg border border-black/10" />
                      <button onClick={() => setImageUrl("")} className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">Replace</button>
                    </div>
                  ) : (
                    <label
                      tabIndex={0}
                      onPaste={handlePaste}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => { e.preventDefault(); uploadFile(e.dataTransfer.files?.[0]); }}
                      className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-black/20 rounded-lg cursor-pointer hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#12ccf7]/40 ${uploading ? "opacity-50" : ""}`}
                    >
                      {uploading ? (
                        <Loader2 className="w-6 h-6 animate-spin text-black/40" />
                      ) : (
                        <>
                          <Upload className="w-6 h-6 text-black/40 mb-1" />
                          <span className="text-xs text-black/50">Click, drag, or paste (Ctrl/⌘+V) to upload · PNG / JPG, max 2MB</span>
                        </>
                      )}
                      <input type="file" accept="image/png,image/jpeg" onChange={handleUpload} className="hidden" disabled={uploading} />
                    </label>
                  )}
                </div>
              </div>
              <div>
                <Label className="text-xs font-semibold text-black/60">Click-Through URL</Label>
                <Input value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="https://your-site.org/campaign" className="mt-1" />
              </div>
            </div>
          </div>

          <div className="bg-black/5 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-semibold text-black/40 uppercase tracking-wider">Selected</p>
                <p className="font-bold">{selectedPlacement?.name}</p>
              </div>
              <div className="text-right">
                <p className="font-black text-2xl">${selectedPlacement?.price}</p>
                <p className="text-xs text-black/50">30-day run</p>
              </div>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={submitting || uploading}
              className="w-full bg-[#144fd9] text-white h-11"
            >
              {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Redirecting to checkout…</> : <><ExternalLink className="w-4 h-4 mr-2" /> Purchase & Submit for Review</>}
            </Button>
            <p className="text-[10px] text-black/40 text-center mt-3">
              Payment is processed securely via Stripe. Ads are reviewed by GAIN Power staff before going live. Rejected ads receive a full refund.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}