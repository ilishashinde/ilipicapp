import { CollagePhoto } from '../types/collage';

export interface PhotoColorStats {
  photoId: string;
  avgR: number;
  avgG: number;
  avgB: number;
  luminance: number; // 0..1
  hue: number; // 0..360
  saturation: number; // 0..1
  hex: string;
}

export interface HarmonyPalette {
  swatches: string[];
  recommendedBg: string;
  recommendedGradient: { from: string; to: string; angle: number };
  recommendedTextColor: string;
  recommendedAccent: string;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return { h: h * 60, s, l };
}

function loadImageSafe(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = src;
  });
}

export async function analyzePhotoColors(
  photo: CollagePhoto
): Promise<{ stats: PhotoColorStats; samples: [number, number, number][] } | null> {
  try {
    const img = await loadImageSafe(photo.src);
    const size = 40;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    let sumR = 0;
    let sumG = 0;
    let sumB = 0;
    let count = 0;
    const samples: [number, number, number][] = [];

    for (let i = 0; i < data.length; i += 16) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a < 180) continue;
      sumR += r;
      sumG += g;
      sumB += b;
      count++;
      samples.push([r, g, b]);
    }

    if (count === 0) return null;
    const avgR = sumR / count;
    const avgG = sumG / count;
    const avgB = sumB / count;
    const { h, s, l } = rgbToHsl(avgR, avgG, avgB);
    const luminance = (0.299 * avgR + 0.587 * avgG + 0.114 * avgB) / 255;

    return {
      stats: {
        photoId: photo.id,
        avgR,
        avgG,
        avgB,
        luminance: luminance || l,
        hue: h,
        saturation: s,
        hex: rgbToHex(avgR, avgG, avgB),
      },
      samples,
    };
  } catch {
    return null;
  }
}

export async function extractHarmonyPalette(
  photos: CollagePhoto[]
): Promise<HarmonyPalette | null> {
  if (photos.length === 0) return null;
  const results = await Promise.all(photos.slice(0, 9).map(analyzePhotoColors));
  const valid = results.filter((r): r is NonNullable<typeof r> => Boolean(r));
  if (valid.length === 0) return null;

  const allPixels = valid.flatMap((v) => v.samples);
  // Quantize into coarse color buckets to find genuinely distinct dominant hues
  const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
  for (const [r, g, b] of allPixels) {
    const key = `${Math.floor(r / 42)}-${Math.floor(g / 42)}-${Math.floor(b / 42)}`;
    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.count++;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
  }

  const sortedBuckets = Array.from(buckets.values())
    .map((b) => ({
      r: b.r / b.count,
      g: b.g / b.count,
      b: b.b / b.count,
      count: b.count,
    }))
    .sort((a, b) => b.count - a.count);

  const picked: { r: number; g: number; b: number }[] = [];
  for (const cand of sortedBuckets) {
    const isDistinct = picked.every((p) => {
      const dist = Math.hypot(cand.r - p.r, cand.g - p.g, cand.b - p.b);
      return dist > 48;
    });
    if (isDistinct) {
      picked.push(cand);
    }
    if (picked.length >= 5) break;
  }

  while (picked.length < 5 && sortedBuckets[picked.length]) {
    picked.push(sortedBuckets[picked.length]);
  }

  const swatches = picked.map((p) => rgbToHex(p.r, p.g, p.b));
  const primary = picked[0] || { r: 240, g: 236, b: 229 };

  // Softly mix dominant color toward warm off-white for a refined gallery mat background
  const mixWhite = (r: number, g: number, b: number, weight: number) =>
    rgbToHex(
      r * (1 - weight) + 250 * weight,
      g * (1 - weight) + 248 * weight,
      b * (1 - weight) + 244 * weight
    );

  const recommendedBg = mixWhite(primary.r, primary.g, primary.b, 0.78);
  const secondary = picked[1] || primary;
  const recommendedGradient = {
    from: mixWhite(primary.r, primary.g, primary.b, 0.74),
    to: mixWhite(secondary.r, secondary.g, secondary.b, 0.68),
    angle: 135,
  };

  // Pick a crisp high-contrast ink accent derived from the darkest or richest swatch
  const sortedByLum = [...picked].sort(
    (a, b) =>
      0.299 * a.r + 0.587 * a.g + 0.114 * a.b - (0.299 * b.r + 0.587 * b.g + 0.114 * b.b)
  );
  const darkest = sortedByLum[0] || { r: 24, g: 24, b: 27 };
  const recommendedTextColor = rgbToHex(
    darkest.r * 0.45,
    darkest.g * 0.45,
    darkest.b * 0.45
  );
  const richest = [...picked].sort((a, b) => {
    const sa = rgbToHsl(a.r, a.g, a.b).s;
    const sb = rgbToHsl(b.r, b.g, b.b).s;
    return sb - sa;
  })[0];
  const recommendedAccent = richest
    ? rgbToHex(richest.r, richest.g, richest.b)
    : swatches[0];

  return {
    swatches,
    recommendedBg,
    recommendedGradient,
    recommendedTextColor,
    recommendedAccent,
  };
}

export async function sortPhotoIdsByColor(
  photos: CollagePhoto[],
  mode: 'light-dark' | 'dark-light' | 'warm-cool'
): Promise<string[]> {
  const results = await Promise.all(photos.map(analyzePhotoColors));
  const statsMap = new Map<string, PhotoColorStats>();
  results.forEach((r) => {
    if (r) statsMap.set(r.stats.photoId, r.stats);
  });

  const sorted = [...photos].sort((a, b) => {
    const sa = statsMap.get(a.id);
    const sb = statsMap.get(b.id);
    if (!sa || !sb) return 0;
    if (mode === 'light-dark') return sb.luminance - sa.luminance;
    if (mode === 'dark-light') return sa.luminance - sb.luminance;
    // Warm-to-cool: shift red/orange (330..360, 0..60) to the front, blues (180..270) last
    const warmthScore = (h: number) => {
      const shifted = (h + 30) % 360;
      return shifted;
    };
    return warmthScore(sa.hue) - warmthScore(sb.hue);
  });

  return sorted.map((p) => p.id);
}
