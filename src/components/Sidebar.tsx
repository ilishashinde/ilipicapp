import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Camera,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  LayoutGrid,
  Loader2,
  Palette,
  Plus,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState } from 'react';
import {
  ASPECT_RATIOS,
  COLOR_WASH_PRESETS,
  DEFAULT_ADJUSTMENTS,
  DEFAULT_EFFECTS,
  EDGE_STYLES,
  FILTER_PRESETS,
  GRADIENT_PRESETS,
  LIGHT_LEAK_PRESETS,
  SOLID_SWATCHES,
  TEXT_FONTS,
} from '../data/presets';
import {
  buildStickerDataUrl,
  getStickerDef,
  STICKER_LIBRARY,
} from '../data/stickers';
import { COLLAGE_TEMPLATES } from '../data/templates';
import {
  AspectRatioId,
  CollageCellState,
  CollageEffects,
  CollagePhoto,
  CollageStyle,
  EdgeStyleId,
  FilterPresetId,
  SidebarTab,
  StickerCategory,
  StickerDefinition,
  StickerOverlay,
  TextOverlay,
} from '../types/collage';
import { HarmonyPalette } from '../utils/colorPalette';
import { formatExifSummary } from '../utils/exifReader';

interface SidebarProps {
  activeTab: SidebarTab;
  templateId: string;
  hasCustomSlots: boolean;
  harmonyPalette: HarmonyPalette | null;
  isAnalyzingColors: boolean;
  photos: CollagePhoto[];
  cells: Record<string, CollageCellState>;
  style: CollageStyle;
  stickers: StickerOverlay[];
  textOverlays: TextOverlay[];
  selectedSlotId: string | null;
  selectedStickerId: string | null;
  selectedTextId: string | null;
  onSelectTemplate: (templateId: string) => void;
  onApplyZeroCropGrid: () => void;
  onExtractHarmony: () => void;
  onApplyHarmonyColor: (color: string) => void;
  onApplyHarmonyGradient: () => void;
  onSortByColor: (mode: 'light-dark' | 'dark-light' | 'warm-cool') => void;
  onUploadFiles: (files: FileList) => void;
  onUploadCustomSticker: (file: File) => void;
  onClearSamplePhotos: () => void;
  onClearAllSlots: () => void;
  onAssignPhotoToSlot: (photoId: string) => void;
  onDeletePhoto: (photoId: string) => void;
  onUpdateStyle: (patch: Partial<CollageStyle>, commitHistory?: boolean) => void;
  onUpdateEffects: (patch: Partial<CollageEffects>, commitHistory?: boolean) => void;
  onUpdateCellTransform: (
    slotId: string,
    patch: Partial<CollageCellState['transform']>,
    commitHistory?: boolean
  ) => void;
  onUpdateCellAdjustments: (
    slotId: string,
    patch: Partial<CollageCellState['adjustments']>,
    commitHistory?: boolean
  ) => void;
  onApplyAdjustmentsToAll: (adj: CollageCellState['adjustments']) => void;
  onAddSticker: (def: StickerDefinition) => void;
  onSelectSticker: (id: string | null) => void;
  onUpdateSticker: (
    id: string,
    patch: Partial<StickerOverlay>,
    commitHistory?: boolean
  ) => void;
  onReorderSticker: (id: string, direction: 'up' | 'down') => void;
  onDuplicateSticker: (id: string) => void;
  onDeleteSticker: (id: string) => void;
  onSelectText: (id: string | null) => void;
  onAddText: (preset: 'title' | 'caption' | 'date') => void;
  onUpdateText: (id: string, patch: Partial<TextOverlay>, commitHistory?: boolean) => void;
  onDuplicateText: (id: string) => void;
  onDeleteText: (id: string) => void;
}

const TEMPLATE_FILTERS: { id: 'all' | '1' | '2' | '3' | '4' | '5' | '6+'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
  { id: '4', label: '4' },
  { id: '5', label: '5' },
  { id: '6+', label: '6+' },
];

const STICKER_CATS: { id: 'all' | StickerCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tape', label: 'Tape' },
  { id: 'stamps', label: 'Stamps' },
  { id: 'shapes', label: 'Shapes' },
  { id: 'nature', label: 'Nature' },
  { id: 'travel', label: 'Travel' },
  { id: 'fun', label: 'Fun' },
];

const FONT_CATS: { id: 'all' | 'sans' | 'serif' | 'script' | 'bold' | 'mono'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'sans', label: 'Sans' },
  { id: 'serif', label: 'Serif' },
  { id: 'script', label: 'Script' },
  { id: 'bold', label: 'Bold' },
  { id: 'mono', label: 'Mono' },
];

const STICKER_COLORS = [
  '#FFFFFF',
  '#18181B',
  '#EAE1CC',
  '#F6E08B',
  '#E15A64',
  '#F5B041',
  '#CAD4C6',
  '#60A5FA',
];

