import React from "react";

export default function ContentShareCard({ title, subtitle, image, badgeText, accentColor = "#144fd9", cardRef }) {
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
      <div style={{ width: 12, background: accentColor, flexShrink: 0 }} />

      <div style={{
        flex: 1,
        padding: "56px 60px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}>
        <div>
          {badgeText && (
            <div style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 28,
            }}>
              <div style={{ width: 3, height: 24, background: accentColor }} />
              <span style={{
                fontSize: 16,
                fontWeight: 700,
                color: accentColor,
                textTransform: "uppercase",
                letterSpacing: 4,
              }}>
                {badgeText}
              </span>
            </div>
          )}

          <div style={{
            fontSize: title?.length > 40 ? 48 : 64,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
            letterSpacing: "-1px",
            marginBottom: 20,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            textTransform: "uppercase",
          }}>
            {title}
          </div>

          {subtitle && (
            <div style={{
              fontSize: 24,
              color: "rgba(255,255,255,0.6)",
              lineHeight: 1.4,
              marginBottom: 28,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}>
              {subtitle}
            </div>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 3, height: 18, background: accentColor }} />
          <span style={{
            fontSize: 15,
            color: "rgba(255,255,255,0.25)",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 3,
          }}>
            GAINPOWER.ORG
          </span>
        </div>
      </div>

      <div style={{
        width: 450,
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
        background: "#111111",
      }}>
        {image ? (
          <img
            src={image}
            alt={title}
            crossOrigin="anonymous"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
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
            {title?.[0]?.toUpperCase()}
          </div>
        )}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to right, #000000 0%, transparent 40%)",
        }} />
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