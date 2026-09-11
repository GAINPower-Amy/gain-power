// Branded 1200x627 share-image generator using canvas.
// Produces a PNG blob with GAIN Power branding, perfect text rendering,
// and graceful fallback when external images can't be loaded (CORS/taint).

const BRAND = {
  cyan: "#12ccf7",
  lime: "#bffa30",
  blue: "#144fd9",
  dark: "#0a0a0a",
  white: "#ffffff"
};

// White GAIN Power fist icon (for dark backgrounds)
const DEFAULT_LOGO_URL =
  "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/b1266a233_WhiteSquarebackgroundFisticonforbase55.png";

const W = 1200;
const H = 627;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      reject(new Error("no src"));
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("img load failed"));
    img.src = src;
  });
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  if (!text) return y;
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
      if (lines.length >= maxLines) break;
    } else {
      line = test;
    }
  }
  if (lines.length < maxLines && line) lines.push(line);
  const truncated = lines.slice(0, maxLines).map((ln, idx) => {
    if (idx === maxLines - 1 && lines.length >= maxLines) {
      // ellipsize if overflow
      let t = ln;
      while (ctx.measureText(t + "…").width > maxWidth && t.length > 0) {
        t = t.slice(0, -1);
      }
      return t + "…";
    }
    return ln;
  });
  truncated.forEach((ln, i) => ctx.fillText(ln, x, y + i * lineHeight));
  return y + truncated.length * lineHeight;
}

async function render(opts) {
  const {
    title,
    subtitle,
    logoUrl,
    backgroundUrl,
    footerLabel = "GAINPOWER.ORG"
  } = opts;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Background
  let usedImage = false;
  if (backgroundUrl) {
    try {
      const img = await loadImage(backgroundUrl);
      const scale = Math.max(W / img.width, H / img.height);
      const sw = img.width * scale;
      const sh = img.height * scale;
      ctx.drawImage(img, (W - sw) / 2, (H - sh) / 2, sw, sh);
      ctx.fillStyle = "rgba(10,10,10,0.58)";
      ctx.fillRect(0, 0, W, H);
      usedImage = true;
    } catch (e) {
      usedImage = false;
    }
  }
  if (!usedImage) {
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, BRAND.dark);
    grad.addColorStop(1, BRAND.blue);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }

  // Accent bars
  ctx.fillStyle = BRAND.cyan;
  ctx.fillRect(0, 0, 10, H);
  ctx.fillStyle = BRAND.lime;
  ctx.fillRect(W - 10, 0, 10, H);

  // Logo
  try {
    const logo = await loadImage(logoUrl || DEFAULT_LOGO_URL);
    const lh = 58;
    const lw = (logo.width / logo.height) * lh;
    ctx.drawImage(logo, 48, 44, lw, lh);
  } catch (e) {
    /* skip logo */
  }

  // Title
  ctx.fillStyle = BRAND.white;
  ctx.textBaseline = "top";
  ctx.font = "700 54px Poppins, Arial, sans-serif";
  const titleEndY = wrapText(ctx, title, 48, 240, W - 96, 62, 3);

  // Subtitle
  if (subtitle) {
    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "500 26px Poppins, Arial, sans-serif";
    wrapText(ctx, subtitle, 48, titleEndY + 20, W - 96, 34, 2);
  }

  // Footer
  ctx.fillStyle = BRAND.lime;
  ctx.font = "700 22px Poppins, Arial, sans-serif";
  ctx.fillText(footerLabel, 48, H - 54);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
      "image/png",
      0.92
    );
  });
}

export async function generateShareImageBlob(opts) {
  try {
    return await render(opts);
  } catch (e) {
    // Retry without external images (canvas may have been tainted)
    return await render({ ...opts, logoUrl: null, backgroundUrl: null });
  }
}

// Convenience: render to a data URL (for live preview in the admin tool)
export async function generateShareImageDataURL(opts) {
  const blob = await generateShareImageBlob(opts);
  return URL.createObjectURL(blob);
}