import { Check, Copy, Download, Loader2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getAspectDimensions } from '../data/presets';
import {
  CollageCellState,
  CollagePhoto,
  CollageStyle,
  ExportFormat,
  NormalizedSlot,
  StickerOverlay,
  TextOverlay,
} from '../types/collage';
import {
  downloadBlob,
  exportCarouselSlides,
  exportCollageBlob,
  renderCollageToCanvas,
} from '../utils/exportCollage';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  templateId: string;
  customSlots: NormalizedSlot[] | null;
  cells: Record<string, CollageCellState>;
  photos: CollagePhoto[];
  style: CollageStyle;
  stickers: StickerOverlay[];
  textOverlays: TextOverlay[];
}

const FORMAT_OPTIONS: { id: ExportFormat; label: string; ext: string }[] = [
  { id: 'image/png', label: 'PNG', ext: 'png' },
  { id: 'image/jpeg', label: 'JPEG', ext: 'jpg' },
  { id: 'image/webp', label: 'WebP', ext: 'webp' },
];

export function ExportModal({
  open,
  onClose,
  templateId,
  customSlots,
  cells,
  photos,
  style,
  stickers,
  textOverlays,
}: ExportModalProps) {
  const [exportMode, setExportMode] = useState<'single' | 'carousel'>('single');
  const [slideCount, setSlideCount] = useState<2 | 3 | 4 | 5>(3);
  const [includeCropMarks, setIncludeCropMarks] = useState(false);
  const [format, setFormat] = useState<ExportFormat>('image/png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [quality, setQuality] = useState<number>(0.92);
  const [filename, setFilename] = useState('ilipic-collage');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const ratio = getAspectDimensions(style.aspectRatio);
  const outW = Math.round(ratio.width * scale);
  const outH = Math.round(ratio.height * scale);
  const slideW = Math.round(outW / slideCount);

  useEffect(() => {
    if (!open) return;
    if (style.carouselSlides >= 2) {
      setExportMode('carousel');
      setSlideCount(style.carouselSlides as 2 | 3 | 4 | 5);
    } else {
      setExportMode('single');
    }
    setIncludeCropMarks(Boolean(style.printGuides));
  }, [open, style.carouselSlides, style.printGuides]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setErrorMsg(null);
    setCopied(false);

    renderCollageToCanvas({
      templateId,
      customSlots,
      cells,
      photos,
      style,
      stickers,
      textOverlays,
      scale: 0.45,
      includeCropMarks: exportMode === 'single' && includeCropMarks,
    })
      .then((canvas) => {
        if (!active) return;
        setPreviewUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {
        if (!active) return;
        setErrorMsg('Unable to generate preview image.');
      });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      active = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [
    open,
    templateId,
    customSlots,
    cells,
    photos,
    style,
    stickers,
    textOverlays,
    exportMode,
    includeCropMarks,
    onClose,
  ]);

  if (!open) return null;

  const currentExt = FORMAT_OPTIONS.find((f) => f.id === format)?.ext || 'png';
  const safeBaseName =
    filename
      .trim()
      .replace(/[^a-zA-Z0-9-_ ]/g, '')
      .replace(/\s+/g, '-') || 'ilipic-collage';

  const handleDownload = async () => {
    setIsExporting(true);
    setErrorMsg(null);
    try {
      const effectiveStyle: CollageStyle =
        format === 'image/jpeg' && style.backgroundMode === 'transparent'
          ? { ...style, backgroundMode: 'solid', backgroundColor: '#FFFFFF' }
          : style;
      const baseOptions = {
        templateId,
        customSlots,
        cells,
        photos,
        style: effectiveStyle,
        stickers,
        textOverlays,
        scale,
        includeCropMarks: exportMode === 'single' && includeCropMarks,
      };
      if (exportMode === 'carousel') {
        const slides = await exportCarouselSlides(baseOptions, slideCount, format, quality);
        slides.forEach((s, idx) => {
          window.setTimeout(() => {
            downloadBlob(s.blob, `${safeBaseName}-slide-${idx + 1}.${currentExt}`);
          }, idx * 140);
        });
      } else {
        const blob = await exportCollageBlob(baseOptions, format, quality);
        downloadBlob(blob, `${safeBaseName}.${currentExt}`);
      }
      onClose();
    } catch {
      setErrorMsg('Export failed. Please try a smaller resolution scale.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopy = async () => {
    setIsCopying(true);
    setErrorMsg(null);
    try {
      const blob = await exportCollageBlob(
        {
          templateId,
          customSlots,
          cells,
          photos,
          style,
          stickers,
          textOverlays,
          scale: Math.min(scale, 2),
          includeCropMarks: exportMode === 'single' && includeCropMarks,
        },
        'image/png',
        1
      );
      if (navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      } else {
        setErrorMsg('Clipboard image copy is not supported in this browser.');
      }
    } catch {
      setErrorMsg('Could not copy image to clipboard.');
    } finally {
      setIsCopying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#161619] border border-[#2a2a30] rounded-xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Preview Pane */}
        <div className="md:w-1/2 p-6 bg-[#101012] flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#26262a] min-h-[240px]">
          {previewUrl ? (
            <div
              className={`relative max-w-full max-h-[300px] overflow-hidden rounded-md shadow-xl ${
                style.backgroundMode === 'transparent' ? 'checkerboard-bg' : ''
              }`}
            >
              <img
                src={previewUrl}
                alt="Collage export preview"
                className="max-w-full max-h-[300px] object-contain block"
                referrerPolicy="no-referrer"
              />
              {exportMode === 'carousel' && (
                <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: slideCount - 1 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="absolute top-0 bottom-0 border-l border-dashed border-blue-400/90"
                      style={{ left: `${((idx + 1) / slideCount) * 100}%` }}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-[#9A9AA3]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Rendering preview…</span>
            </div>
          )}
          <div className="mt-4 flex items-center gap-2 text-xs text-[#9A9AA3] font-mono tabular-nums">
            <span>
              {exportMode === 'carousel'
                ? `${slideCount} × (${slideW} × ${outH} px)`
                : `${outW} × ${outH} px`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{ratio.physicalNote || style.aspectRatio}</span>
          </div>
        </div>

        {/* Settings Pane */}
        <div className="md:w-1/2 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <h2
                id="export-modal-title"
                className="font-display text-lg font-semibold text-[#F4F4F5]"
              >
                Export Collage
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close export modal"
                className="p-1.5 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#222227] rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Export Mode */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#A1A1AA]">Mode</span>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#0F0F11] border border-[#26262a] rounded-md">
                {(['single', 'carousel'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setExportMode(m)}
                    className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      exportMode === m
                        ? 'bg-[#26262c] text-[#F4F4F5]'
                        : 'text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {m === 'single' ? 'Single Image' : 'Carousel Slides'}
                  </button>
                ))}
              </div>
              {exportMode === 'carousel' && (
                <div className="grid grid-cols-4 gap-1 p-1 bg-[#0F0F11] border border-[#26262a] rounded-md mt-1.5">
                  {([2, 3, 4, 5] as const).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setSlideCount(n)}
                      className={`py-1 text-xs font-medium font-mono tabular-nums rounded transition-colors cursor-pointer ${
                        slideCount === n
                          ? 'bg-[#26262c] text-[#F4F4F5]'
                          : 'text-[#9A9AA3] hover:text-[#F4F4F5]'
                      }`}
                    >
                      {n} slides
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Filename */}
            <div className="space-y-1.5">
              <label
                htmlFor="export-filename"
                className="block text-xs font-medium text-[#A1A1AA]"
              >
                File Name
              </label>
              <div className="flex items-center bg-[#0F0F11] border border-[#2a2a30] rounded-md overflow-hidden focus-within:border-blue-500">
                <input
                  id="export-filename"
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-transparent text-[#F4F4F5] outline-none"
                />
                <span className="pr-3 text-xs font-mono text-[#71717A] shrink-0">
                  {exportMode === 'carousel' ? `-slide-1.${currentExt}` : `.${currentExt}`}
                </span>
              </div>
            </div>

            {/* Format */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#A1A1AA]">Format</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#0F0F11] border border-[#26262a] rounded-md">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFormat(opt.id)}
                    className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                      format === opt.id
                        ? 'bg-[#26262c] text-[#F4F4F5]'
                        : 'text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {format === 'image/jpeg' && style.backgroundMode === 'transparent' && (
                <p className="text-xs text-[#9A9AA3]">
                  JPEG replaces transparent margins with gallery white.
                </p>
              )}
            </div>

            {/* Resolution Scale */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-[#A1A1AA]">Resolution</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-[#0F0F11] border border-[#26262a] rounded-md">
                {([1, 2, 3] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScale(s)}
                    className={`py-1.5 text-xs font-medium font-mono tabular-nums rounded transition-colors cursor-pointer whitespace-nowrap ${
                      scale === s
                        ? 'bg-[#26262c] text-[#F4F4F5]'
                        : 'text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    {s}×
                  </button>
                ))}
              </div>
            </div>

            {/* Quality (JPEG / WebP) */}
            {format !== 'image/png' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#A1A1AA]">Quality</span>
                  <span className="font-mono tabular-nums text-[#F4F4F5]">
                    {Math.round(quality * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={1}
                  step={0.02}
                  value={quality}
                  onChange={(e) => setQuality(parseFloat(e.target.value))}
                  className="studio-slider"
                />
              </div>
            )}

            {/* Print crop marks checkbox (single image mode) */}
            {exportMode === 'single' && (
              <label className="flex items-center gap-2.5 text-xs text-[#C4C4CC] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeCropMarks}
                  onChange={(e) => setIncludeCropMarks(e.target.checked)}
                  className="rounded border-[#3a3a45] bg-[#0F0F11] accent-[#F4F4F5]"
                />
                <span>Include print trim &amp; crop marks</span>
              </label>
            )}

            {errorMsg && (
              <p className="text-xs text-red-400" role="alert">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={isCopying || isExporting}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium text-[#F4F4F5] bg-[#222227] hover:bg-[#2c2c33] border border-[#32323a] rounded-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied
                </>
              ) : isCopying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Copying…
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy PNG
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F0F11] bg-[#F4F4F5] hover:bg-white rounded-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  {exportMode === 'carousel' ? `Download ${slideCount}` : 'Download'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
