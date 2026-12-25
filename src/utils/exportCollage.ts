import {
  buildCssFilter,
  COLOR_WASH_PRESETS,
  getAspectDimensions,
  getFontCss,
} from '../data/presets';
import { buildStickerDataUrl, getStickerDef } from '../data/stickers';
import { computeSlotRect, getTemplateById } from '../data/templates';
import {
  CollageCellState,
  CollageEffects,
  CollagePhoto,
  CollageStyle,
  ExportFormat,
  NormalizedSlot,
  StickerOverlay,
  TextOverlay,
} from '../types/collage';
import { buildEdgeCanvasPath2D } from './edgePaths';
import { formatExifSummary } from './exifReader';

export interface RenderCollageOptions {
  templateId: string;
  customSlots?: NormalizedSlot[] | null;
  cells: Record<string, CollageCellState>;
  photos: CollagePhoto[];
  style: CollageStyle;
  stickers: StickerOverlay[];
  textOverlays: TextOverlay[];
  scale: number; // 1 | 2 | 3
  includeCropMarks?: boolean;
}

export function buildExifStripLabel(
  slots: NormalizedSlot[],
  cells: Record<string, CollageCellState>,
  photos: CollagePhoto[],
  customText: string
): string {
  const trimmed = customText.trim();
  if (trimmed) return trimmed;

  const photoMap = new Map(photos.map((p) => [p.id, p]));
  const summaries: string[] = [];
  const seen = new Set<string>();
  for (const slot of slots) {
    const pid = cells[slot.id]?.photoId;
    if (!pid || seen.has(pid)) continue;
    seen.add(pid);
    const p = photoMap.get(pid);
    const line = formatExifSummary(p?.exif);
    if (line && !summaries.includes(line)) {
      summaries.push(line);
    }
    if (summaries.length >= 2) break;
  }

  if (summaries.length > 0) return summaries.join('   |   ');
  const frameCount = slots.filter((s) => Boolean(cells[s.id]?.photoId)).length;
  return `CONTACT SHEET · ${frameCount} ${frameCount === 1 ? 'FRAME' : 'FRAMES'} · ILIPIC ARCHIVE`;
}

function isDarkHexBackground(style: CollageStyle): boolean {
  const hex =
    style.backgroundMode === 'solid'
      ? style.backgroundColor
      : style.backgroundMode === 'gradient'
        ? style.gradient.to
        : '#FFFFFF';
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 130;
}

function drawPrintCropMarks(
  ctx: CanvasRenderingContext2D,
  baseW: number,
  baseH: number,
  darkBg: boolean
) {
  const bleed = Math.round(Math.min(baseW, baseH) * 0.032);
  const markLen = Math.round(Math.min(baseW, baseH) * 0.022);
  const strokeColor = darkBg ? 'rgba(244, 244, 245, 0.55)' : 'rgba(24, 24, 27, 0.45)';

  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1.25, Math.min(baseW, baseH) * 0.0014);

  // Subtle inner safe-margin trim box
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.globalAlpha = 0.45;
  ctx.strokeRect(bleed, bleed, baseW - bleed * 2, baseH - bleed * 2);
  ctx.restore();

  // Four corner crop ticks
  const corners = [
    { x: bleed, y: bleed, sx: -1, sy: -1 },
    { x: baseW - bleed, y: bleed, sx: 1, sy: -1 },
    { x: bleed, y: baseH - bleed, sx: -1, sy: 1 },
    { x: baseW - bleed, y: baseH - bleed, sx: 1, sy: 1 },
  ];
  ctx.beginPath();
  for (const c of corners) {
    ctx.moveTo(c.x + c.sx * 4, c.y);
    ctx.lineTo(c.x + c.sx * markLen, c.y);
    ctx.moveTo(c.x, c.y + c.sy * 4);
    ctx.lineTo(c.x, c.y + c.sy * markLen);
  }
  ctx.stroke();
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
    img.src = src;
  });
}

function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function createGrainCanvas(amount: number): HTMLCanvasElement {
  const size = 200;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const gctx = c.getContext('2d');
  if (!gctx) return c;
  const imgData = gctx.createImageData(size, size);
  const data = imgData.data;
  const alpha = Math.round(Math.min(1, amount / 100) * 65);
  for (let i = 0; i < data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    data[i] = v;
    data[i + 1] = v;
    data[i + 2] = v;
    data[i + 3] = alpha;
  }
  gctx.putImageData(imgData, 0, 0);
  return c;
}

