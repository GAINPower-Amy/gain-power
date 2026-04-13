import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SecureDownloadButton({ resourceId, className, text = "Download Resource", variant = "default" }) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await base44.functions.invoke("secureResourceDownload", { resource_id: resourceId });
      
      if (res.data.signed_url) {
        window.open(res.data.signed_url, '_blank');
      } else if (res.data.error) {
        alert("Error: " + res.data.error);
      }
    } catch (e) {
      console.error(e);
      alert("Failed to access secure download. Make sure you are logged in and have purchased this resource.");
    }
    setDownloading(false);
  };

  return (
    <Button onClick={handleDownload} disabled={downloading} className={`gap-2 ${className}`} variant={variant}>
      <Download className="w-5 h-5" /> {downloading ? "Preparing..." : text}
    </Button>
  );
}