export function Sidebar({
  activeTab,
  templateId,
  hasCustomSlots,
  harmonyPalette,
  isAnalyzingColors,
  photos,
  cells,
  style,
  stickers,
  textOverlays,
  selectedSlotId,
  selectedStickerId,
  selectedTextId,
  onSelectTemplate,
  onApplyZeroCropGrid,
  onExtractHarmony,
  onApplyHarmonyColor,
  onApplyHarmonyGradient,
  onSortByColor,
  onUploadFiles,
  onUploadCustomSticker,
  onClearSamplePhotos,
  onClearAllSlots,
  onAssignPhotoToSlot,
  onDeletePhoto,
  onUpdateStyle,
  onUpdateEffects,
  onUpdateCellTransform,
  onUpdateCellAdjustments,
  onApplyAdjustmentsToAll,
  onAddSticker,
  onSelectSticker,
  onUpdateSticker,
  onReorderSticker,
  onDuplicateSticker,
  onDeleteSticker,
  onSelectText,
  onAddText,
  onUpdateText,
  onDuplicateText,
  onDeleteText,
}: SidebarProps) {
  const [templateFilter, setTemplateFilter] = useState<'all' | '1' | '2' | '3' | '4' | '5' | '6+'>('all');
  const [stickerCat, setStickerCat] = useState<'all' | StickerCategory>('all');
  const [fontCat, setFontCat] = useState<'all' | 'sans' | 'serif' | 'script' | 'bold' | 'mono'>('all');
  const [effectsSubTab, setEffectsSubTab] = useState<'fx' | 'frame'>('fx');
  const [isUploadDrag, setIsUploadDrag] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stickerInputRef = useRef<HTMLInputElement>(null);

  const visibleTemplates =
    templateFilter === 'all'
      ? COLLAGE_TEMPLATES
      : COLLAGE_TEMPLATES.filter((t) => t.category === templateFilter);

  const visibleStickers =
    stickerCat === 'all'
      ? STICKER_LIBRARY
      : STICKER_LIBRARY.filter((s) => s.category === stickerCat);

  const visibleFonts =
    fontCat === 'all'
      ? TEXT_FONTS
      : TEXT_FONTS.filter((f) => f.category === fontCat);

  const hasSamplePhotos = photos.some((p) => p.isSample);
  const selectedCell = selectedSlotId ? cells[selectedSlotId] : null;
  const selectedPhoto = selectedCell?.photoId
    ? photos.find((p) => p.id === selectedCell.photoId)
    : null;
  const selectedSticker = selectedStickerId
    ? stickers.find((s) => s.id === selectedStickerId)
    : null;
  const selectedStickerDef =
    selectedSticker && !selectedSticker.customSrc
      ? getStickerDef(selectedSticker.stickerId)
      : undefined;
  const selectedText = selectedTextId
    ? textOverlays.find((t) => t.id === selectedTextId)
    : null;
  const effects = style.effects;

  return (
    <aside className="w-full lg:w-[324px] xl:w-[340px] shrink-0 bg-[#141416] border-t lg:border-t-0 lg:border-r border-[#26262a] flex flex-col h-[360px] lg:h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
        {/* ================= TEMPLATES ================= */}
        {activeTab === 'templates' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#F4F4F5]">
                Templates
              </h2>
              <p className="text-xs text-[#9A9AA3]">
                Pick a grid layout for your collage.
              </p>
            </div>

            {/* Zero-Crop Smart Grid */}
            <button
              type="button"
              onClick={onApplyZeroCropGrid}
              className={`w-full flex items-center justify-between gap-2.5 p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                hasCustomSlots
                  ? 'bg-[#1D1D24] border-[#F4F4F5]'
                  : 'bg-[#18181c] border-[#2c2c36] hover:border-[#525260]'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F4F4F5]">
                  <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                  <span>Zero-Crop Smart Grid</span>
                </div>
                <p className="text-[11px] text-[#9A9AA3] mt-0.5 leading-snug">
                  Fits each frame to your photo&apos;s true aspect ratio.
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#E4E4E7] shrink-0">
                {hasCustomSlots ? 'Active' : 'Auto'}
              </span>
            </button>

            <div className="flex items-center gap-0.5 p-1 bg-[#0F0F11] border border-[#242429] rounded-md">
              {TEMPLATE_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTemplateFilter(f.id)}
                  className={`flex-1 py-1 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                    templateFilter === f.id
                      ? 'bg-[#26262c] text-[#F4F4F5]'
                      : 'text-[#8C8C96] hover:text-[#E4E4E7]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {visibleTemplates.map((tpl) => {
                const isActive = !hasCustomSlots && tpl.id === templateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onSelectTemplate(tpl.id)}
                    className={`group flex flex-col gap-2 p-2.5 rounded-lg border transition-colors text-left cursor-pointer ${
                      isActive
                        ? 'bg-[#1D1D22] border-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] hover:border-[#42424c]'
                    }`}
                  >
                    <div className="w-full aspect-square bg-[#0F0F11] rounded-sm p-1.5">
                      <svg
                        viewBox="0 0 100 100"
                        className="w-full h-full"
                        aria-hidden="true"
                      >
                        {tpl.slots.map((s) => {
                          const gap = 3.5;
                          const isL = s.x <= 0.002;
                          const isR = s.x + s.w >= 0.998;
                          const isT = s.y <= 0.002;
                          const isB = s.y + s.h >= 0.998;
                          const x = s.x * 100 + (isL ? 0 : gap / 2);
                          const y = s.y * 100 + (isT ? 0 : gap / 2);
                          const w = Math.max(
                            4,
                            s.w * 100 - (isL ? 0 : gap / 2) - (isR ? 0 : gap / 2)
                          );
                          const h = Math.max(
                            4,
                            s.h * 100 - (isT ? 0 : gap / 2) - (isB ? 0 : gap / 2)
                          );
                          return (
                            <rect
                              key={s.id}
                              x={x}
                              y={y}
                              width={w}
                              height={h}
                              rx={2.5}
                              className={
                                isActive
                                  ? 'fill-[#F4F4F5]'
                                  : 'fill-[#3F3F48] group-hover:fill-[#636370] transition-colors'
                              }
                            />
                          );
                        })}
                      </svg>
                    </div>
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <span className="text-xs font-medium text-[#E4E4E7] truncate">
                        {tpl.name}
                      </span>
                      <span className="text-[11px] text-[#7E7E88] font-mono tabular-nums shrink-0">
                        {tpl.photoCount}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= PHOTOS ================= */}
        {activeTab === 'photos' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#F4F4F5]">
                Your Photos
              </h2>
              <p className="text-xs text-[#9A9AA3]">
                Upload from your device, paste with Ctrl+V, or drag onto any frame.
              </p>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsUploadDrag(true);
              }}
              onDragLeave={() => setIsUploadDrag(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsUploadDrag(false);
                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                  onUploadFiles(e.dataTransfer.files);
                }
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`border border-dashed rounded-lg p-5 text-center transition-colors cursor-pointer ${
                isUploadDrag
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-[#40404c] bg-[#18181c] hover:border-[#F4F4F5]/70'
              }`}
            >
              <Upload className="w-5 h-5 mx-auto text-[#F4F4F5] mb-2" />
              <div className="text-xs font-semibold text-[#F4F4F5]">
                Add Your Photos
              </div>
              <div className="text-[11px] text-[#8C8C96] mt-0.5">
                Choose multiple JPG, PNG, or WebP files
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    onUploadFiles(e.target.files);
                    e.target.value = '';
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              {hasSamplePhotos && (
                <button
                  type="button"
                  onClick={onClearSamplePhotos}
                  className="flex-1 py-1.5 text-xs font-medium text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] hover:bg-[#222228] border border-[#282830] rounded-md transition-colors cursor-pointer whitespace-nowrap"
                >
                  Clear Samples
                </button>
              )}
              <button
                type="button"
                onClick={onClearAllSlots}
                className="flex-1 py-1.5 text-xs font-medium text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] hover:bg-[#222228] border border-[#282830] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                Clear Canvas
              </button>
            </div>

            {/* Auto-Harmony Palette & Color Sorting */}
            {photos.length > 0 && (
              <div className="space-y-3 py-3 border-y border-[#222227]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#E4E4E7]">
                    Auto-Harmony &amp; Sort
                  </span>
                  <button
                    type="button"
                    onClick={onExtractHarmony}
                    disabled={isAnalyzingColors}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#0F0F11] bg-[#E4E4E7] hover:bg-white rounded transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    {isAnalyzingColors ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Palette className="w-3 h-3" />
                    )}
                    <span>Match Palette</span>
                  </button>
                </div>

                {harmonyPalette && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      {harmonyPalette.swatches.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          title={`Use ${hex} as background`}
                          aria-label={`Apply swatch ${hex}`}
                          onClick={() => onApplyHarmonyColor(hex)}
                          className="flex-1 h-6 rounded border border-white/15 hover:scale-105 transition-transform cursor-pointer"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={onApplyHarmonyGradient}
                        title="Apply harmonious gradient background"
                        className="h-6 px-2 text-[10px] font-medium text-[#E4E4E7] bg-[#22222a] hover:bg-[#2c2c36] border border-[#32323e] rounded cursor-pointer whitespace-nowrap"
                      >
                        Blend
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSortByColor('light-dark')}
                    disabled={isAnalyzingColors}
                    className="py-1.5 text-[11px] font-medium text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] hover:bg-[#222228] border border-[#282830] rounded transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Light → Dark
                  </button>
                  <button
                    type="button"
                    onClick={() => onSortByColor('dark-light')}
                    disabled={isAnalyzingColors}
                    className="py-1.5 text-[11px] font-medium text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] hover:bg-[#222228] border border-[#282830] rounded transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Dark → Light
                  </button>
                  <button
                    type="button"
                    onClick={() => onSortByColor('warm-cool')}
                    disabled={isAnalyzingColors}
                    className="py-1.5 text-[11px] font-medium text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] hover:bg-[#222228] border border-[#282830] rounded transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    Warm → Cool
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-[#8C8C96]">
              <span>Photo Library</span>
              <span className="font-mono tabular-nums">
                {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
              </span>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                {photos.map((photo) => {
                  const exifLine = formatExifSummary(photo.exif);
                  return (
                  <div
                    key={photo.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/x-folio-photo', photo.id);
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    className="group relative aspect-square rounded-md overflow-hidden bg-[#1D1D22] border border-[#28282f] hover:border-[#F4F4F5]/70 transition-colors cursor-pointer"
                    onClick={() => onAssignPhotoToSlot(photo.id)}
                    title={`Click to place "${photo.name}" or drag onto a slot`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between gap-1">
                      <div className="min-w-0">
                        <div className="text-[11px] font-medium text-white truncate">
                          {photo.name}
                        </div>
                        <div className="text-[10px] text-neutral-300 font-mono tabular-nums truncate">
                          {exifLine || `${photo.width}×${photo.height}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${photo.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeletePhoto(photo.id);
                        }}
                        className="p-1 text-neutral-200 hover:text-red-400 bg-black/50 rounded transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 space-y-2 border border-dashed border-[#2a2a32] rounded-lg">
                <ImagePlus className="w-6 h-6 mx-auto text-[#71717A]" />
                <p className="text-xs text-[#9A9AA3]">
                  Your library is empty. Upload your own photos above.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ================= STICKERS ================= */}
        {activeTab === 'stickers' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#F4F4F5]">
                Stickers &amp; Stamps
              </h2>
              <p className="text-xs text-[#9A9AA3]">
                Tap to add, drag to move, or pull the corner handle to resize.
              </p>
            </div>

            <button
              type="button"
              onClick={() => stickerInputRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-medium text-[#F4F4F5] bg-[#1D1D23] hover:bg-[#272730] border border-[#34343f] rounded-md transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Custom Sticker (PNG / SVG)</span>
            </button>
            <input
              ref={stickerInputRef}
              type="file"
              accept="image/png,image/webp,image/svg+xml,image/gif,image/jpeg"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  onUploadCustomSticker(file);
                  e.target.value = '';
                }
              }}
            />

            {/* Category filter tabs */}
            <div className="flex items-center gap-0.5 p-1 bg-[#0F0F11] border border-[#242429] rounded-md overflow-x-auto">
              {STICKER_CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setStickerCat(c.id)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    stickerCat === c.id
                      ? 'bg-[#26262c] text-[#F4F4F5]'
                      : 'text-[#8C8C96] hover:text-[#E4E4E7]'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between text-xs text-[#8C8C96]">
              <span>
                {stickerCat === 'all'
                  ? 'All Stickers'
                  : STICKER_CATS.find((c) => c.id === stickerCat)?.label}
              </span>
              <span className="font-mono tabular-nums">{visibleStickers.length}</span>
            </div>

            {/* Sticker Grid */}
            <div className="grid grid-cols-3 gap-2">
              {visibleStickers.map((def) => (
                <button
                  key={def.id}
                  type="button"
                  title={def.name}
                  onClick={() => onAddSticker(def)}
                  className="aspect-square rounded-md bg-[#1B1B20] hover:bg-[#25252d] border border-[#282830] hover:border-[#525260] p-2.5 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <img
                    src={buildStickerDataUrl(def, def.defaultColor)}
                    alt={def.name}
                    draggable={false}
                    className="max-w-full max-h-full object-contain pointer-events-none"
                  />
                </button>
              ))}
            </div>

            {/* Active Sticker Layers */}
            {stickers.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-[#222227]">
                <span className="block text-xs text-[#8C8C96]">
                  Placed Stickers ({stickers.length})
                </span>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {stickers.map((st) => {
                    const active = st.id === selectedStickerId;
                    return (
                      <div
                        key={st.id}
                        onClick={() => onSelectSticker(st.id)}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#22222a] border-[#F4F4F5]/70'
                            : 'bg-[#18181c] border-[#26262b] hover:border-[#3f3f4a]'
                        }`}
                      >
                        <span className="text-xs text-[#E4E4E7] truncate">{st.name}</span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Duplicate sticker"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDuplicateSticker(st.id);
                            }}
                            className="p-1 text-[#8C8C96] hover:text-[#F4F4F5] rounded cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete sticker"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteSticker(st.id);
                            }}
                            className="p-1 text-[#8C8C96] hover:text-red-400 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected Sticker Inspector */}
            {selectedSticker && (
              <div className="space-y-4 pt-3 border-t border-[#222227]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#F4F4F5] truncate">
                    {selectedSticker.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Send backward"
                      aria-label="Send backward"
                      onClick={() => onReorderSticker(selectedSticker.id, 'down')}
                      className="p-1 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#22222a] rounded cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Bring forward"
                      aria-label="Bring forward"
                      onClick={() => onReorderSticker(selectedSticker.id, 'up')}
                      className="p-1 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#22222a] rounded cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Flip horizontally"
                      aria-label="Flip sticker horizontally"
                      onClick={() =>
                        onUpdateSticker(
                          selectedSticker.id,
                          { flipX: !selectedSticker.flipX },
                          true
                        )
                      }
                      className="p-1 text-[#9A9AA3] hover:text-[#F4F4F5] hover:bg-[#22222a] rounded cursor-pointer"
                    >
                      <FlipHorizontal2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {selectedStickerDef?.tintable && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#A1A1AA]">Color</span>
                    <div className="flex items-center gap-1.5">
                      {STICKER_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Sticker color ${c}`}
                          onClick={() =>
                            onUpdateSticker(selectedSticker.id, { color: c }, true)
                          }
                          className={`w-4 h-4 rounded-full border cursor-pointer ${
                            selectedSticker.color.toLowerCase() === c.toLowerCase()
                              ? 'border-blue-500 ring-2 ring-blue-500/40'
                              : 'border-white/20'
                          }`}
                          style={{ backgroundColor: c }}
                        />
                      ))}
                      <input
                        type="color"
                        value={selectedSticker.color}
                        onChange={(e) =>
                          onUpdateSticker(
                            selectedSticker.id,
                            { color: e.target.value },
                            true
                          )
                        }
                        aria-label="Custom sticker color"
                        className="w-5 h-5 rounded border border-[#32323a] bg-transparent cursor-pointer"
                      />
                    </div>
                  </div>
                )}

                <SliderRow
                  label="Size"
                  value={Math.round(selectedSticker.width)}
                  min={40}
                  max={560}
                  unit="px"
                  onChange={(v) =>
                    onUpdateSticker(selectedSticker.id, { width: v }, false)
                  }
                  onCommit={() => onUpdateSticker(selectedSticker.id, {}, true)}
                />

                <SliderRow
                  label="Rotation"
                  value={Math.round(selectedSticker.rotation)}
                  min={-180}
                  max={180}
                  unit="°"
                  onChange={(v) =>
                    onUpdateSticker(selectedSticker.id, { rotation: v }, false)
                  }
                  onCommit={() => onUpdateSticker(selectedSticker.id, {}, true)}
                />

                <SliderRow
                  label="Opacity"
                  value={Math.round(selectedSticker.opacity * 100)}
                  min={15}
                  max={100}
                  unit="%"
                  onChange={(v) =>
                    onUpdateSticker(selectedSticker.id, { opacity: v / 100 }, false)
                  }
                  onCommit={() => onUpdateSticker(selectedSticker.id, {}, true)}
                />
              </div>
            )}
          </div>
        )}

        {/* ================= EFFECTS & FRAME ================= */}
        {activeTab === 'effects' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#0F0F11] border border-[#242429] rounded-md">
              <button
                type="button"
                onClick={() => setEffectsSubTab('fx')}
                className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  effectsSubTab === 'fx'
                    ? 'bg-[#26262c] text-[#F4F4F5]'
                    : 'text-[#8C8C96] hover:text-[#F4F4F5]'
                }`}
              >
                FX &amp; Filters
              </button>
              <button
                type="button"
                onClick={() => setEffectsSubTab('frame')}
                className={`py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                  effectsSubTab === 'frame'
                    ? 'bg-[#26262c] text-[#F4F4F5]'
                    : 'text-[#8C8C96] hover:text-[#F4F4F5]'
                }`}
              >
                Frame &amp; BG
              </button>
            </div>

            {effectsSubTab === 'fx' ? (
              <div className="space-y-6">
                {/* Collage-Wide Atmospheric Effects */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-semibold text-[#F4F4F5]">
                      Collage Effects
                    </h2>
                    <button
                      type="button"
                      onClick={() => onUpdateEffects({ ...DEFAULT_EFFECTS }, true)}
                      className="flex items-center gap-1 text-[11px] text-[#9A9AA3] hover:text-[#F4F4F5] cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>

                  {/* Light Leaks */}
                  <div className="space-y-2">
                    <span className="block text-xs text-[#A1A1AA]">Light Leak</span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {LIGHT_LEAK_PRESETS.map((leak) => {
                        const active = effects.lightLeak === leak.id;
                        return (
                          <button
                            key={leak.id}
                            type="button"
                            title={leak.label}
                            onClick={() =>
                              onUpdateEffects({ lightLeak: leak.id }, true)
                            }
                            className={`flex flex-col items-center gap-1 cursor-pointer`}
                          >
                            <div
                              className={`w-full aspect-square rounded border ${
                                active ? 'border-[#F4F4F5] ring-1 ring-[#F4F4F5]' : 'border-[#2f2f38]'
                              }`}
                              style={{ background: leak.swatch }}
                            />
                            <span className="text-[10px] text-[#9A9AA3] truncate w-full text-center">
                              {leak.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {effects.lightLeak !== 'none' && (
                      <SliderRow
                        label="Leak Intensity"
                        value={effects.lightLeakIntensity}
                        min={10}
                        max={100}
                        unit="%"
                        onChange={(v) =>
                          onUpdateEffects({ lightLeakIntensity: v }, false)
                        }
                        onCommit={() => onUpdateEffects({}, true)}
                      />
                    )}
                  </div>

                  {/* Color Wash */}
                  <div className="space-y-2">
                    <span className="block text-xs text-[#A1A1AA]">Color Tint</span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {COLOR_WASH_PRESETS.map((wash) => {
                        const active = effects.colorWash === wash.id;
                        return (
                          <button
                            key={wash.id}
                            type="button"
                            title={wash.label}
                            onClick={() =>
                              onUpdateEffects({ colorWash: wash.id }, true)
                            }
                            className="flex flex-col items-center gap-1 cursor-pointer"
                          >
                            <div
                              className={`w-full aspect-square rounded border ${
                                active ? 'border-[#F4F4F5] ring-1 ring-[#F4F4F5]' : 'border-[#2f2f38]'
                              }`}
                              style={{
                                backgroundColor:
                                  wash.color === 'transparent' ? '#222228' : wash.color,
                              }}
                            />
                            <span className="text-[10px] text-[#9A9AA3] truncate w-full text-center">
                              {wash.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {effects.colorWash !== 'none' && (
                      <SliderRow
                        label="Tint Strength"
                        value={effects.colorWashOpacity}
                        min={5}
                        max={60}
                        unit="%"
                        onChange={(v) =>
                          onUpdateEffects({ colorWashOpacity: v }, false)
                        }
                        onCommit={() => onUpdateEffects({}, true)}
                      />
                    )}
                  </div>

                  <SliderRow
                    label="Vignette"
                    value={effects.vignette}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateEffects({ vignette: v }, false)}
                    onCommit={() => onUpdateEffects({}, true)}
                  />
                  <SliderRow
                    label="Film Grain"
                    value={effects.grainAmount}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateEffects({ grainAmount: v }, false)}
                    onCommit={() => onUpdateEffects({}, true)}
                  />
                  <SliderRow
                    label="Matte Fade"
                    value={effects.fade}
                    min={0}
                    max={50}
                    unit="%"
                    onChange={(v) => onUpdateEffects({ fade: v }, false)}
                    onCommit={() => onUpdateEffects({}, true)}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdateEffects({ bloom: !effects.bloom }, true)}
                      className={`py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        effects.bloom
                          ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                          : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                      }`}
                    >
                      Soft Glow
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateEffects({ dateStamp: !effects.dateStamp }, true)
                      }
                      className={`py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        effects.dateStamp
                          ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                          : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                      }`}
                    >
                      Date Stamp
                    </button>
                  </div>

                  {effects.dateStamp && (
                    <div className="space-y-1">
                      <label
                        htmlFor="date-stamp-input"
                        className="block text-[11px] text-[#9A9AA3]"
                      >
                        Stamp Text
                      </label>
                      <input
                        id="date-stamp-input"
                        type="text"
                        value={effects.dateStampText}
                        onChange={(e) =>
                          onUpdateEffects({ dateStampText: e.target.value }, false)
                        }
                        onBlur={() => onUpdateEffects({}, true)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F0F11] border border-[#2a2a30] rounded text-[#FF9F43] outline-none focus:border-blue-500"
                      />
                    </div>
                  )}

                  {/* EXIF / Contact Sheet Footer Strip */}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateEffects({ exifStrip: !effects.exifStrip }, true)
                    }
                    className={`w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      effects.exifStrip
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Camera EXIF Contact Strip</span>
                  </button>

                  {effects.exifStrip && (
                    <div className="space-y-1">
                      <label
                        htmlFor="exif-strip-input"
                        className="block text-[11px] text-[#9A9AA3]"
                      >
                        Custom Caption (blank uses JPEG EXIF)
                      </label>
                      <input
                        id="exif-strip-input"
                        type="text"
                        placeholder="Auto from photo metadata"
                        value={effects.exifStripCustomText}
                        onChange={(e) =>
                          onUpdateEffects({ exifStripCustomText: e.target.value }, false)
                        }
                        onBlur={() => onUpdateEffects({}, true)}
                        className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#0F0F11] border border-[#2a2a30] rounded text-[#E4E4E7] placeholder:text-[#666670] outline-none focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>

                <div className="border-t border-[#222227]" />

                {/* Selected Photo Filters & Adjustments */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-sm font-semibold text-[#F4F4F5]">
                      Photo Filter
                    </h3>
                    {selectedSlotId && selectedCell && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateCellAdjustments(
                            selectedSlotId,
                            DEFAULT_ADJUSTMENTS,
                            true
                          )
                        }
                        className="flex items-center gap-1 text-[11px] text-[#9A9AA3] hover:text-[#F4F4F5] cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </button>
                    )}
                  </div>

                  {selectedSlotId && selectedCell && selectedPhoto ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-4 gap-1.5">
                        {FILTER_PRESETS.map((preset) => {
                          const active = selectedCell.adjustments.filter === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                onUpdateCellAdjustments(
                                  selectedSlotId,
                                  { filter: preset.id as FilterPresetId },
                                  true
                                )
                              }
                              className="flex flex-col items-center gap-1 cursor-pointer group"
                            >
                              <div
                                className={`w-full aspect-square rounded overflow-hidden border transition-colors ${
                                  active
                                    ? 'border-[#F4F4F5]'
                                    : 'border-[#26262b] group-hover:border-[#525260]'
                                }`}
                              >
                                <img
                                  src={selectedPhoto.src}
                                  alt=""
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                  style={{ filter: preset.baseFilter || 'none' }}
                                />
                              </div>
                              <span
                                className={`text-[10px] truncate w-full text-center ${
                                  active ? 'text-[#F4F4F5] font-medium' : 'text-[#8C8C96]'
                                }`}
                              >
                                {preset.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <SliderRow
                        label="Brightness"
                        value={selectedCell.adjustments.brightness}
                        min={50}
                        max={150}
                        unit="%"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { brightness: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Contrast"
                        value={selectedCell.adjustments.contrast}
                        min={50}
                        max={150}
                        unit="%"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { contrast: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Saturation"
                        value={selectedCell.adjustments.saturation}
                        min={0}
                        max={200}
                        unit="%"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { saturation: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Sepia"
                        value={selectedCell.adjustments.sepia}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { sepia: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Hue Shift"
                        value={selectedCell.adjustments.hueRotate}
                        min={-180}
                        max={180}
                        unit="°"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { hueRotate: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Blur"
                        value={selectedCell.adjustments.blur}
                        min={0}
                        max={16}
                        unit="px"
                        onChange={(v) =>
                          onUpdateCellAdjustments(selectedSlotId, { blur: v }, false)
                        }
                        onCommit={() => onUpdateCellAdjustments(selectedSlotId, {}, true)}
                      />
                      <SliderRow
                        label="Zoom"
                        value={Math.round(selectedCell.transform.zoom * 100)}
                        min={100}
                        max={300}
                        unit="%"
                        onChange={(v) =>
                          onUpdateCellTransform(selectedSlotId, { zoom: v / 100 }, false)
                        }
                        onCommit={() => onUpdateCellTransform(selectedSlotId, {}, true)}
                      />

                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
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
                          className="flex items-center justify-center gap-1 py-1.5 text-xs text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] border border-[#26262b] rounded-md cursor-pointer"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                          90°
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCellTransform(
                              selectedSlotId,
                              { flipX: !selectedCell.transform.flipX },
                              true
                            )
                          }
                          className="flex items-center justify-center gap-1 py-1.5 text-xs text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] border border-[#26262b] rounded-md cursor-pointer"
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" />
                          Flip H
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCellTransform(
                              selectedSlotId,
                              { flipY: !selectedCell.transform.flipY },
                              true
                            )
                          }
                          className="flex items-center justify-center gap-1 py-1.5 text-xs text-[#C4C4CC] hover:text-[#F4F4F5] bg-[#18181c] border border-[#26262b] rounded-md cursor-pointer"
                        >
                          <FlipVertical2 className="w-3.5 h-3.5" />
                          Flip V
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onApplyAdjustmentsToAll(selectedCell.adjustments)}
                        className="w-full py-2 text-xs font-medium text-[#E4E4E7] bg-[#1F1F25] hover:bg-[#2a2a32] border border-[#30303a] rounded-md transition-colors cursor-pointer"
                      >
                        Apply Filter to All Photos
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#7E7E88]">
                      Select any photo on the canvas to apply filters, blur, hue shift, and exposure.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              /* FRAME & BACKGROUND */
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-semibold text-[#F4F4F5]">
                      Canvas Size
                    </h2>
                    {ASPECT_RATIOS.find((r) => r.id === style.aspectRatio)?.physicalNote && (
                      <span className="text-[11px] font-mono text-[#9A9AA3]">
                        {ASPECT_RATIOS.find((r) => r.id === style.aspectRatio)?.physicalNote}
                      </span>
                    )}
                  </div>

                  {/* Screen Ratios */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] text-[#8C8C96]">Screen</span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {ASPECT_RATIOS.filter((r) => (r.group || 'screen') === 'screen').map((r) => {
                        const active = style.aspectRatio === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              onUpdateStyle({ aspectRatio: r.id as AspectRatioId }, true)
                            }
                            className={`py-1.5 text-xs font-medium font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                                : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                            }`}
                          >
                            {r.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Carousel & Print Ratios */}
                  <div className="space-y-1.5">
                    <span className="block text-[11px] text-[#8C8C96]">
                      Carousel &amp; Print
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {ASPECT_RATIOS.filter((r) => r.group === 'carousel' || r.group === 'print').map((r) => {
                        const active = style.aspectRatio === r.id;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              onUpdateStyle({ aspectRatio: r.id as AspectRatioId }, true)
                            }
                            className={`py-1.5 px-1.5 text-xs font-medium font-mono tabular-nums rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                                : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                            }`}
                          >
                            {r.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#222227]" />

                {/* Carousel Slicer & Print Guides */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#E4E4E7]">
                        Carousel Cut Guides
                      </span>
                      <span className="text-[11px] text-[#8C8C96]">
                        {style.carouselSlides >= 2 ? `${style.carouselSlides} slides` : 'Off'}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 p-1 bg-[#0F0F11] border border-[#242429] rounded-md">
                      {([0, 2, 3, 4, 5] as const).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => onUpdateStyle({ carouselSlides: n }, true)}
                          className={`py-1 text-xs font-medium font-mono tabular-nums rounded transition-colors cursor-pointer ${
                            style.carouselSlides === n
                              ? 'bg-[#26262c] text-[#F4F4F5]'
                              : 'text-[#8C8C96] hover:text-[#F4F4F5]'
                          }`}
                        >
                          {n === 0 ? 'Off' : n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateStyle({ printGuides: !style.printGuides }, true)
                    }
                    className={`w-full py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      style.printGuides
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    Print Safe-Margin &amp; Crop Marks
                  </button>
                </div>

                <div className="border-t border-[#222227]" />

                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-[#E4E4E7]">
                    Spacing &amp; Frame
                  </h3>

                  {/* Photo Cutout Edge Style */}
                  <div className="space-y-1.5">
                    <span className="block text-xs text-[#A1A1AA]">Cutout Edge</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {EDGE_STYLES.map((edge) => {
                        const active = style.edgeStyle === edge.id;
                        return (
                          <button
                            key={edge.id}
                            type="button"
                            onClick={() =>
                              onUpdateStyle({ edgeStyle: edge.id as EdgeStyleId }, true)
                            }
                            className={`py-1.5 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                                : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                            }`}
                          >
                            {edge.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <SliderRow
                    label="Outer Margin"
                    value={style.margin}
                    min={0}
                    max={96}
                    unit="px"
                    onChange={(v) => onUpdateStyle({ margin: v }, false)}
                    onCommit={() => onUpdateStyle({}, true)}
                  />
                  <SliderRow
                    label="Grid Gap"
                    value={style.gap}
                    min={0}
                    max={64}
                    unit="px"
                    onChange={(v) => onUpdateStyle({ gap: v }, false)}
                    onCommit={() => onUpdateStyle({}, true)}
                  />
                  <SliderRow
                    label="Corner Radius"
                    value={style.radius}
                    min={0}
                    max={48}
                    unit="px"
                    onChange={(v) => onUpdateStyle({ radius: v }, false)}
                    onCommit={() => onUpdateStyle({}, true)}
                  />
                  <SliderRow
                    label="Bottom Mat"
                    value={style.polaroidBottom}
                    min={0}
                    max={140}
                    unit="px"
                    onChange={(v) => onUpdateStyle({ polaroidBottom: v }, false)}
                    onCommit={() => onUpdateStyle({}, true)}
                  />
                  <SliderRow
                    label="Photo Border"
                    value={style.borderWidth}
                    min={0}
                    max={12}
                    unit="px"
                    onChange={(v) => onUpdateStyle({ borderWidth: v }, false)}
                    onCommit={() => onUpdateStyle({}, true)}
                  />
                  {style.borderWidth > 0 && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-[#A1A1AA]">Border Color</span>
                      <input
                        type="color"
                        value={style.borderColor}
                        onChange={(e) =>
                          onUpdateStyle({ borderColor: e.target.value }, true)
                        }
                        className="w-7 h-7 rounded border border-[#32323a] bg-transparent cursor-pointer"
                        aria-label="Photo border color"
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => onUpdateStyle({ shadow: !style.shadow }, true)}
                    className={`w-full py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      style.shadow
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3] hover:text-[#F4F4F5]'
                    }`}
                  >
                    Soft Photo Shadow
                  </button>
                </div>

                <div className="border-t border-[#222227]" />

                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-[#E4E4E7]">Background</h3>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#0F0F11] border border-[#242429] rounded-md">
                    {(['solid', 'gradient', 'transparent'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onUpdateStyle({ backgroundMode: mode }, true)}
                        className={`py-1 text-xs font-medium capitalize rounded transition-colors cursor-pointer ${
                          style.backgroundMode === mode
                            ? 'bg-[#26262c] text-[#F4F4F5]'
                            : 'text-[#8C8C96] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {mode === 'transparent' ? 'Clear' : mode}
                      </button>
                    ))}
                  </div>

                  {style.backgroundMode === 'solid' && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-6 gap-2">
                        {SOLID_SWATCHES.map((sw) => {
                          const active =
                            style.backgroundColor.toLowerCase() === sw.color.toLowerCase();
                          return (
                            <button
                              key={sw.color}
                              type="button"
                              title={sw.name}
                              aria-label={sw.name}
                              onClick={() =>
                                onUpdateStyle({ backgroundColor: sw.color }, true)
                              }
                              className={`aspect-square rounded-md border transition-transform cursor-pointer hover:scale-105 ${
                                active
                                  ? 'border-blue-500 ring-2 ring-blue-500/40'
                                  : 'border-white/15'
                              }`}
                              style={{ backgroundColor: sw.color }}
                            />
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[#A1A1AA]">Custom Color</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-[#9A9AA3] uppercase">
                            {style.backgroundColor}
                          </span>
                          <input
                            type="color"
                            value={style.backgroundColor}
                            onChange={(e) =>
                              onUpdateStyle({ backgroundColor: e.target.value }, true)
                            }
                            className="w-7 h-7 rounded border border-[#32323a] bg-transparent cursor-pointer"
                            aria-label="Custom background color"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {style.backgroundMode === 'gradient' && (
                    <div className="grid grid-cols-3 gap-2">
                      {GRADIENT_PRESETS.map((g) => {
                        const active = style.gradient.id === g.id;
                        return (
                          <button
                            key={g.id}
                            type="button"
                            onClick={() => onUpdateStyle({ gradient: g }, true)}
                            className={`h-12 rounded-md border p-1.5 flex items-end transition-transform cursor-pointer hover:scale-[1.03] ${
                              active
                                ? 'border-blue-500 ring-2 ring-blue-500/40'
                                : 'border-white/15'
                            }`}
                            style={{
                              backgroundImage: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})`,
                            }}
                          >
                            <span className="text-[10px] font-medium px-1 py-0.5 rounded bg-black/45 text-white truncate">
                              {g.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {style.backgroundMode === 'transparent' && (
                    <p className="text-xs text-[#8C8C96]">
                      Transparent margins export cleanly as PNG or WebP.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TEXT ================= */}
        {activeTab === 'text' && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold text-[#F4F4F5]">
                Text &amp; Captions
              </h2>
              <p className="text-xs text-[#9A9AA3]">
                Add typography layers and drag them freely across your collage.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onAddText('title')}
                className="flex items-center justify-center gap-1 py-2 text-xs font-medium text-[#F4F4F5] bg-[#1F1F25] hover:bg-[#2a2a32] border border-[#30303a] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Title
              </button>
              <button
                type="button"
                onClick={() => onAddText('caption')}
                className="flex items-center justify-center gap-1 py-2 text-xs font-medium text-[#F4F4F5] bg-[#1F1F25] hover:bg-[#2a2a32] border border-[#30303a] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Caption
              </button>
              <button
                type="button"
                onClick={() => onAddText('date')}
                className="flex items-center justify-center gap-1 py-2 text-xs font-medium text-[#F4F4F5] bg-[#1F1F25] hover:bg-[#2a2a32] border border-[#30303a] rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Date
              </button>
            </div>

            {textOverlays.length > 0 && (
              <div className="space-y-1.5">
                <span className="block text-xs text-[#8C8C96]">Layers</span>
                <div className="space-y-1">
                  {textOverlays.map((layer) => {
                    const active = layer.id === selectedTextId;
                    return (
                      <div
                        key={layer.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-md border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#22222a] border-[#F4F4F5]/70'
                            : 'bg-[#18181c] border-[#26262b] hover:border-[#3f3f4a]'
                        }`}
                        onClick={() => onSelectText(layer.id)}
                      >
                        <span className="text-xs text-[#E4E4E7] truncate">
                          {layer.text || 'Empty text'}
                        </span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            aria-label="Duplicate text layer"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDuplicateText(layer.id);
                            }}
                            className="p-1 text-[#8C8C96] hover:text-[#F4F4F5] rounded cursor-pointer"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            aria-label="Delete text layer"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteText(layer.id);
                            }}
                            className="p-1 text-[#8C8C96] hover:text-red-400 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {selectedText ? (
              <div className="space-y-4 pt-2 border-t border-[#222227]">
                <div className="space-y-1.5">
                  <label
                    htmlFor="text-overlay-input"
                    className="block text-xs text-[#A1A1AA]"
                  >
                    Content
                  </label>
                  <textarea
                    id="text-overlay-input"
                    rows={2}
                    value={selectedText.text}
                    onChange={(e) =>
                      onUpdateText(selectedText.id, { text: e.target.value }, false)
                    }
                    onBlur={() => onUpdateText(selectedText.id, {}, true)}
                    className="w-full px-3 py-2 text-sm bg-[#0F0F11] border border-[#2a2a30] rounded-md text-[#F4F4F5] outline-none focus:border-blue-500 resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="block text-xs text-[#A1A1AA]">Font</span>
                    <span className="text-[11px] font-mono tabular-nums text-[#7E7E88]">
                      {visibleFonts.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 p-1 bg-[#0F0F11] border border-[#242429] rounded-md overflow-x-auto">
                    {FONT_CATS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setFontCat(c.id)}
                        className={`flex-1 px-1.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          fontCat === c.id
                            ? 'bg-[#26262c] text-[#F4F4F5]'
                            : 'text-[#8C8C96] hover:text-[#E4E4E7]'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                    {visibleFonts.map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          onUpdateText(selectedText.id, { fontFamily: f.id }, true)
                        }
                        style={{ fontFamily: f.cssFamily }}
                        className={`py-2 px-2 text-sm rounded-md border transition-colors cursor-pointer truncate ${
                          selectedText.fontFamily === f.id
                            ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                            : 'bg-[#18181c] border-[#26262b] text-[#C4C4CC] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <SliderRow
                  label="Size"
                  value={selectedText.fontSize}
                  min={18}
                  max={140}
                  unit="px"
                  onChange={(v) =>
                    onUpdateText(selectedText.id, { fontSize: v }, false)
                  }
                  onCommit={() => onUpdateText(selectedText.id, {}, true)}
                />

                <SliderRow
                  label="Letter Spacing"
                  value={selectedText.letterSpacing}
                  min={-4}
                  max={36}
                  unit=""
                  onChange={(v) =>
                    onUpdateText(selectedText.id, { letterSpacing: v }, false)
                  }
                  onCommit={() => onUpdateText(selectedText.id, {}, true)}
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateText(
                        selectedText.id,
                        { fontWeight: selectedText.fontWeight === 700 ? 400 : 700 },
                        true
                      )
                    }
                    className={`flex-1 py-1.5 text-xs font-bold rounded-md border cursor-pointer ${
                      selectedText.fontWeight >= 600
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateText(
                        selectedText.id,
                        { italic: !selectedText.italic },
                        true
                      )
                    }
                    className={`flex-1 py-1.5 text-xs italic font-serif rounded-md border cursor-pointer ${
                      selectedText.italic
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    I
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateText(
                        selectedText.id,
                        { uppercase: !selectedText.uppercase },
                        true
                      )
                    }
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                      selectedText.uppercase
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    AA
                  </button>
                  <button
                    type="button"
                    aria-label="Align left"
                    onClick={() =>
                      onUpdateText(selectedText.id, { align: 'left' }, true)
                    }
                    className={`p-1.5 rounded-md border cursor-pointer ${
                      selectedText.align === 'left'
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Align center"
                    onClick={() =>
                      onUpdateText(selectedText.id, { align: 'center' }, true)
                    }
                    className={`p-1.5 rounded-md border cursor-pointer ${
                      selectedText.align === 'center'
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    <AlignCenter className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Align right"
                    onClick={() =>
                      onUpdateText(selectedText.id, { align: 'right' }, true)
                    }
                    className={`p-1.5 rounded-md border cursor-pointer ${
                      selectedText.align === 'right'
                        ? 'bg-[#26262c] border-[#F4F4F5] text-[#F4F4F5]'
                        : 'bg-[#18181c] border-[#26262b] text-[#9A9AA3]'
                    }`}
                  >
                    <AlignRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1A1AA]">Color</span>
                  <div className="flex items-center gap-1.5">
                    {['#18181B', '#FFFFFF', '#F6F3EE', '#B57B63', '#2563EB'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Text color ${c}`}
                        onClick={() => onUpdateText(selectedText.id, { color: c }, true)}
                        className={`w-5 h-5 rounded-full border cursor-pointer ${
                          selectedText.color.toLowerCase() === c.toLowerCase()
                            ? 'border-blue-500 ring-2 ring-blue-500/40'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input
                      type="color"
                      value={selectedText.color}
                      onChange={(e) =>
                        onUpdateText(selectedText.id, { color: e.target.value }, true)
                      }
                      aria-label="Custom text color"
                      className="w-6 h-6 rounded border border-[#32323a] bg-transparent cursor-pointer"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs text-[#A1A1AA]">Label Backdrop</span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-[#0F0F11] border border-[#242429] rounded-md">
                    {(['none', 'dark', 'light'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() =>
                          onUpdateText(selectedText.id, { backdrop: b }, true)
                        }
                        className={`py-1 text-xs font-medium capitalize rounded transition-colors cursor-pointer ${
                          selectedText.backdrop === b
                            ? 'bg-[#26262c] text-[#F4F4F5]'
                            : 'text-[#8C8C96] hover:text-[#F4F4F5]'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              textOverlays.length === 0 && (
                <p className="text-xs text-[#7E7E88] py-4 text-center">
                  No text overlays yet. Add a title, caption, or date stamp above.
                </p>
              )
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
  onCommit: () => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  unit,
  onChange,
  onCommit,
}: SliderRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#A1A1AA]">{label}</span>
        <span className="font-mono tabular-nums text-[#E4E4E7]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={onCommit}
        onKeyUp={onCommit}
        className="studio-slider"
      />
    </div>
  );
}
