import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Megaphone, CheckCircle, Upload, ExternalLink, Loader2, BadgeCheck, Building2 } from "lucide-react";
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

// An organization is considered "approved" (auto-eligible for ads) when it has
// been verified by GAIN staff OR is publicly listed in the directory. Either
// signal represents a one-time admin approval of the organization itself.
function isOrgApproved(org) {
  return !!org && (org.is_verified === true || org.listing_status === "public");
}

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
  const [orgId, setOrgId] = useState("");

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") setSuccess(true);
  }, []);

  // Load the approved organizations this user manages — ads are associated with
  // an org so the one-time org approval can carry through to the ad.
  const { data: orgs = [], isLoading: orgsLoading } = useQuery({
    queryKey: ["my-orgs-for-ads"],
    queryFn: async () => {
      const me = await base44.auth.me();
      setUser(me);
      const response = await base44.functions.invoke("getMyOrganizations", {});
      const managed = response?.data?.organizations || [];
      return managed
        .map(item => item.organization)
        .filter(org => org && org.status === "approved");
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (!orgId && orgs.length) setOrgId(orgs[0].id);
  }, [orgs, orgId]);

  const selectedOrg = orgs.find(o => o.id === orgId);
  const orgApproved = isOrgApproved(selectedOrg);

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
        partner_name: partnerName.trim() || selectedOrg?.org_name || "",
        image_url: imageUrl,
        link_url: linkUrl.trim(),
        purchaser_org_id: orgId || ""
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
          {orgApproved
            ? "Your organization is already approved on GAIN Power, so your ad is now live and will run for 30 days."
            : "Your ad has been submitted for review. Once your organization is verified by GAIN Power staff, your ad will go live automatically — you only need approval once. Ads run for 30 days from approval."}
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
          Reach the pro-democracy workforce. Sponsored banner ads run for 30 days on high-traffic pages across the platform. We approve organizations once — verified orgs skip per-ad review and go live immediately after payment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Org + Placement picker */}
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">1. Select Organization</h2>
            {orgsLoading ? (
              <div className="flex items-center gap-2 text-sm text-black/40 p-4"><Loader2 className="w-4 h-4 animate-spin" /> Loading your organizations…</div>
            ) : orgs.length === 0 ? (
              <div className="p-4 rounded-xl border border-black/10 bg-black/5 text-sm text-black/60">
                <Building2 className="w-5 h-5 text-black/30 mb-2" />
                No approved organization is linked to your account. You can still advertise — your ad will be reviewed manually. To get verified and skip future ad reviews, <Link to="/Apply?intent=org" className="text-[#144fd9] font-semibold underline">create or claim an organization page</Link>.
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  {orgs.map(o => {
                    const approved = isOrgApproved(o);
                    return (
                      <button
                        key={o.id}
                        onClick={() => setOrgId(o.id)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all ${orgId === o.id ? "border-[#144fd9] bg-blue-50" : "border-black/10 hover:border-black/30"}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-bold text-sm truncate">{o.org_name}</p>
                            <p className="text-xs text-black/50 mt-0.5">{o.primary_location || "—"}</p>
                          </div>
                          {approved ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-green-700 bg-green-100 px-2 py-1 rounded-full shrink-0">
                              <BadgeCheck className="w-3 h-3" /> Verified
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-1 rounded-full shrink-0">
                              Pending
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                {selectedOrg && (
                  <div className={`mt-3 p-3 rounded-lg text-xs ${orgApproved ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"}`}>
                    {orgApproved
                      ? "✓ This organization is verified. Your ad goes live automatically after payment — no per-ad review needed."
                      : "This organization isn't verified yet. Your ad will be reviewed once, and as soon as your organization is approved it (and future ads) will go live automatically."}
                  </div>
                )}
              </>
            )}
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">2. Choose a Placement</h2>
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
            <h2 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3">3. Ad Details</h2>
            <div className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-black/60">Campaign Title (internal)</Label>
                <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Summer Voter Drive 2026" className="mt-1" />
              </div>
              <div>
                <Label className="text-xs font-semibold text-black/60">Partner / Organization Name</Label>
                <Input value={partnerName} onChange={e => setPartnerName(e.target.value)} placeholder={selectedOrg?.org_name || "e.g. Acme Organizing"} className="mt-1" />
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
              {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Redirecting to checkout…</> : <><ExternalLink className="w-4 h-4 mr-2" /> {orgApproved ? "Purchase & Go Live" : "Purchase & Submit for Review"}</>}
            </Button>
            <p className="text-[10px] text-black/40 text-center mt-3">
              {orgApproved
                ? "Payment is processed securely via Stripe. Your organization is verified, so your ad goes live immediately after payment."
                : "Payment is processed securely via Stripe. Ads from unverified organizations are reviewed once by GAIN Power staff; once your org is approved, future ads go live automatically. Rejected ads receive a full refund."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}