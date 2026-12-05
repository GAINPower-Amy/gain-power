import React, { useEffect, useRef, useState } from "react";
import { orgLogoSources } from "@/lib/orgLogo";

// Renders an organization's logo. If the stored image fails it steps to the
// organization's site icon, and shows the name's initial only when nothing
// loads at all.
export default function OrgLogo({
  org,
  className = "",
  imgClassName = "w-full h-full object-contain p-0.5",
  initialClassName = "text-2xl font-black text-slate-400 uppercase",
}) {
  const sources = orgLogoSources(org);
  const [index, setIndex] = useState(0);
  const imgRef = useRef(null);
  const src = sources[index];

  // Some hosts return a response the browser refuses to render without firing
  // an error event, which would leave the image box empty forever. So check the
  // element itself when the source changes, and again once it has had time to
  // settle.
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return undefined;
    const checkBroken = () => {
      if (img.complete && img.naturalWidth === 0) {
        setIndex((current) => current + 1);
      }
    };
    checkBroken();
    const timer = setTimeout(checkBroken, 2500);
    return () => clearTimeout(timer);
  }, [src]);

  return (
    <div className={`${className} ${src ? "bg-white" : "bg-slate-100"}`}>
      {src ? (
        <img
          ref={imgRef}
          src={src}
          alt={org?.org_name || ""}
          referrerPolicy="no-referrer"
          className={imgClassName}
          onError={() => setIndex((current) => current + 1)}
        />
      ) : (
        <span className={initialClassName}>{org?.org_name?.[0]}</span>
      )}
    </div>
  );
}