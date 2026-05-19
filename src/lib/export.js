// Export signatures as PNG / JPG / SVG.
// Renders to an offscreen high-res canvas, then applies crop/subtitle, then downloads.

const BASE_W = 1600;
const BASE_H = 700;

export async function exportSignature(opts) {
  const {
    format, mode, drawApi,
    color, strokeWidth, transparent,
    typedText, typedFont, typedSize,
    uploadedImage, uploadScale,
    subtitle, subtitleSize,
    cropEnabled, cropRect
  } = opts;

  // Step 1: render full artwork to a canvas
  const fullCanvas = await renderToCanvas({
    mode, drawApi, color, strokeWidth,
    typedText, typedFont, typedSize,
    uploadedImage, uploadScale,
    subtitle, subtitleSize,
    transparent: format === 'jpg' ? false : transparent
  });

  // Step 2: crop if enabled
  const outCanvas = cropEnabled
    ? cropCanvas(fullCanvas, cropRect)
    : trimCanvas(fullCanvas, format !== 'jpg' && transparent);

  // Step 3: produce the file
  if (format === 'png') {
    outCanvas.toBlob((blob) => downloadBlob(blob, 'signature.png'), 'image/png');
  } else if (format === 'jpg') {
    // ensure white bg
    const c = document.createElement('canvas');
    c.width = outCanvas.width; c.height = outCanvas.height;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(outCanvas, 0, 0);
    c.toBlob((blob) => downloadBlob(blob, 'signature.jpg'), 'image/jpeg', 0.95);
  } else if (format === 'svg') {
    if (mode === 'draw') {
      const svg = buildVectorSVG(opts, outCanvas.width, outCanvas.height);
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'signature.svg');
    } else {
      // Type / upload: embed rasterized canvas
      const dataUrl = outCanvas.toDataURL('image/png');
      const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${outCanvas.width} ${outCanvas.height}" width="${outCanvas.width}" height="${outCanvas.height}">
  <image href="${dataUrl}" width="${outCanvas.width}" height="${outCanvas.height}"/>
</svg>`;
      downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'signature.svg');
    }
  }
}

async function renderToCanvas({
  mode, drawApi, color, strokeWidth,
  typedText, typedFont, typedSize,
  uploadedImage, uploadScale,
  subtitle, subtitleSize, transparent
}) {
  const canvas = document.createElement('canvas');
  canvas.width = BASE_W;
  canvas.height = BASE_H;
  const ctx = canvas.getContext('2d');

  if (!transparent) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  if (mode === 'draw') {
    const strokes = drawApi?.getStrokes?.() || [];
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth * 3; // scale up because canvas is BASE_W wide
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes) {
      if (stroke.length === 1) {
        const p = stroke[0];
        ctx.beginPath();
        ctx.arc(p.x * BASE_W, p.y * BASE_H, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * BASE_W, stroke[0].y * BASE_H);
      for (let i = 1; i < stroke.length - 1; i++) {
        const p0 = stroke[i];
        const p1 = stroke[i + 1];
        const midX = ((p0.x + p1.x) / 2) * BASE_W;
        const midY = ((p0.y + p1.y) / 2) * BASE_H;
        ctx.quadraticCurveTo(p0.x * BASE_W, p0.y * BASE_H, midX, midY);
      }
      const last = stroke[stroke.length - 1];
      ctx.lineTo(last.x * BASE_W, last.y * BASE_H);
      ctx.stroke();
    }
  } else if (mode === 'type') {
    // Ensure the font is loaded at the requested size
    try {
      await document.fonts.load(`${typedSize * 4}px "${typedFont}"`);
    } catch {}
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${typedSize * 4}px "${typedFont}", cursive`;
    ctx.fillText(typedText, canvas.width / 2, canvas.height / 2);
  } else if (mode === 'upload' && uploadedImage) {
    const img = await loadImage(uploadedImage.src);
    const scale = (uploadScale || 100) / 100;
    const maxW = canvas.width * 0.9 * scale;
    const maxH = canvas.height * 0.85 * scale;
    const ratio = Math.min(maxW / img.width, maxH / img.height);
    const drawW = img.width * ratio;
    const drawH = img.height * ratio;
    ctx.drawImage(img, (canvas.width - drawW) / 2, (canvas.height - drawH) / 2, drawW, drawH);
  }

  // Subtitle
  if (subtitle && subtitle.trim()) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${subtitleSize * 4}px Inter, sans-serif`;
    ctx.fillText(subtitle, canvas.width / 2, canvas.height - subtitleSize * 5);
  }

  return canvas;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function cropCanvas(src, rectPct) {
  const sx = Math.round((rectPct.x / 100) * src.width);
  const sy = Math.round((rectPct.y / 100) * src.height);
  const sw = Math.round((rectPct.w / 100) * src.width);
  const sh = Math.round((rectPct.h / 100) * src.height);
  const c = document.createElement('canvas');
  c.width = sw;
  c.height = sh;
  c.getContext('2d').drawImage(src, sx, sy, sw, sh, 0, 0, sw, sh);
  return c;
}

// Auto-trim transparent edges (for transparent PNG export). Falls back to source if fully empty.
function trimCanvas(src, transparent) {
  if (!transparent) return src;
  const ctx = src.getContext('2d');
  let data;
  try {
    data = ctx.getImageData(0, 0, src.width, src.height);
  } catch {
    return src; // CORS-tainted (e.g. uploaded image from data URL is ok, but be safe)
  }
  const { data: px, width, height } = data;
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = px[(y * width + x) * 4 + 3];
      if (a > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return src;
  const pad = Math.round(Math.max(width, height) * 0.04);
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(src, minX, minY, w, h, 0, 0, w, h);
  return c;
}

function buildVectorSVG(opts, width, height) {
  const { drawApi, color, strokeWidth, subtitle, subtitleSize, cropEnabled, cropRect } = opts;
  const strokes = drawApi?.getStrokes?.() || [];

  // Build path strings using BASE_W/BASE_H coordinate space, then map into the export viewBox.
  let pathData = '';
  for (const stroke of strokes) {
    if (stroke.length < 1) continue;
    if (stroke.length === 1) {
      const p = stroke[0];
      pathData += `M ${p.x * BASE_W} ${p.y * BASE_H} l 0.01 0 `;
      continue;
    }
    pathData += `M ${stroke[0].x * BASE_W} ${stroke[0].y * BASE_H} `;
    for (let i = 1; i < stroke.length - 1; i++) {
      const p0 = stroke[i];
      const p1 = stroke[i + 1];
      const midX = ((p0.x + p1.x) / 2) * BASE_W;
      const midY = ((p0.y + p1.y) / 2) * BASE_H;
      pathData += `Q ${p0.x * BASE_W} ${p0.y * BASE_H} ${midX} ${midY} `;
    }
    const last = stroke[stroke.length - 1];
    pathData += `L ${last.x * BASE_W} ${last.y * BASE_H} `;
  }

  // ViewBox = full canvas; clip to crop if enabled.
  let vb = `0 0 ${BASE_W} ${BASE_H}`;
  let outW = BASE_W, outH = BASE_H;
  if (cropEnabled) {
    const cx = (cropRect.x / 100) * BASE_W;
    const cy = (cropRect.y / 100) * BASE_H;
    const cw = (cropRect.w / 100) * BASE_W;
    const ch = (cropRect.h / 100) * BASE_H;
    vb = `${cx} ${cy} ${cw} ${ch}`;
    outW = cw; outH = ch;
  }

  const subtitleEl = subtitle?.trim()
    ? `<text x="${BASE_W / 2}" y="${BASE_H - subtitleSize * 5}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${subtitleSize * 4}" fill="rgba(0,0,0,0.6)">${escapeXml(subtitle)}</text>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.round(outW)}" height="${Math.round(outH)}">
  <path d="${pathData.trim()}" fill="none" stroke="${color}" stroke-width="${strokeWidth * 3}" stroke-linecap="round" stroke-linejoin="round"/>
  ${subtitleEl}
</svg>`;
}

function escapeXml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
