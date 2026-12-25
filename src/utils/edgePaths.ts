import { EdgeStyleId } from '../types/collage';

// Deterministic PRNG so torn paper edges never jitter across re-renders or export
function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates an SVG path string (in local 0..w, 0..h coordinates) for artistic
 * collage slot cutouts — identical between SVG clipPath preview and Canvas export!
 */
export function buildEdgeSvgPath(
  edgeStyle: EdgeStyleId,
  w: number,
  h: number,
  radius: number,
  seedKey: string
): string {
  if (edgeStyle === 'clean') {
    const r = Math.min(radius, w / 2, h / 2);
    return `M ${r} 0 L ${w - r} 0 Q ${w} 0 ${w} ${r} L ${w} ${h - r} Q ${w} ${h} ${w - r} ${h} L ${r} ${h} Q 0 ${h} 0 ${h - r} L 0 ${r} Q 0 0 ${r} 0 Z`;
  }

  if (edgeStyle === 'arch') {
    const archR = Math.min(w / 2, h * 0.62);
    const botR = Math.min(radius, w / 6, h / 6);
    return `M 0 ${archR} A ${archR} ${archR} 0 0 1 ${w} ${archR} L ${w} ${h - botR} Q ${w} ${h} ${w - botR} ${h} L ${botR} ${h} Q 0 ${h} 0 ${h - botR} Z`;
  }

  if (edgeStyle === 'postage') {
    // Classic perforated postage-stamp notches along all four edges
    const step = Math.max(20, Math.min(34, Math.min(w, h) * 0.09));
    const notchR = step * 0.28;
    const pts: string[] = [];
    const nx = Math.max(3, Math.round(w / step));
    const ny = Math.max(3, Math.round(h / step));
    const sx = w / nx;
    const sy = h / ny;

    pts.push(`M 0 0`);
    // Top edge left -> right (semicircle cuts inward)
    for (let i = 0; i < nx; i++) {
      const cx = (i + 0.5) * sx;
      pts.push(`L ${(cx - notchR).toFixed(1)} 0`);
      pts.push(`A ${notchR.toFixed(1)} ${notchR.toFixed(1)} 0 0 0 ${(cx + notchR).toFixed(1)} 0`);
    }
    pts.push(`L ${w.toFixed(1)} 0`);
    // Right edge top -> bottom
    for (let i = 0; i < ny; i++) {
      const cy = (i + 0.5) * sy;
      pts.push(`L ${w.toFixed(1)} ${(cy - notchR).toFixed(1)}`);
      pts.push(`A ${notchR.toFixed(1)} ${notchR.toFixed(1)} 0 0 0 ${w.toFixed(1)} ${(cy + notchR).toFixed(1)}`);
    }
    pts.push(`L ${w.toFixed(1)} ${h.toFixed(1)}`);
    // Bottom edge right -> left
    for (let i = nx - 1; i >= 0; i--) {
      const cx = (i + 0.5) * sx;
      pts.push(`L ${(cx + notchR).toFixed(1)} ${h.toFixed(1)}`);
      pts.push(`A ${notchR.toFixed(1)} ${notchR.toFixed(1)} 0 0 0 ${(cx - notchR).toFixed(1)} ${h.toFixed(1)}`);
    }
    pts.push(`L 0 ${h.toFixed(1)}`);
    // Left edge bottom -> top
    for (let i = ny - 1; i >= 0; i--) {
      const cy = (i + 0.5) * sy;
      pts.push(`L 0 ${(cy + notchR).toFixed(1)}`);
      pts.push(`A ${notchR.toFixed(1)} ${notchR.toFixed(1)} 0 0 0 0 ${(cy - notchR).toFixed(1)}`);
    }
    pts.push('Z');
    return pts.join(' ');
  }

  if (edgeStyle === 'scalloped') {
    // Soft vintage wavy scalloped lobes around the perimeter
    const step = Math.max(26, Math.min(48, Math.min(w, h) * 0.14));
    const inset = step * 0.24;
    const nx = Math.max(3, Math.round((w - inset * 2) / step));
    const ny = Math.max(3, Math.round((h - inset * 2) / step));
    const sx = (w - inset * 2) / nx;
    const sy = (h - inset * 2) / ny;
    const pts: string[] = [`M ${inset.toFixed(1)} ${inset.toFixed(1)}`];

    for (let i = 0; i < nx; i++) {
      const x1 = inset + (i + 0.5) * sx;
      const x2 = inset + (i + 1) * sx;
      pts.push(`Q ${x1.toFixed(1)} 0 ${x2.toFixed(1)} ${inset.toFixed(1)}`);
    }
    for (let i = 0; i < ny; i++) {
      const y1 = inset + (i + 0.5) * sy;
      const y2 = inset + (i + 1) * sy;
      pts.push(`Q ${w.toFixed(1)} ${y1.toFixed(1)} ${(w - inset).toFixed(1)} ${y2.toFixed(1)}`);
    }
    for (let i = nx - 1; i >= 0; i--) {
      const x1 = inset + (i + 0.5) * sx;
      const x2 = inset + i * sx;
      pts.push(`Q ${x1.toFixed(1)} ${h.toFixed(1)} ${x2.toFixed(1)} ${(h - inset).toFixed(1)}`);
    }
    for (let i = ny - 1; i >= 0; i--) {
      const y1 = inset + (i + 0.5) * sy;
      const y2 = inset + i * sy;
      pts.push(`Q 0 ${y1.toFixed(1)} ${inset.toFixed(1)} ${y2.toFixed(1)}`);
    }
    pts.push('Z');
    return pts.join(' ');
  }

  // 'torn' — hand-ripped organic paper deckle edge
  const rand = mulberry32(hashSeed(seedKey));
  const seg = Math.max(10, Math.min(18, Math.min(w, h) * 0.035));
  const amp = Math.max(4, Math.min(10, Math.min(w, h) * 0.02));
  const pts: string[] = [];

  const nx = Math.max(6, Math.round(w / seg));
  const ny = Math.max(6, Math.round(h / seg));

  for (let i = 0; i <= nx; i++) {
    const x = (i / nx) * w;
    const y = rand() * amp;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  for (let i = 1; i <= ny; i++) {
    const x = w - rand() * amp;
    const y = (i / ny) * h;
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  for (let i = nx - 1; i >= 0; i--) {
    const x = (i / nx) * w;
    const y = h - rand() * amp;
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  for (let i = ny - 1; i >= 1; i--) {
    const x = rand() * amp;
    const y = (i / ny) * h;
    pts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

/**
 * Normalizes the edge path for CSS SVG clipPath (objectBoundingBox not needed since we use exact viewBox px!).
 */
export function buildEdgeCanvasPath2D(
  edgeStyle: EdgeStyleId,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  seedKey: string
): Path2D {
  const localPath = new Path2D(buildEdgeSvgPath(edgeStyle, w, h, radius, seedKey));
  const translated = new Path2D();
  const matrix = new DOMMatrix().translate(x, y);
  translated.addPath(localPath, matrix);
  return translated;
}
