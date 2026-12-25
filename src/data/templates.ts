import { CollageTemplate } from '../types/collage';

// All slot coordinates are normalized [0..1] inside the inner collage box (inside margins).
// The gap between adjacent cells is subtracted cleanly by both preview and Canvas exporter.
export const COLLAGE_TEMPLATES: CollageTemplate[] = [
  // 1 PHOTO
  {
    id: 'single-frame',
    name: 'Gallery Mat',
    photoCount: 1,
    category: '1',
    recommendedRatio: '4:5',
    slots: [{ id: 's1', x: 0, y: 0, w: 1, h: 1 }],
  },

  // 2 PHOTOS
  {
    id: 'two-cols',
    name: 'Diptych Columns',
    photoCount: 2,
    category: '2',
    recommendedRatio: '4:3',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.5, h: 1 },
      { id: 's2', x: 0.5, y: 0, w: 0.5, h: 1 },
    ],
  },
  {
    id: 'two-rows',
    name: 'Diptych Stack',
    photoCount: 2,
    category: '2',
    recommendedRatio: '3:4',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1, h: 0.5 },
      { id: 's2', x: 0, y: 0.5, w: 1, h: 0.5 },
    ],
  },
  {
    id: 'two-asym-left',
    name: 'Feature Left',
    photoCount: 2,
    category: '2',
    recommendedRatio: '4:3',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.66, h: 1 },
      { id: 's2', x: 0.66, y: 0, w: 0.34, h: 1 },
    ],
  },
  {
    id: 'two-asym-top',
    name: 'Horizon Split',
    photoCount: 2,
    category: '2',
    recommendedRatio: '4:5',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1, h: 0.64 },
      { id: 's2', x: 0, y: 0.64, w: 1, h: 0.36 },
    ],
  },

  // 3 PHOTOS
  {
    id: 'three-hero-left',
    name: 'Editorial Left',
    photoCount: 3,
    category: '3',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.58, h: 1 },
      { id: 's2', x: 0.58, y: 0, w: 0.42, h: 0.5 },
      { id: 's3', x: 0.58, y: 0.5, w: 0.42, h: 0.5 },
    ],
  },
  {
    id: 'three-hero-top',
    name: 'Feature Top',
    photoCount: 3,
    category: '3',
    recommendedRatio: '4:5',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1, h: 0.56 },
      { id: 's2', x: 0, y: 0.56, w: 0.5, h: 0.44 },
      { id: 's3', x: 0.5, y: 0.56, w: 0.5, h: 0.44 },
    ],
  },
  {
    id: 'three-triptych',
    name: 'Triptych',
    photoCount: 3,
    category: '3',
    recommendedRatio: '16:9',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1 / 3, h: 1 },
      { id: 's2', x: 1 / 3, y: 0, w: 1 / 3, h: 1 },
      { id: 's3', x: 2 / 3, y: 0, w: 1 / 3, h: 1 },
    ],
  },
  {
    id: 'three-filmstrip',
    name: 'Film Strip',
    photoCount: 3,
    category: '3',
    recommendedRatio: '9:16',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1, h: 1 / 3 },
      { id: 's2', x: 0, y: 1 / 3, w: 1, h: 1 / 3 },
      { id: 's3', x: 0, y: 2 / 3, w: 1, h: 1 / 3 },
    ],
  },
  {
    id: 'three-hero-right',
    name: 'Editorial Right',
    photoCount: 3,
    category: '3',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.42, h: 0.5 },
      { id: 's2', x: 0, y: 0.5, w: 0.42, h: 0.5 },
      { id: 's3', x: 0.42, y: 0, w: 0.58, h: 1 },
    ],
  },

  // 4 PHOTOS
  {
    id: 'four-bento',
    name: 'Magazine Bento',
    photoCount: 4,
    category: '4',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.58, h: 0.6 },
      { id: 's2', x: 0.58, y: 0, w: 0.42, h: 0.4 },
      { id: 's3', x: 0, y: 0.6, w: 0.58, h: 0.4 },
      { id: 's4', x: 0.58, y: 0.4, w: 0.42, h: 0.6 },
    ],
  },
  {
    id: 'four-grid',
    name: 'Classic 2×2',
    photoCount: 4,
    category: '4',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.5, h: 0.5 },
      { id: 's2', x: 0.5, y: 0, w: 0.5, h: 0.5 },
      { id: 's3', x: 0, y: 0.5, w: 0.5, h: 0.5 },
      { id: 's4', x: 0.5, y: 0.5, w: 0.5, h: 0.5 },
    ],
  },
  {
    id: 'four-hero-left',
    name: 'Lead + Trio',
    photoCount: 4,
    category: '4',
    recommendedRatio: '4:3',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.62, h: 1 },
      { id: 's2', x: 0.62, y: 0, w: 0.38, h: 1 / 3 },
      { id: 's3', x: 0.62, y: 1 / 3, w: 0.38, h: 1 / 3 },
      { id: 's4', x: 0.62, y: 2 / 3, w: 0.38, h: 1 / 3 },
    ],
  },
  {
    id: 'four-hero-top',
    name: 'Banner + Trio',
    photoCount: 4,
    category: '4',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1, h: 0.58 },
      { id: 's2', x: 0, y: 0.58, w: 1 / 3, h: 0.42 },
      { id: 's3', x: 1 / 3, y: 0.58, w: 1 / 3, h: 0.42 },
      { id: 's4', x: 2 / 3, y: 0.58, w: 1 / 3, h: 0.42 },
    ],
  },
  {
    id: 'four-columns',
    name: 'Four Columns',
    photoCount: 4,
    category: '4',
    recommendedRatio: '16:9',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.25, h: 1 },
      { id: 's2', x: 0.25, y: 0, w: 0.25, h: 1 },
      { id: 's3', x: 0.5, y: 0, w: 0.25, h: 1 },
      { id: 's4', x: 0.75, y: 0, w: 0.25, h: 1 },
    ],
  },

  // 5 PHOTOS
  {
    id: 'five-editorial',
    name: 'Monograph Five',
    photoCount: 5,
    category: '5',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.5, h: 0.6 },
      { id: 's2', x: 0.5, y: 0, w: 0.5, h: 0.6 },
      { id: 's3', x: 0, y: 0.6, w: 1 / 3, h: 0.4 },
      { id: 's4', x: 1 / 3, y: 0.6, w: 1 / 3, h: 0.4 },
      { id: 's5', x: 2 / 3, y: 0.6, w: 1 / 3, h: 0.4 },
    ],
  },
  {
    id: 'five-center',
    name: 'Center Focus',
    photoCount: 5,
    category: '5',
    recommendedRatio: '4:3',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.28, h: 0.5 },
      { id: 's2', x: 0, y: 0.5, w: 0.28, h: 0.5 },
      { id: 's3', x: 0.28, y: 0, w: 0.44, h: 1 },
      { id: 's4', x: 0.72, y: 0, w: 0.28, h: 0.5 },
      { id: 's5', x: 0.72, y: 0.5, w: 0.28, h: 0.5 },
    ],
  },
  {
    id: 'five-stagger',
    name: 'Gallery Wall',
    photoCount: 5,
    category: '5',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.4, h: 0.55 },
      { id: 's2', x: 0.4, y: 0, w: 0.6, h: 0.38 },
      { id: 's3', x: 0.4, y: 0.38, w: 0.3, h: 0.62 },
      { id: 's4', x: 0.7, y: 0.38, w: 0.3, h: 0.62 },
      { id: 's5', x: 0, y: 0.55, w: 0.4, h: 0.45 },
    ],
  },

  // 6+ PHOTOS
  {
    id: 'six-grid-3x2',
    name: 'Contact 3×2',
    photoCount: 6,
    category: '6+',
    recommendedRatio: '4:3',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1 / 3, h: 0.5 },
      { id: 's2', x: 1 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { id: 's3', x: 2 / 3, y: 0, w: 1 / 3, h: 0.5 },
      { id: 's4', x: 0, y: 0.5, w: 1 / 3, h: 0.5 },
      { id: 's5', x: 1 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
      { id: 's6', x: 2 / 3, y: 0.5, w: 1 / 3, h: 0.5 },
    ],
  },
  {
    id: 'six-grid-2x3',
    name: 'Contact 2×3',
    photoCount: 6,
    category: '6+',
    recommendedRatio: '3:4',
    slots: [
      { id: 's1', x: 0, y: 0, w: 0.5, h: 1 / 3 },
      { id: 's2', x: 0.5, y: 0, w: 0.5, h: 1 / 3 },
      { id: 's3', x: 0, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { id: 's4', x: 0.5, y: 1 / 3, w: 0.5, h: 1 / 3 },
      { id: 's5', x: 0, y: 2 / 3, w: 0.5, h: 1 / 3 },
      { id: 's6', x: 0.5, y: 2 / 3, w: 0.5, h: 1 / 3 },
    ],
  },
  {
    id: 'six-feature',
    name: 'Feature + Five',
    photoCount: 6,
    category: '6+',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 2 / 3, h: 2 / 3 },
      { id: 's2', x: 2 / 3, y: 0, w: 1 / 3, h: 1 / 3 },
      { id: 's3', x: 2 / 3, y: 1 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's4', x: 0, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's5', x: 1 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's6', x: 2 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
    ],
  },
  {
    id: 'nine-grid',
    name: 'Archive 3×3',
    photoCount: 9,
    category: '6+',
    recommendedRatio: '1:1',
    slots: [
      { id: 's1', x: 0, y: 0, w: 1 / 3, h: 1 / 3 },
      { id: 's2', x: 1 / 3, y: 0, w: 1 / 3, h: 1 / 3 },
      { id: 's3', x: 2 / 3, y: 0, w: 1 / 3, h: 1 / 3 },
      { id: 's4', x: 0, y: 1 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's5', x: 1 / 3, y: 1 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's6', x: 2 / 3, y: 1 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's7', x: 0, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's8', x: 1 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
      { id: 's9', x: 2 / 3, y: 2 / 3, w: 1 / 3, h: 1 / 3 },
    ],
  },
];

