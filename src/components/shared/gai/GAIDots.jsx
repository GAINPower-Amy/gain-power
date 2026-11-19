import React, { useEffect, useRef } from "react";

const CELL = 14;
const REACH = 18;
const HOLD = 500;
const FADE = 400;
const GREY = "rgba(0, 0, 0, 0.10)";
const ACCENTS = ["#12ccf7", "#bffa30", "#144fd9"];

// Dot grid behind the messages. Every dot is the same faint grey at rest; dots the
// cursor passes over briefly take a brand colour and grow. They never move.
export default function GAIDots({ hostRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    host.classList.add("gai-has-dots");

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let dpr = 1;
    let frame = 0;
    let pointer = null;
    const lit = new Map();

    const dot = (x, y, radius, color, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, 6.2832);
      ctx.fill();
    };

    const draw = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      let active = false;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = col * CELL + 7;
          const y = row * CELL + 7;
          const key = `${col},${row}`;
          const hit = lit.get(key);
          dot(x, y, 1.1, GREY, 1);
          if (!hit) continue;
          const left = hit.until - now;
          if (left <= -FADE) {
            lit.delete(key);
            continue;
          }
          const alpha = left >= 0 ? 1 : 1 + left / FADE;
          const near =
            pointer && (x - pointer.x) * (x - pointer.x) + (y - pointer.y) * (y - pointer.y) <= REACH * REACH;
          hit.scale += ((near ? 1 : 0) - hit.scale) * 0.25;
          dot(x, y, 1.1 + 0.8 * hit.scale, hit.color, alpha);
          active = true;
        }
      }
      ctx.globalAlpha = 1;
      return active;
    };

    const tick = (now) => {
      frame = 0;
      if (draw(now)) frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      width = host.clientWidth;
      height = host.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cols = Math.ceil(width / CELL);
      rows = Math.ceil(height / CELL);
      draw(performance.now());
    };

    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((event.clientX - rect.left) / rect.width) * width;
      const y = ((event.clientY - rect.top) / rect.height) * height;
      pointer = { x, y };
      const now = performance.now();
      const fromCol = Math.max(0, Math.floor((x - REACH) / CELL));
      const toCol = Math.min(cols - 1, Math.ceil((x + REACH) / CELL));
      const fromRow = Math.max(0, Math.floor((y - REACH) / CELL));
      const toRow = Math.min(rows - 1, Math.ceil((y + REACH) / CELL));
      for (let row = fromRow; row <= toRow; row += 1) {
        for (let col = fromCol; col <= toCol; col += 1) {
          const dx = col * CELL + 7 - x;
          const dy = row * CELL + 7 - y;
          if (dx * dx + dy * dy > REACH * REACH) continue;
          const key = `${col},${row}`;
          const existing = lit.get(key);
          if (existing) {
            existing.until = now + HOLD;
          } else {
            lit.set(key, {
              color: ACCENTS[Math.floor(Math.random() * ACCENTS.length)],
              until: now + HOLD,
              scale: 0,
            });
          }
        }
      }
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const onLeave = () => {
      pointer = null;
      if (!frame) frame = requestAnimationFrame(tick);
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    const observer = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (observer) observer.observe(host);
    resize();

    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      if (observer) observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
      host.classList.remove("gai-has-dots");
    };
  }, [hostRef]);

  return <canvas ref={canvasRef} className="gai-dots" aria-hidden="true" />;
}