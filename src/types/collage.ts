export type AspectRatioId =
  | '1:1'
  | '4:5'
  | '3:4'
  | '4:3'
  | '3:2'
  | '16:9'
  | '9:16'
  | '2:1'
  | '3:1'
  | '4x6'
  | '5x7'
  | '8x10'
  | 'a4';

export interface AspectRatioOption {
  id: AspectRatioId;
  label: string;
  width: number;
  height: number;
  group?: 'screen' | 'carousel' | 'print';
  physicalNote?: string;
}

export interface ExifData {
  camera?: string;
  date?: string;
  aperture?: string;
  shutter?: string;
  iso?: string;
  focalLength?: string;
}

export type EdgeStyleId = 'clean' | 'torn' | 'postage' | 'scalloped' | 'arch';

export type FilterPresetId =
  | 'original'
  | 'warm-film'
  | 'cool-fade'
  | 'bw-classic'
  | 'noir'
  | 'vivid'
  | 'muted'
  | 'sepia'
  | 'kodachrome'
  | 'polaroid'
  | 'golden-hour'
  | 'twilight';

export interface PhotoAdjustments {
  filter: FilterPresetId;
  brightness: number; // 50 - 150 (100 default)
  contrast: number; // 50 - 150 (100 default)
  saturation: number; // 0 - 200 (100 default)
  blur: number; // 0 - 16 px
  hueRotate: number; // -180 to 180 deg
  sepia: number; // 0 - 100 %
  fade: number; // 0 - 60 % (raises blacks / lowers contrast feel)
}

export interface CellTransform {
  zoom: number; // 1 - 3
  panX: number; // -50 to 50 (% offset inside available crop slack)
  panY: number; // -50 to 50 (% offset)
  rotation: 0 | 90 | 180 | 270;
  flipX: boolean;
  flipY: boolean;
  fit: 'cover' | 'contain';
}

export interface CollagePhoto {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  isSample?: boolean;
  exif?: ExifData;
}

export interface CollageCellState {
  slotId: string;
  photoId: string | null;
  transform: CellTransform;
  adjustments: PhotoAdjustments;
}

export interface NormalizedSlot {
  id: string;
  // Coordinates in 0..1 relative to the inner content box (inside margins)
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface CollageTemplate {
  id: string;
  name: string;
  photoCount: number;
  category: '1' | '2' | '3' | '4' | '5' | '6+';
  slots: NormalizedSlot[];
  recommendedRatio?: AspectRatioId;
}

export type BackgroundMode = 'solid' | 'gradient' | 'transparent';

export interface BackgroundGradient {
  id: string;
  name: string;
  from: string;
  to: string;
  angle: number;
}

export type LightLeakId =
  | 'none'
  | 'warm-sunset'
  | 'amber-edge'
  | 'prism-flare'
  | 'cool-mist'
  | 'rose-glow';

export type ColorWashId =
  | 'none'
  | 'warm-amber'
  | 'vintage-cream'
  | 'cool-blue'
  | 'emerald'
  | 'rose-quartz';

export interface CollageEffects {
  vignette: number; // 0 - 100
  grainAmount: number; // 0 - 100
  lightLeak: LightLeakId;
  lightLeakIntensity: number; // 0 - 100
  colorWash: ColorWashId;
  colorWashOpacity: number; // 0 - 60
  fade: number; // 0 - 50 (soft matte veil)
  bloom: boolean;
  dateStamp: boolean;
  dateStampText: string;
  exifStrip: boolean;
  exifStripCustomText: string;
}

export interface CollageStyle {
  aspectRatio: AspectRatioId;
  margin: number; // 0 - 96 (in base 1200px coordinates)
  gap: number; // 0 - 64 (in base 1200px coordinates)
  radius: number; // 0 - 48 (in base 1200px coordinates)
  edgeStyle: EdgeStyleId;
  polaroidBottom: number; // 0 - 140 extra bottom mat space (base 1200px)
  borderWidth: number; // 0 - 12 inner frame border around each photo
  borderColor: string;
  backgroundMode: BackgroundMode;
  backgroundColor: string;
  gradient: BackgroundGradient;
  grain: boolean;
  shadow: boolean;
  carouselSlides: 0 | 2 | 3 | 4 | 5;
  printGuides: boolean;
  effects: CollageEffects;
}

export type StickerCategory =
  | 'tape'
  | 'stamps'
  | 'shapes'
  | 'nature'
  | 'travel'
  | 'fun';

export interface StickerDefinition {
  id: string;
  name: string;
  category: StickerCategory;
  defaultColor: string;
  defaultWidth: number; // base 1200px width
  aspect: number; // height / width
  tintable: boolean;
  // Pure SVG inner markup rendered inside viewBox="0 0 W H"
  viewBox: string;
  renderSvg: (color: string) => string;
}

export interface StickerOverlay {
  id: string;
  stickerId: string; // references StickerDefinition.id or 'custom'
  customSrc?: string; // for uploaded transparent PNG/WebP/SVG stickers
  name: string;
  x: number; // 0..1 normalized center coordinate
  y: number; // 0..1 normalized center coordinate
  width: number; // base 1200px width
  aspect: number; // height / width
  rotation: number; // -180 to 180 deg
  opacity: number; // 0.1 to 1
  color: string;
  flipX: boolean;
}

export type FontCategory = 'sans' | 'serif' | 'script' | 'bold' | 'mono';

export type TextFontId =
  | 'display'
  | 'sans'
  | 'syne'
  | 'editorial'
  | 'playfair'
  | 'cormorant'
  | 'caveat'
  | 'dancing'
  | 'pacifico'
  | 'reenie'
  | 'bebas'
  | 'archivo'
  | 'righteous'
  | 'anton'
  | 'mono'
  | 'typewriter';

export interface TextOverlay {
  id: string;
  text: string;
  x: number; // 0..1 normalized canvas coordinate
  y: number; // 0..1 normalized canvas coordinate
  fontSize: number; // px relative to 1200px base width
  fontFamily: TextFontId;
  fontWeight: 400 | 600 | 700;
  italic: boolean;
  color: string;
  letterSpacing: number; // em * 100 (e.g. -2 to 30)
  uppercase: boolean;
  align: 'left' | 'center' | 'right';
  backdrop: 'none' | 'dark' | 'light';
}

export interface CollageSnapshot {
  templateId: string;
  customSlots: NormalizedSlot[] | null;
  cells: Record<string, CollageCellState>;
  style: CollageStyle;
  stickers: StickerOverlay[];
  textOverlays: TextOverlay[];
}

export type SidebarTab = 'templates' | 'photos' | 'effects' | 'stickers' | 'text';

export type ExportFormat = 'image/png' | 'image/jpeg' | 'image/webp';
