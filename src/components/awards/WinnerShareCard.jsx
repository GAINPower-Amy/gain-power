import React from "react";

const BROADER_COLORS = {
  creative_communications: "#eb00b0",
  inspirational_orgs: "#12ccf7",
  powerful_programs: "#bffa30",
  transformational_talent: "#48f1d0",
  transformative_technology: "#144fd9",
};

/**
 * The visual card rendered off-screen and captured by html2canvas.
 * Fixed 1200x627 (OG image ratio). Must be attached to the DOM to capture.
 */
export default function WinnerShareCard({ winner, cardRef }) {
  const accentColor = BROADER_COLORS[winner.broader_category] || "#bffa30";
  const isDark = ["#144fd9", "#eb00b0"].includes(accentColor);

  return (
    <div
      ref={cardRef}
      style={{
        width: 1200,
        height: 627,
        background: "#0a0a0a",
        display: "flex",
        flexDirection: "row",
        alignItems: "stretch",
        fontFamily: "'Poppins', 'Inter', sans-serif",
        position: "absolute",
        left: -9999,
        top: -9999,
        overflow: "hidden",
      }}
    >
      {/* Accent left bar */}
      <div style={{ width: 10, background: accentColor, flexShrink: 0 }} />

      {/* Left: text content */}
      <div style={{
        flex: 1,
        padding: "60px 56px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}>
        {/* Top: Logo + label */}
        <div>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: `${accentColor}22`,
            borderRadius: 99,
            padding: "8px 18px",
            marginBottom: 32,
          }}>
            <span style={{ fontSize: 14, fontWeight: 700, color: accentColor, textTransform: "uppercase", letterSpacing: 2 }}>
              🏆 GAIN Power IDEA Awards
            </span>
          </div>

          <div style={{ fontSize: 13, color: "rgba(255,255,255,0.4)", textTransform: "uppercase", letterSpacing: 3, marginBottom: 10 }}>
            {winner.cycle_label}
          </div>

          <div style={{ fontSize: 44, fontWeight: 900, color: "#ffffff", lineHeight: 1.1, textTransform: "uppercase", marginBottom: 16 }}>
            {winner.nominee_name}
          </div>

          {winner.nominee_org && (
            <div style={{ fontSize: 18, color: "rgba(255,255,255,0.5)", marginBottom: 24 }}>
              {winner.nominee_org}
            </div>
          )}

          <div style={{
            background: accentColor,
            color: isDark ? "#ffffff" : "#000000",
            display: "inline-block",
            padding: "10px 22px",
            borderRadius: 99,
            fontSize: 15,
            fontWeight: 800,
            textTransform: "uppercase",
            letterSpacing: 1,
          }}>
            {winner.placement === "winner" ? "🏆 Winner" : winner.placement === "runner_up" ? "🥈 Runner-Up" : "⭐ Honorable Mention"}
            {" — "}
            {winner.category_name}
          </div>
        </div>

        {/* Bottom: gainpower.org */}
        <div style={{ fontSize: 16, color: "rgba(255,255,255,0.25)", fontWeight: 600, letterSpacing: 1 }}>
          gainpower.org/Awards
        </div>
      </div>

      {/* Right: headshot */}
      <div style={{
        width: 320,
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
        background: "#1a1a1a",
      }}>
        {winner.nominee_headshot ? (
          <img
            src={winner.nominee_headshot}
            alt={winner.nominee_name}
            crossOrigin="anonymous"
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 100,
            fontWeight: 900,
            color: accentColor,
            background: `${accentColor}15`,
          }}>
            {winner.nominee_name?.[0]?.toUpperCase()}
          </div>
        )}
        {/* Gradient overlay on photo */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to right, #0a0a0a 0%, transparent 40%)",
        }} />
        {/* Accent bottom strip */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 6,
          background: accentColor,
        }} />
      </div>
    </div>
  );
}