import React, { useEffect, useRef, useState } from "react";
import { isValidImageUrl } from "@/lib/orgLogo";

// Organization cover image. Falls back to the caller's placeholder when the
// image is missing, or when the host serves something the browser cannot
// render — imported covers often point at pages that no longer exist.
export default function OrgCover({ src, alt = "", className = "", fallback = null }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);
  const usable = isValidImageUrl(src) && !failed;

  // A response the browser refuses to render does not always fire an error
  // event, so also check the element once it has had time to settle.
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return undefined;
    const checkBroken = () => {
      if (img.complete && img.naturalWidth === 0) setFailed(true);
    };
    checkBroken();
    const timer = setTimeout(checkBroken, 2500);
    return () => clearTimeout(timer);
  }, [src, failed]);

  if (!usable) return fallback;

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
    />
  );
}