export function getTemplateById(id: string): CollageTemplate {
  return COLLAGE_TEMPLATES.find((t) => t.id === id) || COLLAGE_TEMPLATES[0];
}

// Compute pixel-exact slot rectangle inside a canvas of size (canvasW, canvasH)
// taking into account outer margin, polaroid bottom extra space, and uniform interior gap.
export function computeSlotRect(
  slot: { x: number; y: number; w: number; h: number },
  canvasW: number,
  canvasH: number,
  margin: number,
  gap: number,
  polaroidBottom: number
): { left: number; top: number; width: number; height: number } {
  const innerW = Math.max(20, canvasW - margin * 2);
  const innerH = Math.max(20, canvasH - margin * 2 - polaroidBottom);
  const halfGap = gap / 2;
  const eps = 0.002;

  const isLeftEdge = slot.x <= eps;
  const isRightEdge = slot.x + slot.w >= 1 - eps;
  const isTopEdge = slot.y <= eps;
  const isBottomEdge = slot.y + slot.h >= 1 - eps;

  const left = margin + slot.x * innerW + (isLeftEdge ? 0 : halfGap);
  const right = margin + (slot.x + slot.w) * innerW - (isRightEdge ? 0 : halfGap);
  const top = margin + slot.y * innerH + (isTopEdge ? 0 : halfGap);
  const bottom = margin + (slot.y + slot.h) * innerH - (isBottomEdge ? 0 : halfGap);

  return {
    left,
    top,
    width: Math.max(10, right - left),
    height: Math.max(10, bottom - top),
  };
}
