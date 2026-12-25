import { ExifData } from '../types/collage';

// Zero-dependency JPEG APP1 EXIF binary parser (supports Intel LE & Motorola BE TIFF headers).
function readAscii(view: DataView, offset: number, length: number): string {
  let out = '';
  const end = Math.min(view.byteLength, offset + length);
  for (let i = offset; i < end; i++) {
    const code = view.getUint8(i);
    if (code === 0) break;
    out += String.fromCharCode(code);
  }
  return out.trim();
}

function readRational(
  view: DataView,
  offset: number,
  littleEndian: boolean
): number | null {
  if (offset + 8 > view.byteLength) return null;
  const num = view.getUint32(offset, littleEndian);
  const den = view.getUint32(offset + 4, littleEndian);
  if (den === 0) return null;
  return num / den;
}

function readTagValue(
  view: DataView,
  tiffStart: number,
  entryOffset: number,
  littleEndian: boolean
): { type: number; count: number; valueOffset: number; inlineOffset: number } {
  const type = view.getUint16(entryOffset + 2, littleEndian);
  const count = view.getUint32(entryOffset + 4, littleEndian);
  const inlineOffset = entryOffset + 8;
  const typeSizes: Record<number, number> = {
    1: 1,
    2: 1,
    3: 2,
    4: 4,
    5: 8,
    7: 1,
    9: 4,
    10: 8,
  };
  const byteSize = (typeSizes[type] || 1) * count;
  const valueOffset =
    byteSize <= 4
      ? inlineOffset
      : tiffStart + view.getUint32(inlineOffset, littleEndian);
  return { type, count, valueOffset, inlineOffset };
}

function formatDate(raw: string): string | undefined {
  // EXIF format: "YYYY:MM:DD HH:MM:SS"
  const m = raw.match(/^(\d{4}):(\d{2}):(\d{2})/);
  if (!m) return raw || undefined;
  return `${m[1]}.${m[2]}.${m[3]}`;
}

function formatShutter(val: number): string {
  if (val >= 1) return `${Math.round(val * 10) / 10}s`;
  const denom = Math.round(1 / val);
  return denom > 0 ? `1/${denom}s` : `${val.toFixed(3)}s`;
}

function parseIfd(
  view: DataView,
  tiffStart: number,
  ifdOffset: number,
  littleEndian: boolean,
  out: Partial<ExifData> & { make?: string; model?: string; exifIfd?: number }
) {
  const abs = tiffStart + ifdOffset;
  if (abs + 2 > view.byteLength) return;
  const count = view.getUint16(abs, littleEndian);

  for (let i = 0; i < count; i++) {
    const entry = abs + 2 + i * 12;
    if (entry + 12 > view.byteLength) break;
    const tag = view.getUint16(entry, littleEndian);
    const meta = readTagValue(view, tiffStart, entry, littleEndian);

    if (tag === 0x010f && meta.type === 2) {
      out.make = readAscii(view, meta.valueOffset, meta.count);
    } else if (tag === 0x0110 && meta.type === 2) {
      out.model = readAscii(view, meta.valueOffset, meta.count);
    } else if (tag === 0x0132 && meta.type === 2 && !out.date) {
      out.date = formatDate(readAscii(view, meta.valueOffset, meta.count));
    } else if (tag === 0x8769) {
      out.exifIfd = view.getUint32(meta.inlineOffset, littleEndian);
    } else if (tag === 0x9003 && meta.type === 2) {
      out.date = formatDate(readAscii(view, meta.valueOffset, meta.count));
    } else if (tag === 0x829a && meta.type === 5) {
      const r = readRational(view, meta.valueOffset, littleEndian);
      if (r && r > 0) out.shutter = formatShutter(r);
    } else if (tag === 0x829d && meta.type === 5) {
      const r = readRational(view, meta.valueOffset, littleEndian);
      if (r && r > 0) out.aperture = `f/${Number(r.toFixed(1))}`;
    } else if (tag === 0x8827 && meta.type === 3) {
      const iso = view.getUint16(meta.valueOffset, littleEndian);
      if (iso > 0) out.iso = `ISO ${iso}`;
    } else if (tag === 0x920a && meta.type === 5) {
      const r = readRational(view, meta.valueOffset, littleEndian);
      if (r && r > 0) out.focalLength = `${Math.round(r)}mm`;
    }
  }
}

export async function extractExifFromFile(file: File): Promise<ExifData | undefined> {
  if (!file.type.includes('jpeg') && !file.type.includes('jpg') && !file.name.match(/\.jpe?g$/i)) {
    return undefined;
  }

  try {
    // Only need the first 128 KB where EXIF APP1 headers live
    const slice = file.slice(0, 128 * 1024);
    const buffer = await slice.arrayBuffer();
    const view = new DataView(buffer);

    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
      return undefined;
    }

    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffda || marker === 0xffd9) break;
      const segLength = view.getUint16(offset, false);
      if (segLength < 2) break;

      if (marker === 0xffe1 && segLength >= 10) {
        const exifHeader = readAscii(view, offset + 2, 4);
        if (exifHeader === 'Exif') {
          const tiffStart = offset + 8;
          if (tiffStart + 8 >= view.byteLength) return undefined;
          const byteOrder = view.getUint16(tiffStart, false);
          const littleEndian = byteOrder === 0x4949;
          if (!littleEndian && byteOrder !== 0x4d4d) return undefined;
          const firstIfd = view.getUint32(tiffStart + 4, littleEndian);

          const parsed: Partial<ExifData> & {
            make?: string;
            model?: string;
            exifIfd?: number;
          } = {};
          parseIfd(view, tiffStart, firstIfd, littleEndian, parsed);
          if (parsed.exifIfd) {
            parseIfd(view, tiffStart, parsed.exifIfd, littleEndian, parsed);
          }

          let camera: string | undefined;
          if (parsed.model) {
            const make = parsed.make?.trim();
            if (make && !parsed.model.toLowerCase().startsWith(make.toLowerCase())) {
              camera = `${make} ${parsed.model}`;
            } else {
              camera = parsed.model;
            }
          } else if (parsed.make) {
            camera = parsed.make;
          }

          const result: ExifData = {
            ...(camera ? { camera } : {}),
            ...(parsed.date ? { date: parsed.date } : {}),
            ...(parsed.focalLength ? { focalLength: parsed.focalLength } : {}),
            ...(parsed.aperture ? { aperture: parsed.aperture } : {}),
            ...(parsed.shutter ? { shutter: parsed.shutter } : {}),
            ...(parsed.iso ? { iso: parsed.iso } : {}),
          };
          return Object.keys(result).length > 0 ? result : undefined;
        }
      }

      offset += segLength;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export function formatExifSummary(exif?: ExifData): string {
  if (!exif) return '';
  const parts = [
    exif.camera,
    exif.focalLength,
    exif.aperture,
    exif.shutter,
    exif.iso,
    exif.date,
  ].filter(Boolean);
  return parts.join(' · ');
}