function drawLightLeak(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  effects: CollageEffects
) {
  if (effects.lightLeak === 'none' || effects.lightLeakIntensity <= 0) return;
  const alpha = effects.lightLeakIntensity / 100;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.globalAlpha = alpha;

  if (effects.lightLeak === 'warm-sunset') {
    const g1 = ctx.createRadialGradient(0, h * 0.25, 0, 0, h * 0.25, Math.max(w, h) * 0.65);
    g1.addColorStop(0, 'rgba(255, 115, 36, 0.78)');
    g1.addColorStop(0.45, 'rgba(255, 188, 66, 0.34)');
    g1.addColorStop(1, 'rgba(255, 188, 66, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(w, h * 0.82, 0, w, h * 0.82, Math.max(w, h) * 0.5);
    g2.addColorStop(0, 'rgba(244, 63, 94, 0.48)');
    g2.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  } else if (effects.lightLeak === 'amber-edge') {
    const g = ctx.createLinearGradient(0, 0, w * 0.48, 0);
    g.addColorStop(0, 'rgba(251, 146, 60, 0.76)');
    g.addColorStop(0.4, 'rgba(253, 186, 116, 0.3)');
    g.addColorStop(1, 'rgba(253, 186, 116, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (effects.lightLeak === 'prism-flare') {
    const g = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.9);
    g.addColorStop(0, 'rgba(251, 113, 133, 0.5)');
    g.addColorStop(0.32, 'rgba(253, 224, 71, 0.34)');
    g.addColorStop(0.62, 'rgba(96, 165, 250, 0.36)');
    g.addColorStop(1, 'rgba(96, 165, 250, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (effects.lightLeak === 'cool-mist') {
    const g = ctx.createRadialGradient(w * 0.9, h * 0.1, 0, w * 0.9, h * 0.1, Math.max(w, h) * 0.65);
    g.addColorStop(0, 'rgba(125, 211, 252, 0.6)');
    g.addColorStop(0.5, 'rgba(186, 230, 253, 0.24)');
    g.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (effects.lightLeak === 'rose-glow') {
    const g = ctx.createRadialGradient(w * 0.15, h * 0.88, 0, w * 0.15, h * 0.88, Math.max(w, h) * 0.68);
    g.addColorStop(0, 'rgba(244, 114, 182, 0.6)');
    g.addColorStop(0.48, 'rgba(253, 186, 116, 0.28)');
    g.addColorStop(1, 'rgba(253, 186, 116, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();
}

export async function renderCollageToCanvas(
  options: RenderCollageOptions
): Promise<HTMLCanvasElement> {
  const {
    templateId,
    customSlots,
    cells,
    photos,
    style,
    stickers,
    textOverlays,
    scale,
    includeCropMarks = false,
  } = options;

  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.all(
        textOverlays.map((ov) =>
          document.fonts.load(
            `${ov.italic ? 'italic ' : ''}${ov.fontWeight} ${ov.fontSize}px ${getFontCss(ov.fontFamily)}`
          )
        )
      );
      await document.fonts.ready;
    } catch {
      // ignore font loading failures and fall back gracefully
    }
  }

  const ratio = getAspectDimensions(style.aspectRatio);
  const baseW = ratio.width;
  const baseH = ratio.height;
  const outW = Math.round(baseW * scale);
  const outH = Math.round(baseH * scale);

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.save();
  ctx.scale(scale, scale);

  // 1. Background
  if (style.backgroundMode === 'solid') {
    ctx.fillStyle = style.backgroundColor;
    ctx.fillRect(0, 0, baseW, baseH);
  } else if (style.backgroundMode === 'gradient') {
    const rad = ((style.gradient.angle - 90) * Math.PI) / 180;
    const cx = baseW / 2;
    const cy = baseH / 2;
    const len = Math.sqrt(baseW * baseW + baseH * baseH) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * len,
      cy - Math.sin(rad) * len,
      cx + Math.cos(rad) * len,
      cy + Math.sin(rad) * len
    );
    grad.addColorStop(0, style.gradient.from);
    grad.addColorStop(1, style.gradient.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, baseW, baseH);
  } else {
    ctx.clearRect(0, 0, baseW, baseH);
  }

  // 2. Cells
  const template = getTemplateById(templateId);
  const activeSlots = customSlots && customSlots.length > 0 ? customSlots : template.slots;
  const photoMap = new Map(photos.map((p) => [p.id, p]));
  const effects = style.effects;
  const useCustomEdge = style.edgeStyle && style.edgeStyle !== 'clean';

  const loadedEntries = await Promise.all(
    activeSlots.map(async (slot) => {
      const cell = cells[slot.id];
      const photo = cell?.photoId ? photoMap.get(cell.photoId) : undefined;
      if (!photo) return { slot, cell, img: null };
      try {
        const img = await loadImage(photo.src);
        return { slot, cell, img };
      } catch {
        return { slot, cell, img: null };
      }
    })
  );

  for (const { slot, cell, img } of loadedEntries) {
    const rect = computeSlotRect(
      slot,
      baseW,
      baseH,
      style.margin,
      style.gap,
      style.polaroidBottom
    );
    const slotPath = useCustomEdge
      ? buildEdgeCanvasPath2D(
          style.edgeStyle,
          rect.left,
          rect.top,
          rect.width,
          rect.height,
          style.radius,
          slot.id
        )
      : null;

    if (style.shadow) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle =
        style.backgroundMode === 'transparent' ? '#000000' : style.backgroundColor;
      if (slotPath) {
        ctx.fill(slotPath);
      } else {
        traceRoundedRect(ctx, rect.left, rect.top, rect.width, rect.height, style.radius);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.save();
    if (slotPath) {
      ctx.clip(slotPath);
    } else {
      traceRoundedRect(ctx, rect.left, rect.top, rect.width, rect.height, style.radius);
      ctx.clip();
    }

    if (img && cell) {
      ctx.fillStyle = '#18181b';
      ctx.fillRect(rect.left, rect.top, rect.width, rect.height);

      const t = cell.transform;
      const filterStr = buildCssFilter(cell.adjustments, effects.bloom);

      const rotated = t.rotation === 90 || t.rotation === 270;
      const natW = rotated ? img.naturalHeight : img.naturalWidth;
      const natH = rotated ? img.naturalWidth : img.naturalHeight;

      const scaleCover = Math.max(rect.width / natW, rect.height / natH);
      const scaleContain = Math.min(rect.width / natW, rect.height / natH);
      const baseScale = t.fit === 'cover' ? scaleCover : scaleContain;
      const finalScale = baseScale * t.zoom;

      const dispW = natW * finalScale;
      const dispH = natH * finalScale;

      const maxPanX = Math.max(0, (dispW - rect.width) / 2);
      const maxPanY = Math.max(0, (dispH - rect.height) / 2);
      const offsetX =
        t.fit === 'cover'
          ? (t.panX / 50) * maxPanX
          : (t.panX / 100) * rect.width;
      const offsetY =
        t.fit === 'cover'
          ? (t.panY / 50) * maxPanY
          : (t.panY / 100) * rect.height;

      const cx = rect.left + rect.width / 2 + offsetX;
      const cy = rect.top + rect.height / 2 + offsetY;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((t.rotation * Math.PI) / 180);
      ctx.scale(t.flipX ? -1 : 1, t.flipY ? -1 : 1);
      if (filterStr !== 'none') {
        ctx.filter = filterStr;
      }
      const drawW = img.naturalWidth * finalScale;
      const drawH = img.naturalHeight * finalScale;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(128, 128, 136, 0.14)';
      ctx.fillRect(rect.left, rect.top, rect.width, rect.height);
    }

    ctx.restore();

    if (style.borderWidth > 0) {
      ctx.save();
      ctx.lineWidth = style.borderWidth;
      ctx.strokeStyle = style.borderColor;
      if (slotPath) {
        ctx.stroke(slotPath);
      } else {
        traceRoundedRect(
          ctx,
          rect.left + style.borderWidth / 2,
          rect.top + style.borderWidth / 2,
          Math.max(1, rect.width - style.borderWidth),
          Math.max(1, rect.height - style.borderWidth),
          Math.max(0, style.radius - style.borderWidth / 2)
        );
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // 3. Atmospheric Effects
  // Color Wash
  if (effects.colorWash !== 'none' && effects.colorWashOpacity > 0) {
    const wash = COLOR_WASH_PRESETS.find((w) => w.id === effects.colorWash);
    if (wash && wash.color !== 'transparent') {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = effects.colorWashOpacity / 100;
      ctx.fillStyle = wash.color;
      ctx.fillRect(0, 0, baseW, baseH);
      ctx.restore();
    }
  }

  // Matte Fade Veil
  if (effects.fade > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(244, 240, 232, ${(effects.fade / 100) * 0.55})`;
    ctx.fillRect(0, 0, baseW, baseH);
    ctx.restore();
  }

  // Light Leaks
  drawLightLeak(ctx, baseW, baseH, effects);

  // Vignette
  if (effects.vignette > 0) {
    ctx.save();
    const strength = (effects.vignette / 100) * 0.78;
    const outerR = Math.sqrt(baseW * baseW + baseH * baseH) * 0.56;
    const innerR = Math.min(baseW, baseH) * 0.28;
    const vg = ctx.createRadialGradient(
      baseW / 2,
      baseH / 2,
      innerR,
      baseW / 2,
      baseH / 2,
      outerR
    );
    vg.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vg.addColorStop(1, `rgba(10, 10, 12, ${strength})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, baseW, baseH);
    ctx.restore();
  }

  // Film Grain
  const grainLevel = effects.grainAmount > 0 ? effects.grainAmount : style.grain ? 30 : 0;
  if (grainLevel > 0) {
    const grainCanvas = createGrainCanvas(grainLevel);
    const pattern = ctx.createPattern(grainCanvas, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, baseW, baseH);
      ctx.restore();
    }
  }

  // Retro Film Camera Date Stamp
  if (effects.dateStamp && effects.dateStampText.trim()) {
    ctx.save();
    const fontSize = Math.round(Math.min(baseW, baseH) * 0.032);
    ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.shadowColor = 'rgba(255, 110, 20, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#FF9F43';
    ctx.fillText(
      effects.dateStampText,
      baseW - Math.max(24, style.margin + 18),
      baseH - Math.max(22, style.margin + 16)
    );
    ctx.restore();
  }

  // Camera Strip / EXIF Contact Sheet footer
  if (effects.exifStrip) {
    const label = buildExifStripLabel(
      activeSlots,
      cells,
      photos,
      effects.exifStripCustomText
    );
    if (label) {
      ctx.save();
      const darkBg = isDarkHexBackground(style);
      const fontSize = Math.max(13, Math.round(Math.min(baseW, baseH) * 0.0155));
      ctx.font = `500 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) {
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${
          fontSize * 0.14
        }px`;
      }
      const stripY =
        style.polaroidBottom >= 28
          ? baseH - style.margin - style.polaroidBottom * 0.48
          : baseH - Math.max(18, style.margin * 0.52);

      // Subtle translucent strip only if photos touch the bottom edge
      if (style.margin < 24 && style.polaroidBottom < 28) {
        const barH = fontSize * 2.1;
        ctx.fillStyle = darkBg ? 'rgba(10, 10, 12, 0.72)' : 'rgba(250, 248, 244, 0.84)';
        ctx.fillRect(0, baseH - barH, baseW, barH);
        ctx.fillStyle = darkBg ? 'rgba(244, 244, 245, 0.88)' : 'rgba(24, 24, 27, 0.82)';
        ctx.fillText(label.toUpperCase(), baseW / 2, baseH - barH / 2, baseW - 40);
      } else {
        ctx.fillStyle = darkBg ? 'rgba(244, 244, 245, 0.72)' : 'rgba(24, 24, 27, 0.68)';
        ctx.fillText(label.toUpperCase(), baseW / 2, stripY, baseW - Math.max(48, style.margin * 2));
      }
      ctx.restore();
    }
  }

  // 4. Stickers
  const loadedStickers = await Promise.all(
    stickers.map(async (st) => {
      try {
        let src = st.customSrc;
        if (!src) {
          const def = getStickerDef(st.stickerId);
          if (!def) return { st, img: null };
          src = buildStickerDataUrl(def, st.color);
        }
        const img = await loadImage(src);
        return { st, img };
      } catch {
        return { st, img: null };
      }
    })
  );

  for (const { st, img } of loadedStickers) {
    if (!img) continue;
    const drawW = st.width;
    const drawH = st.width * st.aspect;
    ctx.save();
    ctx.globalAlpha = st.opacity;
    ctx.translate(st.x * baseW, st.y * baseH);
    ctx.rotate((st.rotation * Math.PI) / 180);
    ctx.scale(st.flipX ? -1 : 1, 1);
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // 5. Text overlays
  for (const overlay of textOverlays) {
    const displayText = overlay.uppercase ? overlay.text.toUpperCase() : overlay.text;
    if (!displayText.trim()) continue;

    ctx.save();
    const fontStyle = overlay.italic ? 'italic' : 'normal';
    const fontFamily = getFontCss(overlay.fontFamily);
    ctx.font = `${fontStyle} ${overlay.fontWeight} ${overlay.fontSize}px ${fontFamily}`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = overlay.align;

    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${
        (overlay.letterSpacing / 100) * overlay.fontSize
      }px`;
    }

    const lines = displayText.split('\n');
    const lineHeight = overlay.fontSize * 1.2;
    const totalH = lines.length * lineHeight;
    const anchorX = overlay.x * baseW;
    const anchorY = overlay.y * baseH;

    let maxLineW = 0;
    for (const line of lines) {
      const m = ctx.measureText(line);
      if (m.width > maxLineW) maxLineW = m.width;
    }

    if (overlay.backdrop !== 'none') {
      const padX = overlay.fontSize * 0.45;
      const padY = overlay.fontSize * 0.28;
      let boxX = anchorX - maxLineW / 2 - padX;
      if (overlay.align === 'left') boxX = anchorX - padX;
      if (overlay.align === 'right') boxX = anchorX - maxLineW - padX;
      const boxY = anchorY - totalH / 2 - padY;
      ctx.fillStyle =
        overlay.backdrop === 'dark' ? 'rgba(12, 12, 14, 0.78)' : 'rgba(255, 255, 255, 0.88)';
      traceRoundedRect(ctx, boxX, boxY, maxLineW + padX * 2, totalH + padY * 2, 8);
      ctx.fill();
    }

    ctx.fillStyle = overlay.color;
    lines.forEach((line, idx) => {
      const y = anchorY - totalH / 2 + lineHeight * (idx + 0.5);
      ctx.fillText(line, anchorX, y);
    });
    ctx.restore();
  }

  // 6. Optional print crop marks
  if (includeCropMarks) {
    drawPrintCropMarks(ctx, baseW, baseH, isDarkHexBackground(style));
  }

  ctx.restore();
  return canvas;
}

export async function exportCollageBlob(
  options: RenderCollageOptions,
  format: ExportFormat,
  quality: number
): Promise<Blob> {
  const canvas = await renderCollageToCanvas(options);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode image file'));
      },
      format,
      format === 'image/png' ? undefined : quality
    );
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCarouselSlides(
  options: RenderCollageOptions,
  slideCount: number,
  format: ExportFormat,
  quality: number
): Promise<{ blob: Blob; width: number; height: number }[]> {
  const count = Math.max(2, Math.min(5, Math.round(slideCount)));
  const fullCanvas = await renderCollageToCanvas({
    ...options,
    includeCropMarks: false,
  });
  const totalW = fullCanvas.width;
  const totalH = fullCanvas.height;
  const baseSliceW = Math.floor(totalW / count);
  const results: { blob: Blob; width: number; height: number }[] = [];

  for (let i = 0; i < count; i++) {
    const sx = i * baseSliceW;
    const sw = i === count - 1 ? totalW - sx : baseSliceW;
    const slice = document.createElement('canvas');
    slice.width = sw;
    slice.height = totalH;
    const sctx = slice.getContext('2d');
    if (!sctx) throw new Error('Could not initialize slide canvas');
    sctx.drawImage(fullCanvas, sx, 0, sw, totalH, 0, 0, sw, totalH);
    const blob = await new Promise<Blob>((resolve, reject) => {
      slice.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error(`Failed to encode slide ${i + 1}`));
        },
        format,
        format === 'image/png' ? undefined : quality
      );
    });
    results.push({ blob, width: sw, height: totalH });
  }

  return results;
}
