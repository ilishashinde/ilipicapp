import { CollagePhoto, NormalizedSlot } from '../types/collage';

/**
 * Generates a custom proportional "Zero-Crop" grid layout where every photo sits
 * inside a slot whose aspect ratio closely matches its own natural orientation.
 */
export function buildZeroCropSlots(
  photos: CollagePhoto[],
  canvasW: number,
  canvasH: number
): NormalizedSlot[] {
  const n = photos.length;
  if (n === 0) {
    return [{ id: 's1', x: 0, y: 0, w: 1, h: 1 }];
  }
  if (n === 1) {
    return [{ id: 's1', x: 0, y: 0, w: 1, h: 1 }];
  }

  const targetCanvasAspect = canvasW / Math.max(1, canvasH);
  const aspects = photos.map((p) => {
    const raw = p.width / Math.max(1, p.height);
    // Clamp extremes slightly so narrow panoramas don't collapse rows
    return Math.max(0.55, Math.min(2.2, raw));
  });

  // Choose optimal row count by testing 1..n rows and scoring total aspect distortion
  const partitionIntoRows = (count: number, rowCount: number): number[][] => {
    const rows: number[][] = Array.from({ length: rowCount }, () => []);
    const totalAspect = aspects.reduce((s, a) => s + a, 0);
    const targetRowAspect = totalAspect / rowCount;

    let currentRow = 0;
    let currentSum = 0;
    for (let i = 0; i < count; i++) {
      rows[currentRow].push(i);
      currentSum += aspects[i];
      const remainingItems = count - (i + 1);
      const remainingRows = rowCount - (currentRow + 1);
      if (
        remainingRows > 0 &&
        (currentSum >= targetRowAspect * 0.88 || remainingItems <= remainingRows)
      ) {
        currentRow++;
        currentSum = 0;
      }
    }
    return rows.filter((r) => r.length > 0);
  };

  let bestRows: number[][] = [aspects.map((_, i) => i)];
  let bestScore = Infinity;

  const maxRows = Math.min(n, 4);
  for (let r = 1; r <= maxRows; r++) {
    const rows = partitionIntoRows(n, r);
    // Compute normalized row heights if rows fill width = 1
    const rawHeights = rows.map((row) => {
      const sumAspect = row.reduce((acc, idx) => acc + aspects[idx], 0);
      return 1 / sumAspect;
    });
    const totalRawH = rawHeights.reduce((acc, h) => acc + h, 0);
    const gridAspect = 1 / totalRawH;
    // Penalize difference between natural grid aspect and target canvas aspect
    const score = Math.abs(Math.log(gridAspect / targetCanvasAspect));
    if (score < bestScore) {
      bestScore = score;
      bestRows = rows;
    }
  }

  // Convert winning row partition into exact normalized [0..1] slots summing to 1x1
  const rawHeights = bestRows.map((row) => {
    const sumAspect = row.reduce((acc, idx) => acc + aspects[idx], 0);
    return 1 / sumAspect;
  });
  const totalRawH = rawHeights.reduce((acc, h) => acc + h, 0);

  const slots: NormalizedSlot[] = [];
  let yCursor = 0;
  bestRows.forEach((row, rIdx) => {
    const rowH = rIdx === bestRows.length - 1 ? 1 - yCursor : rawHeights[rIdx] / totalRawH;
    const sumAspect = row.reduce((acc, idx) => acc + aspects[idx], 0);
    let xCursor = 0;
    row.forEach((photoIdx, cIdx) => {
      const w =
        cIdx === row.length - 1 ? 1 - xCursor : aspects[photoIdx] / sumAspect;
      slots.push({
        id: `s${photoIdx + 1}`,
        x: xCursor,
        y: yCursor,
        w,
        h: rowH,
      });
      xCursor += w;
    });
    yCursor += rowH;
  });

  // Sort back by slot index so slot order matches photo array order cleanly
  slots.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)));
  return slots;
}
