import React from "react";

// Official IDEA Awards brand palette mapped to broader categories
const CATEGORY_COLORS = {
  creative_communications:   "#48F1D0",
  inspirational_orgs:        "#FFAFFC",
  powerful_programs:         "#BFFA30",
  transformational_talent:   "#F720BB",
  transformative_technology: "#144FD9",
};

// For text contrast on accent color
const DARK_TEXT_COLORS = ["#BFFA30", "#48F1D0", "#FFAFFC"];

/**
 * Off-screen 1200×627 card captured by html2canvas.
 * Follows IDEA Awards brand: black bg, single accent color, left vertical bar,
 * IBM Plex Sans Condensed headings, Poppins body, grayscale photo.
 */
export default function WinnerShareCard({ winner, cardRef }) {
  const accentColor = CATEGORY_COLORS[winner.broader_category] || "#BFFA30";
  const textOnAccent = DARK_TEXT_COLORS.includes(accentColor) ? "#000000" : "#FFFFFF";

  return (
    <div
      ref={cardRef}
      style={{
        width: 1200,
        height: 627,
        background: "#000000",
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
      {/* Brand left accent bar */}
      <div style={{ width: 12, background: accentColor, flexShrink: 0 }} />

      {/* Left: text content */}
      <div style={{
        flex: 1,
        padding: "56px 60px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}>
        {/* Top */}
        <div>
          {/* Eyebrow — IBM Plex Sans Condensed style */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 28,
          }}>
            <div style={{ width: 3, height: 24, background: accentColor }} />
            <span style={{
              fontSize: 13,
              fontWeight: 700,
              color: accentColor,
              textTransform: "uppercase",
              letterSpacing: 4,
            }}>
              POWERFUL IDEA AWARDS · {winner.cycle_label?.toUpperCase()}
            </span>
          </div>

          {/* Nominee name — massive, all caps */}
          <div style={{
            fontSize: winner.nominee_name?.length > 20 ? 56 : 72,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 0.95,
            textTransform: "uppercase",
            letterSpacing: "-1px",
            marginBottom: 20,
          }}>
            {winner.nominee_name}
          </div>

          {/* Org */}
          {winner.nominee_org && (
            <div style={{
              fontSize: 18,
              color: "rgba(255,255,255,0.45)",
              textTransform: "uppercase",
              letterSpacing: 2,
              marginBottom: 28,
            }}>
              {winner.nominee_org}
            </div>
          )}

          {/* Placement + category badge */}
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0,
          }}>
            <div style={{
              background: accentColor,
              color: textOnAccent,
              padding: "10px 24px",
              fontSize: 14,
              fontWeight: 900,
              textTransform: "uppercase",
              letterSpacing: 2,
            }}>
              {winner.placement === "winner" ? "🏆 WINNER" : winner.placement === "runner_up" ? "🥈 RUNNER-UP" : "⭐ HONORABLE MENTION"}
            </div>
            <div style={{
              background: "rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.7)",
              padding: "10px 24px",
              fontSize: 14,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 1,
            }}>
              {winner.category_name}
            </div>
          </div>
        </div>

        {/* Bottom: branding */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 3, height: 18, background: accentColor }} />
          <span style={{
            fontSize: 15,
            color: "rgba(255,255,255,0.25)",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 3,
          }}>
            GAINPOWER.ORG/POWERFULIDEA
          </span>
        </div>
      </div>

      {/* Right: headshot (grayscale per brand guidelines) */}
      <div style={{
        width: 340,
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
        background: "#111111",
      }}>
        {winner.nominee_headshot ? (
          <img
            src={winner.nominee_headshot}
            alt={winner.nominee_name}
            crossOrigin="anonymous"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "grayscale(100%)",
            }}
          />
        ) : (
          <div style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 120,
            fontWeight: 900,
            color: accentColor,
            background: `${accentColor}15`,
          }}>
            {winner.nominee_name?.[0]?.toUpperCase()}
          </div>
        )}
        {/* Gradient fade to black on left edge */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to right, #000000 0%, transparent 35%)",
        }} />
        {/* Bottom accent bar */}
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          background: accentColor,
        }} />
      </div>
    </div>
  );
}