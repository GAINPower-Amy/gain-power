import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, ShoppingCart, CheckCircle2, Lock, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContentSocialShare from "../components/shared/ContentSocialShare";
import SecureDownloadButton from "../components/shared/SecureDownloadButton";
import PollWidget from "../components/resources/PollWidget";
import PageMeta from "../components/shared/PageMeta";

export default function DigitalResourceDetail() {
  const { id: paramId } = useParams();
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get("id");
  const resourceIdParam = paramId || queryId;
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: resource, isLoading } = useQuery({
    queryKey: ["resource", resourceIdParam],
    queryFn: async () => {
      if (!resourceIdParam) return null;
      try {
        const res = await base44.entities.DigitalResource.get(resourceIdParam);
        return res;
      } catch (e) {
        return null;
      }
    },
    enabled: !!resourceIdParam
  });
  
  const resourceId = resource?.id || resourceIdParam;

  const { data: purchases = [], refetch: refetchPurchases } = useQuery({
    queryKey: ["purchases", resourceId, user?.email],
    queryFn: () => base44.entities.DigitalResourcePurchase.filter({ 
      resource_id: resourceId, 
      buyer_email: user?.email,
      status: "completed"
    }),
    enabled: !!resourceId && !!user
  });

  const { data: progressRecords = [], refetch: refetchProgress } = useQuery({
    queryKey: ["learning-progress", resourceId, user?.email],
    queryFn: () => base44.entities.LearningProgress.filter({ 
      content_id: resourceId, 
      user_email: user?.email,
      content_type: "digital_resource"
    }),
    enabled: !!resourceId && !!user
  });

  const hasPurchased = purchases.length > 0 || (user && resource && resource.creator_email === user.email);
  const isCompleted = progressRecords.length > 0;

  const toggleProgress = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    setLoading(true);
    try {
      if (isCompleted) {
        await base44.entities.LearningProgress.delete(progressRecords[0].id);
      } else {
        await base44.entities.LearningProgress.create({
          user_email: user.email,
          content_type: "digital_resource",
          content_id: resource.id,
          content_title: resource.title,
          completed_at: new Date().toISOString()
        });
      }
      await refetchProgress();
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handlePurchase = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    
    if (resource.price === 0) {
      // Free resource, just create purchase record and download
      setLoading(true);
      await base44.entities.DigitalResourcePurchase.create({
        resource_id: resource.id,
        resource_title: resource.title,
        buyer_email: user.email,
        buyer_name: user.full_name,
        creator_email: resource.creator_email,
        amount_paid: 0,
        status: "completed"
      });
      await refetchPurchases();
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await base44.functions.invoke("checkoutDigitalResource", { resource_id: resource.id, success_url: window.location.href });
      if (res.data.url) {
        window.location.href = res.data.url;
      }
    } catch (e) {
      alert("Checkout failed. Please try again.");
    }
    setLoading(false);
  };

  if (isLoading || !resource) return <div className="py-24 text-center">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <PageMeta
        title={resource.title}
        description={resource.description ? resource.description.slice(0, 200) : ""}
        image={resource.share_image || resource.cover_image}
        imageAlt={resource.share_image_alt || resource.title}
      />
      <Link to="/DigitalMarketplace" className="inline-flex items-center gap-1.5 text-xs text-black/40 hover:text-black mb-8 uppercase tracking-wider font-semibold">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
      </Link>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          {resource.cover_image ? (
            <img src={resource.cover_image} alt={resource.title} className="w-full rounded-2xl border" />
          ) : (
            <div className="aspect-video bg-slate-100 rounded-2xl flex items-center justify-center border">
              <Download className="w-16 h-16 text-black/20" />
            </div>
          )}
        </div>
        
        <div>
          <div className="inline-block bg-black/5 text-black/60 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
            {resource.category.replace(/_/g, " ")}
          </div>
          <h1 className="text-3xl font-black mb-4">{resource.title}</h1>
          <div className="mb-6">
            <Button onClick={toggleProgress} variant="outline" size="sm" className="gap-2" disabled={loading}>
              {isCompleted ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Circle className="w-4 h-4 text-black/40" />}
              {isCompleted ? "Completed" : "Mark as Completed"}
            </Button>
          </div>
          <p className="text-black/60 mb-6 whitespace-pre-wrap">{resource.description}</p>
          <div className="text-sm text-black/50 mb-8 border-b pb-8">
            Created by <span className="font-bold text-black">{resource.creator_name}</span>
            <div className="mt-6">
              <PollWidget contentType="training" contentId={resource.id} />
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border">
            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-bold">Price</span>
              <span className="text-3xl font-black">{resource.price > 0 ? `$${resource.price}` : 'Free'}</span>
            </div>

            {hasPurchased ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 text-green-600 font-bold bg-green-50 py-2 rounded-lg">
                  <CheckCircle2 className="w-5 h-5" /> You have access
                </div>
                <SecureDownloadButton resourceId={resource.id} className="w-full py-6 text-lg rounded-xl" />
              </div>
            ) : (
              <Button onClick={handlePurchase} disabled={loading} className="w-full py-6 text-lg rounded-xl gap-2 bg-[#144fd9] hover:bg-[#144fd9]/90 text-white">
                {loading ? "Processing..." : resource.price > 0 ? <><ShoppingCart className="w-5 h-5" /> Purchase Access</> : <><Download className="w-5 h-5" /> Get for Free</>}
              </Button>
            )}
            
            <p className="text-center text-xs text-black/40 mt-4 flex items-center justify-center gap-1">
              <Lock className="w-3 h-3" /> Secure payment processing
            </p>
            <div className="mt-4">
              <ContentSocialShare 
                title={resource.title} 
                subtitle={resource.creator_name ? `By ${resource.creator_name}` : ""} 
                image={resource.cover_image} 
                badgeText={resource.category?.replace(/_/g, " ") || "RESOURCE"} 
                accentColor="#bffa30" 
                shareText={`Check out this digital resource: ${resource.title} on GAIN Power.`} 
                shareUrl={window.location.href} 
                className="w-full bg-white text-black border-black/10 hover:bg-black/5" 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}