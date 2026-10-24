import React from "react";

const initialsOf = (name) => {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

/**
 * The real user icon for a member card: the member's own photo when they have
 * one, otherwise their initials. Deliberately never a stock photo of other people.
 */
export default function MemberAvatar({ name, headshot, accent }) {
  return (
    <div
      className="w-full rounded-xl mb-3 flex items-center justify-center py-5"
      style={{ background: `linear-gradient(135deg, ${accent}18, #ffffff)` }}
    >
      {headshot ? (
        <img
          src={headshot}
          alt={name || ""}
          className="w-20 h-20 rounded-full object-cover object-center ring-4 ring-white shadow-sm"
        />
      ) : (
        <div
          className="w-20 h-20 rounded-full bg-black ring-4 ring-white shadow-sm flex items-center justify-center"
          aria-hidden="true"
        >
          <span className="text-white font-black text-2xl tracking-wide">{initialsOf(name)}</span>
        </div>
      )}
    </div>
  );
}