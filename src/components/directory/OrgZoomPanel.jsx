import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, X } from "lucide-react";
import { OrgProfileView } from "@/pages/OrgProfile";
import OrgPanelIntro from "@/components/directory/OrgPanelIntro";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// The organization profile, opened as a large panel by the directory's zoom move.
// It renders the same profile component as /org/:slug, so visibility rules,
// premium locks and the claim button are identical in both places.
export default function OrgZoomPanel({ zoom, open, ready, onClose, transitions }) {
  const panelRef = useRef(null);

  // Escape closes from anywhere in the dialog, including after a click on its
  // blank space has moved focus to the document.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Focus moves into the dialog; the directory puts it back on the card on close.
  useEffect(() => {
    panelRef.current?.querySelector(FOCUSABLE)?.focus?.();
  }, []);

  const keepFocusInside = (event) => {
    if (event.key !== "Tab") return;
    const nodes = Array.from(panelRef.current?.querySelectorAll(FOCUSABLE) || [])
      .filter((node) => node.offsetParent !== null);
    if (nodes.length === 0) return;
    const first = nodes[0];
    const last = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const closed = zoom.compact
    ? { x: 0, y: 12, scale: 1, opacity: 0 }
    : { x: zoom.panelDx, y: zoom.panelDy, scale: 1 / zoom.scale, opacity: 0 };
  const opened = { x: 0, y: 0, scale: 1, opacity: 1 };

  return createPortal(
    <>
      <motion.div
        className="fixed inset-0 z-[60] bg-black/45 pointer-events-none"
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: open ? 1 : 0 }}
        transition={transitions.shade}
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-zoom-title"
        className={`fixed inset-0 z-[61] bg-white flex flex-col overflow-hidden ${zoom.compact ? "" : "m-auto shadow-2xl"}`}
        style={zoom.compact ? undefined : { width: zoom.panelW, height: zoom.panelH, borderRadius: 18 }}
        initial={closed}
        animate={open ? opened : closed}
        transition={{
          x: transitions.move,
          y: transitions.move,
          scale: transitions.move,
          opacity: transitions.panelOpacity,
        }}
        onKeyDown={keepFocusInside}
      >
        <span id="org-zoom-title" className="sr-only">{zoom.org.org_name}</span>

        <div className="flex items-center justify-between gap-3 px-3 sm:px-4 py-2.5 border-b border-black/10 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold text-black/70 hover:text-black hover:bg-black/5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to directory
          </button>
          <div className="flex items-center gap-1">
            <Link
              to={`/org/${zoom.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-black/70 hover:text-black hover:bg-black/5 transition-colors"
            >
              Open full page <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close organization profile"
              className="inline-flex items-center justify-center rounded-full w-9 h-9 text-black/60 hover:text-black hover:bg-black/5 transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain">
          <OrgProfileView
            slug={zoom.slug}
            initialOrg={zoom.org}
            embedded
            deferHeavy={!ready}
            intro={(org, ctx) => <OrgPanelIntro org={org} user={ctx.user} />}
          />
        </div>
      </motion.div>
    </>,
    document.body
  );
}