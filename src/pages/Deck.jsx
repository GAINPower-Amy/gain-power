import React, { useEffect } from "react";

export default function Deck() {
  // We use an iframe to embed the large HTML presentation file
  return (
    <div className="w-full h-[calc(100vh-64px)]">
      <iframe 
        src="https://media.base44.com/files/public/698df6f8e4033c78a98bc691/defe99533_GAIN_Power_Funder_Plan_2026_v5.html" 
        className="w-full h-full border-0"
        title="GAIN Power Funder Plan 2026"
        allowFullScreen
      />
    </div>
  );
}