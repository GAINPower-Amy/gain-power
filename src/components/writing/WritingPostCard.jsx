import React from "react";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import { format } from "date-fns";

const CURSIVE = "'Caveat', cursive";

export default function WritingPostCard({ item, accent, sourceName, index = 0 }) {
  if (!item) return null;

  const date = item.pubDate
    ? (() => { try { return format(new Date(item.pubDate), "MMM d, yyyy"); } catch { return ""; } })()
    : "";
  const raw = item.excerpt || "";
  const excerpt = raw.length > 100 ? raw.slice(0, 100).trim() + "…" : raw;

  return (
    <motion.a
      href={item.link}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className="group flex flex-col bg-white border border-gray-200 rounded-sm overflow-hidden hover:shadow-lg transition-shadow duration-200"
    >
      <div className="aspect-[4/3] overflow-hidden bg-gray-100">
        {item.image ? (
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: accent }}>
            <span className="text-2xl text-white/70" style={{ fontFamily: CURSIVE }}>{sourceName}</span>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-2 p-4 flex-1">
        {date && (
          <span className="font-mono text-[10px] uppercase tracking-wider text-gray-400">{date}</span>
        )}
        <h3 className="font-bold text-sm leading-snug line-clamp-2 text-black">{item.title}</h3>
        {excerpt && <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{excerpt}</p>}
        <span
          className="mt-auto flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
          style={{ color: accent }}
        >
          Read article <ExternalLink className="w-3 h-3" />
        </span>
      </div>
    </motion.a>
  );
}