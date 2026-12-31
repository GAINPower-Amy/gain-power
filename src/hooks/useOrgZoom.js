import { useEffect, useRef, useState } from "react";

// The camera move, shared by every directory grid. Change ZOOM_MS to retime the
// whole transition; every fade is a share of it.
export const ZOOM_MS = 1100;
const ZOOM_EASE = [0.49, 0, 0.51, 1];
const PANEL_WIDTH_RATIO = 0.92;
const PANEL_MAX_WIDTH = 960;
const PANEL_HEIGHT_RATIO = 0.86;
const MOBILE_BREAKPOINT = 640;

const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const lockPageScroll = () => {
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
  document.body.style.overflow = "hidden";
};

const unlockPageScroll = () => {
  document.body.style.overflow = "";
  document.body.style.paddingRight = "";
};

// Owns the grid-to-panel move: measures the clicked card, scales the whole grid
// so that card lands where the panel sits, and opens the profile panel.
export default function useOrgZoom() {
  const [zoom, setZoom] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const ignoreNextPop = useRef(false);

  const openZoom = ({ org, cardEl, gridEl, cardId, gridId }) => {
    const cardRect = cardEl.getBoundingClientRect();
    const gridRect = gridEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const compact = vw < MOBILE_BREAKPOINT;
    const instant = prefersReducedMotion();
    const panelW = compact ? vw : Math.min(vw * PANEL_WIDTH_RATIO, PANEL_MAX_WIDTH);
    const panelH = compact ? vh : vh * PANEL_HEIGHT_RATIO;
    // The panel is as wide as the card is scaled up, so the card's box and the
    // panel's box are the same size at the start and end of the move.
    const scale = compact ? 1 : Math.max(panelW / cardRect.width, 1);
    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;
    const slug = org.slug || org.id;

    setZoom({
      org,
      slug,
      cardEl,
      cardId,
      gridId,
      compact,
      instant,
      scale,
      panelW,
      panelH,
      panelDx: compact ? 0 : cardCenterX - vw / 2,
      panelDy: compact ? 0 : cardCenterY - vh / 2,
      // Move the whole grid so the clicked card's centre lands on the panel's centre.
      gridX: compact ? 0 : (vw / 2 - gridRect.left) - scale * (cardCenterX - gridRect.left),
      gridY: compact ? 0 : (vh / 2 - gridRect.top) - scale * (cardCenterY - gridRect.top),
    });
    setIsOpen(true);
    setReady(false);
    lockPageScroll();
    window.history.pushState({ orgZoom: slug }, "", `/org/${slug}`);
  };

  const finishClose = (current) => {
    // Only the move that started this close may clear it: a card opened in the
    // meantime keeps its own panel.
    setZoom((active) => (active === current ? null : active));
    setReady(false);
    unlockPageScroll();
    window.setTimeout(() => current.cardEl?.focus?.(), 0);
  };

  const closeZoom = ({ fromHistory = false } = {}) => {
    if (!zoom || !isOpen) return;
    const current = zoom;
    const settle = current.instant ? 0 : ZOOM_MS;
    setIsOpen(false);
    setReady(false);
    window.setTimeout(() => finishClose(current), settle + 20);
    if (!fromHistory && window.history.state?.orgZoom) {
      ignoreNextPop.current = true;
      window.history.back();
    }
  };

  // The browser Back button closes the panel instead of leaving the page.
  useEffect(() => {
    const onPopState = () => {
      if (ignoreNextPop.current) {
        ignoreNextPop.current = false;
        return;
      }
      if (window.history.state?.orgZoom || !zoom) return;
      const current = zoom;
      setIsOpen(false);
      setReady(false);
      window.setTimeout(() => finishClose(current), (current.instant ? 0 : ZOOM_MS) + 20);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [zoom]);

  // The heavier profile tabs mount once the camera has landed.
  useEffect(() => {
    if (!zoom || !isOpen) return undefined;
    const timer = window.setTimeout(() => setReady(true), zoom.instant ? 0 : ZOOM_MS);
    return () => window.clearTimeout(timer);
  }, [zoom, isOpen]);

  // Page header, filters and footer step aside while the panel is open.
  useEffect(() => {
    document.documentElement.classList.toggle("org-zoom-open", isOpen);
    return () => document.documentElement.classList.remove("org-zoom-open");
  }, [isOpen]);

  useEffect(() => () => unlockPageScroll(), []);

  const share = (from, to) => ({
    delay: zoom?.instant ? 0 : (ZOOM_MS * from) / 1000,
    duration: zoom?.instant ? 0 : (ZOOM_MS * (to - from)) / 1000,
    ease: ZOOM_EASE,
  });

  const transitions = {
    move: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: "easeOut" }
        : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
    shade: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: "easeOut" }
        : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
    panelOpacity: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: "easeOut" }
        : (isOpen ? share(0.39, 0.88) : share(0.12, 0.61)),
    cardOpacity: zoom?.instant
      ? { duration: 0 }
      : (isOpen ? share(0.5, 0.88) : share(0.12, 0.5)),
    grid: zoom?.instant || zoom?.compact ? { duration: 0 } : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
  };

  const gridAnimate = (id) => (zoom && zoom.gridId === id && isOpen && !zoom.compact
    ? { x: zoom.gridX, y: zoom.gridY, scale: zoom.scale }
    : { x: 0, y: 0, scale: 1 });

  const gridProps = (id) => ({
    "data-zoom-grid": id,
    // While the panel is open the grid is scenery: neighbouring cards must not
    // take a second click.
    style: { transformOrigin: "0 0", pointerEvents: isOpen ? "none" : undefined },
    animate: gridAnimate(id),
    transition: transitions.grid,
  });

  return { zoom, isOpen, ready, openZoom, closeZoom, transitions, gridProps };
}