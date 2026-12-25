import {
  ArrowLeftRight,
  FlipHorizontal2,
  ImagePlus,
  Maximize2,
  Minus,
  Minimize2,
  Plus,
  Redo2,
  RotateCw,
  Shuffle,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  buildCssFilter,
  COLOR_WASH_PRESETS,
  getAspectDimensions,
  getFontCss,
  LIGHT_LEAK_PRESETS,
} from '../data/presets';
import { buildStickerDataUrl, getStickerDef } from '../data/stickers';
import { computeSlotRect, getTemplateById } from '../data/templates';
import {
  CollageCellState,
  CollagePhoto,
  CollageStyle,
  NormalizedSlot,
  StickerOverlay,
  TextOverlay,
} from '../types/collage';
import { buildEdgeSvgPath } from '../utils/edgePaths';
import { buildExifStripLabel } from '../utils/exportCollage';

function isDarkBgForGuides(style: CollageStyle): boolean {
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

interface CollageCanvasProps {
  templateId: string;
  customSlots: NormalizedSlot[] | null;
  cells: Record<string, CollageCellState>;
  photos: CollagePhoto[];
  style: CollageStyle;
  stickers: StickerOverlay[];
  textOverlays: TextOverlay[];
  selectedSlotId: string | null;
  selectedStickerId: string | null;
  selectedTextId: string | null;
  swapSourceSlotId: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onSelectSlot: (slotId: string | null) => void;
  onSelectSticker: (stickerId: string | null) => void;
  onSelectText: (textId: string | null) => void;
  onStartSwap: (slotId: string | null) => void;
  onSwapSlots: (slotA: string, slotB: string) => void;
  onDropPhotoOnSlot: (slotId: string, photoId: string) => void;
  onUploadFilesToSlot: (slotId: string | null, files: FileList) => void;
  onTriggerUploadPicker: (slotId: string | null) => void;
  onUpdateCellTransform: (
    slotId: string,
    patch: Partial<CollageCellState['transform']>,
    commitHistory?: boolean
  ) => void;
  onClearSlot: (slotId: string) => void;
  onUpdateSticker: (
    stickerId: string,
    patch: Partial<StickerOverlay>,
    commitHistory?: boolean
  ) => void;
  onUpdateTextPosition: (
    textId: string,
    x: number,
    y: number,
    commitHistory?: boolean
  ) => void;
  onUndo: () => void;
  onRedo: () => void;
  onShuffle: () => void;
  onResetAllCrops: () => void;
  onRequestStickerTab: () => void;
  onRequestTextTab: () => void;
}

export function CollageCanvas({
  templateId,
  customSlots,
  cells,
  photos,
  style,
  stickers,
  textOverlays,
  selectedSlotId,
  selectedStickerId,
  selectedTextId,
  swapSourceSlotId,
  canUndo,
  canRedo,
  onSelectSlot,
  onSelectSticker,
  onSelectText,
  onStartSwap,
  onSwapSlots,
  onDropPhotoOnSlot,
  onUploadFilesToSlot,
  onTriggerUploadPicker,
  onUpdateCellTransform,
  onClearSlot,
  onUpdateSticker,
  onUpdateTextPosition,
  onUndo,
  onRedo,
  onShuffle,
  onResetAllCrops,
  onRequestStickerTab,
  onRequestTextTab,
}: CollageCanvasProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 640 });
  const [userZoom, setUserZoom] = useState(1);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const [isStageFileDrag, setIsStageFileDrag] = useState(false);

  const ratio = getAspectDimensions(style.aspectRatio);
  const baseW = ratio.width;
  const baseH = ratio.height;
  const effects = style.effects;

  const template = useMemo(() => getTemplateById(templateId), [templateId]);
  const activeSlots = useMemo(
    () => (customSlots && customSlots.length > 0 ? customSlots : template.slots),
    [customSlots, template.slots]
  );
  const photoMap = useMemo(
    () => new Map(photos.map((p) => [p.id, p])),
    [photos]
  );
  const useCustomEdge = style.edgeStyle && style.edgeStyle !== 'clean';
  const darkArtboard = isDarkBgForGuides(style);
  const exifStripLabel = useMemo(
    () =>
      effects.exifStrip
        ? buildExifStripLabel(activeSlots, cells, photos, effects.exifStripCustomText)
        : '',
    [activeSlots, cells, effects.exifStrip, effects.exifStripCustomText, photos]
  );

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setUserZoom(1);
  }, [style.aspectRatio]);

  const paddingX = stageSize.width < 640 ? 28 : 72;
  const paddingY = stageSize.height < 520 ? 28 : 68;
  const fitScale = Math.min(
    Math.max(0.1, (stageSize.width - paddingX) / baseW),
    Math.max(0.1, (stageSize.height - paddingY) / baseH),
    1
  );
  const viewScale = fitScale * userZoom;
  const displayW = Math.round(baseW * viewScale);
  const displayH = Math.round(baseH * viewScale);

  // Gesture refs
  const panStateRef = useRef<{
    slotId: string;
    startX: number;
    startY: number;
    initialPanX: number;
    initialPanY: number;
    maxPanX: number;
    maxPanY: number;
    fit: 'cover' | 'contain';
    rectW: number;
    rectH: number;
    moved: boolean;
  } | null>(null);

  const stickerDragRef = useRef<{
    stickerId: string;
    mode: 'move' | 'resize';
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    initialWidth: number;
    lastX: number;
    lastY: number;
    lastWidth: number;
    moved: boolean;
  } | null>(null);

  const textDragRef = useRef<{
    textId: string;
    startX: number;
    startY: number;
    initialX: number;
    initialY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (panStateRef.current) {
        const p = panStateRef.current;
        const dx = (e.clientX - p.startX) / viewScale;
        const dy = (e.clientY - p.startY) / viewScale;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) p.moved = true;

        let nextPanX = p.initialPanX;
        let nextPanY = p.initialPanY;
        if (p.fit === 'cover') {
          if (p.maxPanX > 0.5) {
            nextPanX = Math.max(-50, Math.min(50, p.initialPanX + (dx / p.maxPanX) * 50));
          }
          if (p.maxPanY > 0.5) {
            nextPanY = Math.max(-50, Math.min(50, p.initialPanY + (dy / p.maxPanY) * 50));
          }
        } else {
          nextPanX = Math.max(-50, Math.min(50, p.initialPanX + (dx / p.rectW) * 100));
          nextPanY = Math.max(-50, Math.min(50, p.initialPanY + (dy / p.rectH) * 100));
        }

        onUpdateCellTransform(
          p.slotId,
          { panX: Math.round(nextPanX * 10) / 10, panY: Math.round(nextPanY * 10) / 10 },
          false
        );
      } else if (stickerDragRef.current) {
        const sd = stickerDragRef.current;
        if (sd.mode === 'move') {
          const dx = (e.clientX - sd.startX) / (baseW * viewScale);
          const dy = (e.clientY - sd.startY) / (baseH * viewScale);
          if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) sd.moved = true;
          const nextX = Math.max(0.02, Math.min(0.98, sd.initialX + dx));
          const nextY = Math.max(0.02, Math.min(0.98, sd.initialY + dy));
          sd.lastX = nextX;
          sd.lastY = nextY;
          onUpdateSticker(sd.stickerId, { x: nextX, y: nextY }, false);
        } else {
          const dx = (e.clientX - sd.startX) / viewScale;
          const nextW = Math.max(36, Math.min(640, Math.round(sd.initialWidth + dx * 2)));
          if (Math.abs(nextW - sd.initialWidth) > 1) sd.moved = true;
          sd.lastWidth = nextW;
          onUpdateSticker(sd.stickerId, { width: nextW }, false);
        }
      } else if (textDragRef.current) {
        const td = textDragRef.current;
        const dx = (e.clientX - td.startX) / (baseW * viewScale);
        const dy = (e.clientY - td.startY) / (baseH * viewScale);
        if (Math.abs(dx) > 0.002 || Math.abs(dy) > 0.002) td.moved = true;
        const nextX = Math.max(0.03, Math.min(0.97, td.initialX + dx));
        const nextY = Math.max(0.03, Math.min(0.97, td.initialY + dy));
        td.lastX = nextX;
        td.lastY = nextY;
        onUpdateTextPosition(td.textId, nextX, nextY, false);
      }
    };

    const handlePointerUp = () => {
      if (panStateRef.current) {
        const p = panStateRef.current;
        if (p.moved) onUpdateCellTransform(p.slotId, {}, true);
        panStateRef.current = null;
      }
      if (stickerDragRef.current) {
        const sd = stickerDragRef.current;
        if (sd.moved) {
          if (sd.mode === 'move') {
            onUpdateSticker(sd.stickerId, { x: sd.lastX, y: sd.lastY }, true);
          } else {
            onUpdateSticker(sd.stickerId, { width: sd.lastWidth }, true);
          }
        }
        stickerDragRef.current = null;
      }
      if (textDragRef.current) {
        const td = textDragRef.current;
        if (td.moved) {
          onUpdateTextPosition(td.textId, td.lastX, td.lastY, true);
        }
        textDragRef.current = null;
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [baseH, baseW, onUpdateCellTransform, onUpdateSticker, onUpdateTextPosition, viewScale]);

  const artboardBgStyle: React.CSSProperties =
    style.backgroundMode === 'solid'
      ? { backgroundColor: style.backgroundColor }
      : style.backgroundMode === 'gradient'
        ? {
            backgroundImage: `linear-gradient(${style.gradient.angle}deg, ${style.gradient.from}, ${style.gradient.to})`,
          }
        : {};

  const selectedCell = selectedSlotId ? cells[selectedSlotId] : null;
  const selectedSlotMeta = selectedSlotId
    ? activeSlots.find((s) => s.id === selectedSlotId)
    : null;
  const selectedRect = selectedSlotMeta
    ? computeSlotRect(
        selectedSlotMeta,
        baseW,
        baseH,
        style.margin,
        style.gap,
        style.polaroidBottom
      )
    : null;

  const activeLightLeak = LIGHT_LEAK_PRESETS.find((l) => l.id === effects.lightLeak);
  const activeColorWash = COLOR_WASH_PRESETS.find((w) => w.id === effects.colorWash);
  const grainLevel = effects.grainAmount > 0 ? effects.grainAmount : style.grain ? 30 : 0;

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      {/* Compact Workspace Toolbar above canvas */}
      <div className="h-11 px-3 md:px-4 border-b border-[#222226] bg-[#121214] flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={() => onTriggerUploadPicker(selectedSlotId)}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-[#0F0F11] bg-[#E4E4E7] hover:bg-white rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 mr-1"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            <span>Add Photos</span>
          </button>

          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="p-1.5 text-[#B4B4BC] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
            aria-label="Redo"
            className="p-1.5 text-[#B4B4BC] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
          >
            <Redo2 className="w-4 h-4" />
          </button>

          <span className="mx-1.5 h-4 w-px bg-[#26262b] hidden sm:inline-block" aria-hidden="true" />

          <button
            type="button"
            onClick={onShuffle}
            className="hidden sm:flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-[#C4C4CC] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Shuffle</span>
          </button>
          <button
            type="button"
            onClick={onResetAllCrops}
            className="hidden xl:inline-flex px-2 py-1 text-xs font-medium text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Reset Crop
          </button>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {swapSourceSlotId && (
            <button
              type="button"
              onClick={() => onStartSwap(null)}
              className="text-xs font-medium text-blue-400 hover:text-blue-300 whitespace-nowrap cursor-pointer"
            >
              Pick slot to swap · Cancel
            </button>
          )}
          <span className="hidden md:inline text-xs text-[#71717A] font-mono tabular-nums whitespace-nowrap">
            {ratio.physicalNote || style.aspectRatio} · {baseW}×{baseH}
            {customSlots && customSlots.length > 0 ? ' · Zero-Crop' : ''}
          </span>
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setUserZoom((z) => Math.max(0.5, Math.round((z - 0.15) * 100) / 100))}
              aria-label="Zoom out"
              className="p-1 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setUserZoom(1)}
              title="Reset zoom to fit"
              className="min-w-[44px] text-center text-xs font-mono tabular-nums text-[#C4C4CC] hover:text-[#F4F4F5] py-0.5 rounded hover:bg-[#222227] transition-colors cursor-pointer"
            >
              {Math.round(userZoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => setUserZoom((z) => Math.min(2.2, Math.round((z + 0.15) * 100) / 100))}
              aria-label="Zoom in"
              className="p-1 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#222227] rounded transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Drafting Viewport */}
      <div
        ref={stageRef}
        className={`relative flex-1 overflow-auto studio-canvas-bg flex items-center justify-center p-6 ${
          isStageFileDrag ? 'ring-2 ring-inset ring-blue-500/70' : ''
        }`}
        onClick={() => {
          onSelectSlot(null);
          onSelectSticker(null);
          onSelectText(null);
          onStartSwap(null);
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes('Files')) {
            e.preventDefault();
            setIsStageFileDrag(true);
          }
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setIsStageFileDrag(false);
        }}
        onDrop={(e) => {
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            e.preventDefault();
            setIsStageFileDrag(false);
            onUploadFilesToSlot(null, e.dataTransfer.files);
          }
        }}
      >
        <div
          className="relative shrink-0"
          style={{ width: `${displayW}px`, height: `${displayH}px` }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className={`relative origin-top-left shadow-[0_24px_64px_rgba(0,0,0,0.65)] select-none overflow-hidden ${
              style.backgroundMode === 'transparent' ? 'checkerboard-bg' : ''
            }`}
            style={{
              width: `${baseW}px`,
              height: `${baseH}px`,
              transform: `scale(${viewScale})`,
              ...artboardBgStyle,
            }}
            onClick={() => {
              onSelectSlot(null);
              onSelectSticker(null);
              onSelectText(null);
              onStartSwap(null);
            }}
          >
            {/* Hidden SVG clipPath definitions for exact WYSIWYG cutout edges */}
            {useCustomEdge && (
              <svg
                width="0"
                height="0"
                aria-hidden="true"
                className="absolute pointer-events-none"
              >
                <defs>
                  {activeSlots.map((slot) => {
                    const rect = computeSlotRect(
                      slot,
                      baseW,
                      baseH,
                      style.margin,
                      style.gap,
                      style.polaroidBottom
                    );
                    const d = buildEdgeSvgPath(
                      style.edgeStyle,
                      rect.width,
                      rect.height,
                      style.radius,
                      slot.id
                    );
                    return (
                      <clipPath
                        key={`${slot.id}-${style.edgeStyle}-${Math.round(rect.width)}x${Math.round(rect.height)}`}
                        id={`folio-clip-${slot.id}`}
                        clipPathUnits="userSpaceOnUse"
                      >
                        <path d={d} />
                      </clipPath>
                    );
                  })}
                </defs>
              </svg>
            )}

            {/* Grid Photo Slots */}
            {activeSlots.map((slot) => {
              const rect = computeSlotRect(
                slot,
                baseW,
                baseH,
                style.margin,
                style.gap,
                style.polaroidBottom
              );
              const edgePathD = useCustomEdge
                ? buildEdgeSvgPath(
                    style.edgeStyle,
                    rect.width,
                    rect.height,
                    style.radius,
                    slot.id
                  )
                : null;
              const cell = cells[slot.id];
              const photo = cell?.photoId ? photoMap.get(cell.photoId) : null;
              const isSelected = selectedSlotId === slot.id;
              const isSwapSource = swapSourceSlotId === slot.id;
              const isSwapTarget =
                Boolean(swapSourceSlotId) && swapSourceSlotId !== slot.id;
              const isDragOver = dragOverSlotId === slot.id;

              let imgStyle: React.CSSProperties = {};
              let maxPanX = 0;
              let maxPanY = 0;

              if (photo && cell) {
                const t = cell.transform;
                const rotated = t.rotation === 90 || t.rotation === 270;
                const natW = rotated ? photo.height : photo.width;
                const natH = rotated ? photo.width : photo.height;
                const scaleCover = Math.max(rect.width / natW, rect.height / natH);
                const scaleContain = Math.min(rect.width / natW, rect.height / natH);
                const baseScale = t.fit === 'cover' ? scaleCover : scaleContain;
                const finalScale = baseScale * t.zoom;
                const dispW = natW * finalScale;
                const dispH = natH * finalScale;

                maxPanX = Math.max(0, (dispW - rect.width) / 2);
                maxPanY = Math.max(0, (dispH - rect.height) / 2);
                const offsetX =
                  t.fit === 'cover'
                    ? (t.panX / 50) * maxPanX
                    : (t.panX / 100) * rect.width;
                const offsetY =
                  t.fit === 'cover'
                    ? (t.panY / 50) * maxPanY
                    : (t.panY / 100) * rect.height;

                const drawW = photo.width * finalScale;
                const drawH = photo.height * finalScale;

                imgStyle = {
                  position: 'absolute',
                  width: `${drawW}px`,
                  height: `${drawH}px`,
                  left: '50%',
                  top: '50%',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) rotate(${t.rotation}deg) scale(${
                    t.flipX ? -1 : 1
                  }, ${t.flipY ? -1 : 1})`,
                  filter: buildCssFilter(cell.adjustments, effects.bloom),
                  pointerEvents: 'none',
                };
              }

              return (
                <div
                  key={slot.id}
                  style={{
                    left: `${rect.left}px`,
                    top: `${rect.top}px`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                    filter:
                      useCustomEdge && style.shadow
                        ? 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.28))'
                        : undefined,
                  }}
                  className="absolute"
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label={photo ? `Photo slot: ${photo.name}` : 'Empty photo slot — click to upload'}
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: useCustomEdge ? '0px' : `${style.radius}px`,
                      clipPath: useCustomEdge ? `url(#folio-clip-${slot.id})` : undefined,
                      boxShadow:
                        !useCustomEdge && style.shadow
                          ? '0 8px 24px rgba(0, 0, 0, 0.24)'
                          : 'none',
                      border:
                        !useCustomEdge && style.borderWidth > 0
                          ? `${style.borderWidth}px solid ${style.borderColor}`
                          : undefined,
                      backgroundColor: photo ? '#18181b' : 'rgba(128, 128, 136, 0.14)',
                    }}
                    className={`relative w-full h-full overflow-hidden transition-shadow duration-150 focus-visible:outline-none ${
                      isSwapTarget
                        ? 'cursor-pointer'
                        : photo
                          ? 'cursor-grab active:cursor-grabbing'
                          : 'cursor-pointer hover:bg-neutral-500/20'
                    }`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (swapSourceSlotId && swapSourceSlotId !== slot.id) {
                      onSwapSlots(swapSourceSlotId, slot.id);
                      onStartSwap(null);
                      onSelectSlot(slot.id);
                      return;
                    }
                    onSelectSticker(null);
                    onSelectText(null);
                    onSelectSlot(slot.id);
                    if (!photo) {
                      onTriggerUploadPicker(slot.id);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (swapSourceSlotId && swapSourceSlotId !== slot.id) {
                        onSwapSlots(swapSourceSlotId, slot.id);
                        onStartSwap(null);
                      } else if (!photo) {
                        onTriggerUploadPicker(slot.id);
                      } else {
                        onSelectSlot(slot.id);
                      }
                    }
                  }}
                  onPointerDown={(e) => {
                    if (!photo || !cell || e.button !== 0 || swapSourceSlotId) return;
                    e.stopPropagation();
                    onSelectSticker(null);
                    onSelectText(null);
                    onSelectSlot(slot.id);
                    panStateRef.current = {
                      slotId: slot.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      initialPanX: cell.transform.panX,
                      initialPanY: cell.transform.panY,
                      maxPanX,
                      maxPanY,
                      fit: cell.transform.fit,
                      rectW: rect.width,
                      rectH: rect.height,
                      moved: false,
                    };
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (!photo) {
                      onTriggerUploadPicker(slot.id);
                      return;
                    }
                    onUpdateCellTransform(
                      slot.id,
                      { panX: 0, panY: 0, zoom: 1 },
                      true
                    );
                  }}
                  onWheel={(e) => {
                    if (!photo || !cell || !isSelected) return;
                    e.preventDefault();
                    e.stopPropagation();
                    const delta = e.deltaY < 0 ? 0.08 : -0.08;
                    const nextZoom = Math.max(
                      1,
                      Math.min(3, Math.round((cell.transform.zoom + delta) * 100) / 100)
                    );
                    onUpdateCellTransform(slot.id, { zoom: nextZoom }, false);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverSlotId(slot.id);
                  }}
                  onDragLeave={() => {
                    setDragOverSlotId((prev) => (prev === slot.id ? null : prev));
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDragOverSlotId(null);
                    const draggedPhotoId = e.dataTransfer.getData('application/x-folio-photo');
                    if (draggedPhotoId) {
                      onDropPhotoOnSlot(slot.id, draggedPhotoId);
                      onSelectSlot(slot.id);
                      return;
                    }
                    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                      onUploadFilesToSlot(slot.id, e.dataTransfer.files);
                      onSelectSlot(slot.id);
                    }
                  }}
                >
                  {photo ? (
                    <img
                      src={photo.src}
                      alt={photo.name}
                      draggable={false}
                      referrerPolicy="no-referrer"
                      style={imgStyle}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-neutral-500 p-4">
                      <Upload className="w-11 h-11 opacity-60" />
                      <span
                        className="font-medium opacity-80 text-center"
                        style={{
                          fontSize: `${Math.max(20, 26 / Math.max(0.5, viewScale * 1.1))}px`,
                        }}
                      >
                        Add photo
                      </span>
                    </div>
                  )}

                  {(isSelected || isSwapSource || isSwapTarget || isDragOver) && (
                    <div
                      className={`absolute inset-0 pointer-events-none ${
                        isDragOver
                          ? 'bg-blue-500/20'
                          : isSwapTarget
                            ? 'bg-blue-500/12'
                            : ''
                      }`}
                      style={{
                        borderRadius: useCustomEdge ? '0px' : `${style.radius}px`,
                        boxShadow: isDragOver
                          ? `inset 0 0 0 ${Math.max(3, 3 / viewScale)}px #3b82f6`
                          : isSwapSource
                            ? `inset 0 0 0 ${Math.max(3, 3 / viewScale)}px #f59e0b`
                            : isSwapTarget
                              ? `inset 0 0 0 ${Math.max(2, 2 / viewScale)}px #60a5fa`
                              : `inset 0 0 0 ${Math.max(2, 2.5 / viewScale)}px #3b82f6`,
                      }}
                    />
                  )}
                  </div>

                  {/* SVG border stroke for cutout edges so outline follows exact tear/notch */}
                  {useCustomEdge && style.borderWidth > 0 && edgePathD && (
                    <svg
                      viewBox={`0 0 ${rect.width} ${rect.height}`}
                      className="absolute inset-0 w-full h-full pointer-events-none"
                      aria-hidden="true"
                    >
                      <path
                        d={edgePathD}
                        fill="none"
                        stroke={style.borderColor}
                        strokeWidth={style.borderWidth * 1.6}
                      />
                    </svg>
                  )}
                </div>
              );
            })}

            {/* Atmospheric Overlay Effects (matching exportCollage.ts) */}
            {effects.colorWash !== 'none' && effects.colorWashOpacity > 0 && activeColorWash && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none mix-blend-soft-light"
                style={{
                  backgroundColor: activeColorWash.color,
                  opacity: effects.colorWashOpacity / 100,
                }}
              />
            )}

            {effects.fade > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundColor: `rgba(244, 240, 232, ${(effects.fade / 100) * 0.55})`,
                }}
              />
            )}

            {effects.lightLeak !== 'none' &&
              effects.lightLeakIntensity > 0 &&
              activeLightLeak && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none mix-blend-screen"
                  style={{
                    backgroundImage: activeLightLeak.cssGradient,
                    opacity: effects.lightLeakIntensity / 100,
                  }}
                />
              )}

            {effects.vignette > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  backgroundImage: `radial-gradient(circle at center, rgba(0,0,0,0) 40%, rgba(10,10,12,${
                    (effects.vignette / 100) * 0.78
                  }) 100%)`,
                }}
              />
            )}

            {grainLevel > 0 && (
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none mix-blend-overlay"
                style={{
                  opacity: Math.min(0.45, grainLevel / 200),
                  backgroundImage:
                    'repeating-radial-gradient(circle at 0 0, #fff 0, #000 1px, transparent 2px)',
                  backgroundSize: '6px 6px',
                }}
              />
            )}

            {effects.dateStamp && effects.dateStampText.trim() && (
              <div
                aria-hidden="true"
                className="absolute pointer-events-none font-mono font-medium"
                style={{
                  right: `${Math.max(24, style.margin + 18)}px`,
                  bottom: `${Math.max(22, style.margin + 16)}px`,
                  fontSize: `${Math.round(Math.min(baseW, baseH) * 0.032)}px`,
                  color: '#FF9F43',
                  textShadow: '0 0 12px rgba(255, 110, 20, 0.85)',
                }}
              >
                {effects.dateStampText}
              </div>
            )}

            {/* EXIF / Contact Sheet Footer Strip */}
            {effects.exifStrip && exifStripLabel && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 pointer-events-none font-mono font-medium uppercase flex items-center justify-center text-center px-6 truncate"
                style={{
                  fontSize: `${Math.max(13, Math.round(Math.min(baseW, baseH) * 0.0155))}px`,
                  letterSpacing: '0.14em',
                  ...(style.margin < 24 && style.polaroidBottom < 28
                    ? {
                        bottom: 0,
                        height: `${Math.max(13, Math.round(Math.min(baseW, baseH) * 0.0155)) * 2.1}px`,
                        backgroundColor: darkArtboard
                          ? 'rgba(10, 10, 12, 0.72)'
                          : 'rgba(250, 248, 244, 0.84)',
                        color: darkArtboard
                          ? 'rgba(244, 244, 245, 0.88)'
                          : 'rgba(24, 24, 27, 0.82)',
                      }
                    : {
                        top: `${
                          style.polaroidBottom >= 28
                            ? baseH - style.margin - style.polaroidBottom * 0.48
                            : baseH - Math.max(18, style.margin * 0.52)
                        }px`,
                        transform: 'translateY(-50%)',
                        color: darkArtboard
                          ? 'rgba(244, 244, 245, 0.72)'
                          : 'rgba(24, 24, 27, 0.68)',
                      }),
                }}
              >
                <span className="truncate">{exifStripLabel}</span>
              </div>
            )}

            {/* Interactive Stickers Layer */}
            {stickers.map((st) => {
              const isSelected = selectedStickerId === st.id;
              const def = st.customSrc ? undefined : getStickerDef(st.stickerId);
              const imgSrc = st.customSrc || (def ? buildStickerDataUrl(def, st.color) : null);
              if (!imgSrc) return null;

              const drawW = st.width;
              const drawH = st.width * st.aspect;

              return (
                <div
                  key={st.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`Sticker: ${st.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSlot(null);
                    onSelectText(null);
                    onSelectSticker(st.id);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onSelectSticker(st.id);
                    onRequestStickerTab();
                  }}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    onSelectSlot(null);
                    onSelectText(null);
                    onSelectSticker(st.id);
                    stickerDragRef.current = {
                      stickerId: st.id,
                      mode: 'move',
                      startX: e.clientX,
                      startY: e.clientY,
                      initialX: st.x,
                      initialY: st.y,
                      initialWidth: st.width,
                      lastX: st.x,
                      lastY: st.y,
                      lastWidth: st.width,
                      moved: false,
                    };
                  }}
                  style={{
                    left: `${st.x * 100}%`,
                    top: `${st.y * 100}%`,
                    width: `${drawW}px`,
                    height: `${drawH}px`,
                    opacity: st.opacity,
                    transform: `translate(-50%, -50%) rotate(${st.rotation}deg)`,
                    outline: isSelected
                      ? `${Math.max(2, 2 / viewScale)}px solid #3b82f6`
                      : 'none',
                    outlineOffset: '6px',
                  }}
                  className="absolute z-20 cursor-move"
                >
                  <img
                    src={imgSrc}
                    alt={st.name}
                    draggable={false}
                    className="w-full h-full object-contain pointer-events-none block"
                    style={{
                      transform: st.flipX ? 'scaleX(-1)' : undefined,
                    }}
                  />
                  {/* Corner Resize Handle */}
                  {isSelected && (
                    <div
                      title="Drag to resize"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        stickerDragRef.current = {
                          stickerId: st.id,
                          mode: 'resize',
                          startX: e.clientX,
                          startY: e.clientY,
                          initialX: st.x,
                          initialY: st.y,
                          initialWidth: st.width,
                          lastX: st.x,
                          lastY: st.y,
                          lastWidth: st.width,
                          moved: false,
                        };
                      }}
                      className="absolute bg-white border-2 border-blue-500 rounded-full cursor-nwse-resize shadow-md"
                      style={{
                        width: `${Math.max(16, 14 / viewScale)}px`,
                        height: `${Math.max(16, 14 / viewScale)}px`,
                        right: `${-Math.max(12, 11 / viewScale)}px`,
                        bottom: `${-Math.max(12, 11 / viewScale)}px`,
                      }}
                    />
                  )}
                </div>
              );
            })}

            {/* Draggable Text Overlays */}
            {textOverlays.map((overlay) => {
              const isSelected = selectedTextId === overlay.id;
              const textContent = overlay.uppercase
                ? overlay.text.toUpperCase()
                : overlay.text;
              const alignTranslate =
                overlay.align === 'left'
                  ? '0%'
                  : overlay.align === 'right'
                    ? '-100%'
                    : '-50%';

              return (
                <div
                  key={overlay.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSlot(null);
                    onSelectSticker(null);
                    onSelectText(overlay.id);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onSelectText(overlay.id);
                    onRequestTextTab();
                  }}
                  onPointerDown={(e) => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    onSelectSlot(null);
                    onSelectSticker(null);
                    onSelectText(overlay.id);
                    textDragRef.current = {
                      textId: overlay.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      initialX: overlay.x,
                      initialY: overlay.y,
                      lastX: overlay.x,
                      lastY: overlay.y,
                      moved: false,
                    };
                  }}
                  style={{
                    left: `${overlay.x * 100}%`,
                    top: `${overlay.y * 100}%`,
                    transform: `translate(${alignTranslate}, -50%)`,
                    fontFamily: getFontCss(overlay.fontFamily),
                    fontSize: `${overlay.fontSize}px`,
                    fontWeight: overlay.fontWeight,
                    fontStyle: overlay.italic ? 'italic' : 'normal',
                    color: overlay.color,
                    letterSpacing: `${(overlay.letterSpacing / 100) * overlay.fontSize}px`,
                    lineHeight: 1.2,
                    textAlign: overlay.align,
                    whiteSpace: 'pre-wrap',
                    backgroundColor:
                      overlay.backdrop === 'dark'
                        ? 'rgba(12, 12, 14, 0.78)'
                        : overlay.backdrop === 'light'
                          ? 'rgba(255, 255, 255, 0.88)'
                          : 'transparent',
                    padding:
                      overlay.backdrop !== 'none'
                        ? `${overlay.fontSize * 0.28}px ${overlay.fontSize * 0.45}px`
                        : '0px',
                    borderRadius: overlay.backdrop !== 'none' ? '8px' : '0px',
                    outline: isSelected
                      ? `${Math.max(2, 2 / viewScale)}px solid #3b82f6`
                      : 'none',
                    outlineOffset: '6px',
                  }}
                  className="absolute z-30 cursor-move"
                >
                  {textContent || 'Double-click to edit'}
                </div>
              );
            })}

            {/* Seamless Carousel Vertical Cut Guides (preview only) */}
            {style.carouselSlides >= 2 && (
              <div aria-hidden="true" className="absolute inset-0 z-30 pointer-events-none">
                {Array.from({ length: style.carouselSlides - 1 }).map((_, idx) => {
                  const pct = ((idx + 1) / style.carouselSlides) * 100;
                  return (
                    <div
                      key={idx}
                      className="absolute top-0 bottom-0"
                      style={{
                        left: `${pct}%`,
                        borderLeft: `${Math.max(2, 2 / viewScale)}px dashed rgba(59, 130, 246, 0.85)`,
                      }}
                    />
                  );
                })}
                {Array.from({ length: style.carouselSlides }).map((_, idx) => {
                  const leftPct = (idx / style.carouselSlides) * 100;
                  const widthPct = 100 / style.carouselSlides;
                  return (
                    <div
                      key={idx}
                      className="absolute flex justify-center"
                      style={{
                        left: `${leftPct}%`,
                        width: `${widthPct}%`,
                        top: `${Math.max(10, 12 / viewScale)}px`,
                      }}
                    >
                      <span
                        className="font-mono font-semibold text-white bg-blue-600/90 px-2 py-0.5 rounded shadow"
                        style={{ fontSize: `${Math.max(14, 12 / viewScale)}px` }}
                      >
                        Slide {idx + 1}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Print Safe-Margin & Corner Crop Marks Overlay */}
            {style.printGuides && (() => {
              const bleed = Math.round(Math.min(baseW, baseH) * 0.032);
              const markLen = Math.round(Math.min(baseW, baseH) * 0.024);
              const stroke = darkArtboard ? 'rgba(244,244,245,0.6)' : 'rgba(24,24,27,0.5)';
              return (
                <svg
                  aria-hidden="true"
                  viewBox={`0 0 ${baseW} ${baseH}`}
                  className="absolute inset-0 w-full h-full z-30 pointer-events-none"
                >
                  <rect
                    x={bleed}
                    y={bleed}
                    width={baseW - bleed * 2}
                    height={baseH - bleed * 2}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={Math.max(1.5, 1.5 / viewScale)}
                    strokeDasharray={`${Math.max(6, 8 / viewScale)} ${Math.max(6, 8 / viewScale)}`}
                    opacity={0.55}
                  />
                  {/* Corner crop ticks */}
                  {[
                    `M ${bleed - markLen} ${bleed} L ${bleed - 4} ${bleed} M ${bleed} ${bleed - markLen} L ${bleed} ${bleed - 4}`,
                    `M ${baseW - bleed + 4} ${bleed} L ${baseW - bleed + markLen} ${bleed} M ${baseW - bleed} ${bleed - markLen} L ${baseW - bleed} ${bleed - 4}`,
                    `M ${bleed - markLen} ${baseH - bleed} L ${bleed - 4} ${baseH - bleed} M ${bleed} ${baseH - bleed + 4} L ${bleed} ${baseH - bleed + markLen}`,
                    `M ${baseW - bleed + 4} ${baseH - bleed} L ${baseW - bleed + markLen} ${baseH - bleed} M ${baseW - bleed} ${baseH - bleed + 4} L ${baseW - bleed} ${baseH - bleed + markLen}`,
                  ].map((d, i) => (
                    <path
                      key={i}
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={Math.max(1.8, 1.8 / viewScale)}
                    />
                  ))}
                </svg>
              );
            })()}
          </div>

          {/* Crisp screen-space Floating Quick Toolbar above the selected cell */}
          {selectedSlotId && selectedRect && selectedCell && !swapSourceSlotId && (
            <div
              className="absolute z-40 flex items-center gap-0.5 px-1.5 py-1 bg-[#18181c]/95 backdrop-blur-md border border-[#32323a] rounded-lg shadow-xl"
              style={{
                left: `${Math.max(
                  4,
                  Math.min(
                    displayW - 260,
                    (selectedRect.left + selectedRect.width / 2) * viewScale - 125
                  )
                )}px`,
                top: `${Math.max(8, selectedRect.top * viewScale - 44)}px`,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                title="Replace with your photo"
                onClick={() => onTriggerUploadPicker(selectedSlotId)}
                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-[#F4F4F5] hover:bg-[#2a2a32] rounded transition-colors cursor-pointer whitespace-nowrap"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>Replace</span>
              </button>
              <button
                type="button"
                title="Swap with another slot"
                onClick={() => onStartSwap(selectedSlotId)}
                className="p-1.5 text-[#C4C4CC] hover:text-[#F4F4F5] hover:bg-[#2a2a32] rounded transition-colors cursor-pointer"
                aria-label="Swap with another slot"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Rotate 90°"
                aria-label="Rotate 90 degrees"
                onClick={() =>
                  onUpdateCellTransform(
                    selectedSlotId,
                    {
                      rotation: ((selectedCell.transform.rotation + 90) % 360) as
                        | 0
                        | 90
                        | 180
                        | 270,
                    },
                    true
                  )
                }
                className="p-1.5 text-[#C4C4CC] hover:text-[#F4F4F5] hover:bg-[#2a2a32] rounded transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Flip horizontally"
                aria-label="Flip horizontally"
                onClick={() =>
                  onUpdateCellTransform(
                    selectedSlotId,
                    { flipX: !selectedCell.transform.flipX },
                    true
                  )
                }
                className="p-1.5 text-[#C4C4CC] hover:text-[#F4F4F5] hover:bg-[#2a2a32] rounded transition-colors cursor-pointer"
              >
                <FlipHorizontal2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title={
                  selectedCell.transform.fit === 'cover'
                    ? 'Switch to Contain (show full photo)'
                    : 'Switch to Cover (fill slot)'
                }
                aria-label="Toggle fit mode"
                onClick={() =>
                  onUpdateCellTransform(
                    selectedSlotId,
                    {
                      fit: selectedCell.transform.fit === 'cover' ? 'contain' : 'cover',
                      panX: 0,
                      panY: 0,
                      zoom: 1,
                    },
                    true
                  )
                }
                className="p-1.5 text-[#C4C4CC] hover:text-[#F4F4F5] hover:bg-[#2a2a32] rounded transition-colors cursor-pointer"
              >
                {selectedCell.transform.fit === 'cover' ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </button>
              {selectedCell.photoId && (
                <button
                  type="button"
                  title="Remove photo from slot"
                  aria-label="Clear slot"
                  onClick={() => onClearSlot(selectedSlotId)}
                  className="p-1.5 text-[#9A9AA3] hover:text-red-400 hover:bg-[#2a2a32] rounded transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
