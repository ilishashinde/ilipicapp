import {
  AspectRatioOption,
  BackgroundGradient,
  CellTransform,
  CollageEffects,
  CollagePhoto,
  CollageStyle,
  ColorWashId,
  EdgeStyleId,
  FilterPresetId,
  LightLeakId,
  PhotoAdjustments,
  TextFontId,
} from '../types/collage';

export const BASE_EXPORT_DIMENSION = 1200;

export const ASPECT_RATIOS: AspectRatioOption[] = [
  { id: '1:1', label: '1:1', width: 1200, height: 1200, group: 'screen' },
  { id: '4:5', label: '4:5', width: 1080, height: 1350, group: 'screen' },
  { id: '3:4', label: '3:4', width: 1050, height: 1400, group: 'screen' },
  { id: '4:3', label: '4:3', width: 1400, height: 1050, group: 'screen' },
  { id: '3:2', label: '3:2', width: 1440, height: 960, group: 'screen' },
  { id: '16:9', label: '16:9', width: 1600, height: 900, group: 'screen' },
  { id: '9:16', label: '9:16', width: 900, height: 1600, group: 'screen' },
  { id: '2:1', label: '2:1', width: 2400, height: 1200, group: 'carousel', physicalNote: '2-slide' },
  { id: '3:1', label: '3:1', width: 3240, height: 1080, group: 'carousel', physicalNote: '3-slide' },
  { id: '4x6', label: '4×6', width: 1200, height: 1800, group: 'print', physicalNote: '4×6 in' },
  { id: '5x7', label: '5×7', width: 1500, height: 2100, group: 'print', physicalNote: '5×7 in' },
  { id: '8x10', label: '8×10', width: 1600, height: 2000, group: 'print', physicalNote: '8×10 in' },
  { id: 'a4', label: 'A4', width: 1654, height: 2339, group: 'print', physicalNote: '210×297 mm' },
];

export const EDGE_STYLES: { id: EdgeStyleId; label: string }[] = [
  { id: 'clean', label: 'Clean' },
  { id: 'torn', label: 'Torn' },
  { id: 'postage', label: 'Postage' },
  { id: 'scalloped', label: 'Scalloped' },
  { id: 'arch', label: 'Arch' },
];

export const SAMPLE_PHOTOS: CollagePhoto[] = [
  {
    id: 'sample-1',
    name: 'Limestone Cliffs',
    src: '/src/assets/images/sample_coastal_cliffs_1798188636008.jpg',
    width: 1200,
    height: 900,
    isSample: true,
  },
  {
    id: 'sample-2',
    name: 'Concrete Staircase',
    src: '/src/assets/images/sample_minimal_architecture_1798188635875.jpg',
    width: 900,
    height: 1200,
    isSample: true,
  },
  {
    id: 'sample-3',
    name: 'Morning Espresso',
    src: '/src/assets/images/sample_ceramic_coffee_1798188635974.jpg',
    width: 1024,
    height: 1024,
    isSample: true,
  },
  {
    id: 'sample-4',
    name: 'Palm Shadows',
    src: '/src/assets/images/sample_botanical_shadow_1798188637227.jpg',
    width: 900,
    height: 1200,
    isSample: true,
  },
  {
    id: 'sample-5',
    name: 'Alpine Dawn',
    src: '/src/assets/images/sample_alpine_lake_1798188639532.jpg',
    width: 1200,
    height: 900,
    isSample: true,
  },
  {
    id: 'sample-6',
    name: 'Linen Interior',
    src: '/src/assets/images/sample_linen_interior_1798188637810.jpg',
    width: 1024,
    height: 1024,
    isSample: true,
  },
];

export const SOLID_SWATCHES: { name: string; color: string }[] = [
  { name: 'Gallery White', color: '#FFFFFF' },
  { name: 'Warm Paper', color: '#F6F3EE' },
  { name: 'Cool Mist', color: '#EAEEF2' },
  { name: 'Stone', color: '#D6D3CD' },
  { name: 'Slate', color: '#272A30' },
  { name: 'Obsidian', color: '#0E0E10' },
  { name: 'Sage', color: '#CBD3C9' },
  { name: 'Sand', color: '#E3D5C1' },
  { name: 'Dusty Blue', color: '#BFCBD6' },
  { name: 'Clay', color: '#B57B63' },
  { name: 'Espresso', color: '#3E3028' },
  { name: 'Deep Navy', color: '#1B2432' },
];

export const GRADIENT_PRESETS: BackgroundGradient[] = [
  { id: 'linen', name: 'Linen', from: '#FAF7F2', to: '#E6DFD3', angle: 135 },
  { id: 'fog', name: 'Morning Fog', from: '#ECEFF3', to: '#CFD6DF', angle: 145 },
  { id: 'dusk', name: 'Dusk', from: '#1C1F26', to: '#0D0E11', angle: 160 },
  { id: 'coastal', name: 'Coastal', from: '#DCE7EC', to: '#B9CBD6', angle: 135 },
  { id: 'warmth', name: 'Amber Mist', from: '#F5E8D7', to: '#DCC3AA', angle: 140 },
  { id: 'forest', name: 'Moss', from: '#24302B', to: '#121815', angle: 150 },
];

export interface FilterPreset {
  id: FilterPresetId;
  label: string;
  baseFilter: string;
}

export const FILTER_PRESETS: FilterPreset[] = [
  { id: 'original', label: 'Original', baseFilter: '' },
  {
    id: 'warm-film',
    label: 'Warm Film',
    baseFilter: 'sepia(0.18) contrast(1.06) saturate(1.08) brightness(1.02)',
  },
  {
    id: 'cool-fade',
    label: 'Cool Fade',
    baseFilter: 'contrast(0.92) brightness(1.05) saturate(0.84) hue-rotate(-6deg)',
  },
  {
    id: 'bw-classic',
    label: 'B&W',
    baseFilter: 'grayscale(1) contrast(1.12) brightness(1.02)',
  },
  {
    id: 'noir',
    label: 'Noir',
    baseFilter: 'grayscale(1) contrast(1.42) brightness(0.94)',
  },
  {
    id: 'vivid',
    label: 'Vivid',
    baseFilter: 'contrast(1.12) saturate(1.32) brightness(1.03)',
  },
  {
    id: 'muted',
    label: 'Muted',
    baseFilter: 'contrast(0.94) saturate(0.68) brightness(1.04)',
  },
  {
    id: 'sepia',
    label: 'Sepia',
    baseFilter: 'sepia(0.62) contrast(1.08) brightness(0.98)',
  },
  {
    id: 'kodachrome',
    label: 'Kodak',
    baseFilter: 'contrast(1.2) saturate(1.22) sepia(0.12) brightness(1.01)',
  },
  {
    id: 'polaroid',
    label: 'Instant',
    baseFilter: 'contrast(0.88) brightness(1.08) saturate(0.82) sepia(0.22)',
  },
  {
    id: 'golden-hour',
    label: 'Golden',
    baseFilter: 'sepia(0.28) saturate(1.28) brightness(1.06) contrast(1.04)',
  },
  {
    id: 'twilight',
    label: 'Twilight',
    baseFilter: 'hue-rotate(-14deg) contrast(1.12) saturate(1.15) brightness(0.94)',
  },
];

export const LIGHT_LEAK_PRESETS: {
  id: LightLeakId;
  label: string;
  swatch: string;
  cssGradient: string;
}[] = [
  { id: 'none', label: 'None', swatch: '#222228', cssGradient: 'none' },
  {
    id: 'warm-sunset',
    label: 'Sunset',
    swatch: 'linear-gradient(135deg, #f97316, #facc15)',
    cssGradient:
      'radial-gradient(circle at 0% 25%, rgba(255, 115, 36, 0.72) 0%, rgba(255, 188, 66, 0.34) 28%, transparent 62%), radial-gradient(circle at 100% 82%, rgba(244, 63, 94, 0.42) 0%, transparent 48%)',
  },
  {
    id: 'amber-edge',
    label: 'Amber',
    swatch: 'linear-gradient(90deg, #ea580c, #1c1917)',
    cssGradient:
      'linear-gradient(90deg, rgba(251, 146, 60, 0.72) 0%, rgba(253, 186, 116, 0.28) 18%, transparent 44%)',
  },
  {
    id: 'prism-flare',
    label: 'Prism',
    swatch: 'linear-gradient(135deg, #fb7185, #fde047, #60a5fa)',
    cssGradient:
      'linear-gradient(125deg, rgba(251, 113, 133, 0.46) 0%, rgba(253, 224, 71, 0.32) 30%, rgba(96, 165, 250, 0.34) 60%, transparent 88%)',
  },
  {
    id: 'cool-mist',
    label: 'Mist',
    swatch: 'linear-gradient(135deg, #7dd3fc, #e0f2fe)',
    cssGradient:
      'radial-gradient(circle at 90% 10%, rgba(125, 211, 252, 0.56) 0%, rgba(186, 230, 253, 0.22) 34%, transparent 65%)',
  },
  {
    id: 'rose-glow',
    label: 'Rose',
    swatch: 'linear-gradient(135deg, #f472b6, #fdba74)',
    cssGradient:
      'radial-gradient(circle at 15% 88%, rgba(244, 114, 182, 0.58) 0%, rgba(253, 186, 116, 0.28) 32%, transparent 66%)',
  },
];

export const COLOR_WASH_PRESETS: {
  id: ColorWashId;
  label: string;
  color: string;
}[] = [
  { id: 'none', label: 'None', color: 'transparent' },
  { id: 'warm-amber', label: 'Amber', color: '#D97706' },
  { id: 'vintage-cream', label: 'Cream', color: '#F5E6C8' },
  { id: 'cool-blue', label: 'Cool', color: '#3B82F6' },
  { id: 'emerald', label: 'Moss', color: '#059669' },
  { id: 'rose-quartz', label: 'Rose', color: '#E11D48' },
];

export const TEXT_FONTS: {
  id: TextFontId;
  label: string;
  category: 'sans' | 'serif' | 'script' | 'bold' | 'mono';
  cssFamily: string;
  googleFamily: string;
}[] = [
  // Sans
  {
    id: 'display',
    label: 'Bricolage',
    category: 'sans',
    cssFamily: '"Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Bricolage Grotesque',
  },
  {
    id: 'sans',
    label: 'Jakarta',
    category: 'sans',
    cssFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Plus Jakarta Sans',
  },
  {
    id: 'syne',
    label: 'Syne',
    category: 'sans',
    cssFamily: '"Syne", ui-sans-serif, system-ui, sans-serif',
    googleFamily: 'Syne',
  },
  // Serif
  {
    id: 'editorial',
    label: 'Fraunces',
    category: 'serif',
    cssFamily: '"Fraunces", ui-serif, Georgia, serif',
    googleFamily: 'Fraunces',
  },
  {
    id: 'playfair',
    label: 'Playfair',
    category: 'serif',
    cssFamily: '"Playfair Display", ui-serif, Georgia, serif',
    googleFamily: 'Playfair Display',
  },
  {
    id: 'cormorant',
    label: 'Cormorant',
    category: 'serif',
    cssFamily: '"Cormorant Garamond", ui-serif, Georgia, serif',
    googleFamily: 'Cormorant Garamond',
  },
  // Script & Handwritten
  {
    id: 'caveat',
    label: 'Caveat',
    category: 'script',
    cssFamily: '"Caveat", cursive',
    googleFamily: 'Caveat',
  },
  {
    id: 'dancing',
    label: 'Dancing',
    category: 'script',
    cssFamily: '"Dancing Script", cursive',
    googleFamily: 'Dancing Script',
  },
  {
    id: 'pacifico',
    label: 'Pacifico',
    category: 'script',
    cssFamily: '"Pacifico", cursive',
    googleFamily: 'Pacifico',
  },
  {
    id: 'reenie',
    label: 'Journal',
    category: 'script',
    cssFamily: '"Reenie Beanie", cursive',
    googleFamily: 'Reenie Beanie',
  },
  // Bold & Poster
  {
    id: 'bebas',
    label: 'Bebas Neue',
    category: 'bold',
    cssFamily: '"Bebas Neue", ui-sans-serif, sans-serif',
    googleFamily: 'Bebas Neue',
  },
  {
    id: 'anton',
    label: 'Anton',
    category: 'bold',
    cssFamily: '"Anton", ui-sans-serif, sans-serif',
    googleFamily: 'Anton',
  },
  {
    id: 'archivo',
    label: 'Archivo',
    category: 'bold',
    cssFamily: '"Archivo Black", ui-sans-serif, sans-serif',
    googleFamily: 'Archivo Black',
  },
  {
    id: 'righteous',
    label: 'Righteous',
    category: 'bold',
    cssFamily: '"Righteous", ui-sans-serif, sans-serif',
    googleFamily: 'Righteous',
  },
  // Mono & Typewriter
  {
    id: 'mono',
    label: 'IBM Mono',
    category: 'mono',
    cssFamily: '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace',
    googleFamily: 'IBM Plex Mono',
  },
  {
    id: 'typewriter',
    label: 'Typewriter',
    category: 'mono',
    cssFamily: '"Special Elite", ui-monospace, monospace',
    googleFamily: 'Special Elite',
  },
];

export const DEFAULT_TRANSFORM: CellTransform = {
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  flipX: false,
  flipY: false,
  fit: 'cover',
};

export const DEFAULT_ADJUSTMENTS: PhotoAdjustments = {
  filter: 'original',
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  hueRotate: 0,
  sepia: 0,
  fade: 0,
};

export const DEFAULT_EFFECTS: CollageEffects = {
  vignette: 0,
  grainAmount: 0,
  lightLeak: 'none',
  lightLeakIntensity: 55,
  colorWash: 'none',
  colorWashOpacity: 22,
  fade: 0,
  bloom: false,
  dateStamp: false,
  dateStampText: "'26 12 25",
  exifStrip: false,
  exifStripCustomText: '',
};

export const DEFAULT_STYLE: CollageStyle = {
  aspectRatio: '1:1',
  margin: 36,
  gap: 18,
  radius: 10,
  edgeStyle: 'clean',
  polaroidBottom: 0,
  borderWidth: 0,
  borderColor: '#FFFFFF',
  backgroundMode: 'solid',
  backgroundColor: '#F6F3EE',
  gradient: GRADIENT_PRESETS[0],
  grain: false,
  shadow: false,
  carouselSlides: 0,
  printGuides: false,
  effects: { ...DEFAULT_EFFECTS },
};

export function buildCssFilter(adj: PhotoAdjustments, globalBloom = false): string {
  const preset = FILTER_PRESETS.find((p) => p.id === adj.filter);
  const parts: string[] = [];
  if (preset && preset.baseFilter) {
    parts.push(preset.baseFilter);
  }
  if (adj.brightness !== 100) {
    parts.push(`brightness(${(adj.brightness / 100).toFixed(2)})`);
  }
  if (adj.contrast !== 100) {
    parts.push(`contrast(${(adj.contrast / 100).toFixed(2)})`);
  }
  if (adj.saturation !== 100) {
    parts.push(`saturate(${(adj.saturation / 100).toFixed(2)})`);
  }
  if (adj.sepia > 0) {
    parts.push(`sepia(${(adj.sepia / 100).toFixed(2)})`);
  }
  if (adj.hueRotate !== 0) {
    parts.push(`hue-rotate(${adj.hueRotate}deg)`);
  }
  if (adj.blur > 0) {
    parts.push(`blur(${adj.blur}px)`);
  }
  if (adj.fade > 0) {
    parts.push(`contrast(${(1 - adj.fade / 160).toFixed(2)}) brightness(${(1 + adj.fade / 260).toFixed(2)})`);
  }
  if (globalBloom) {
    parts.push('brightness(1.06) contrast(0.96) saturate(1.08)');
  }
  return parts.length > 0 ? parts.join(' ') : 'none';
}

export function getAspectDimensions(id: string): AspectRatioOption {
  return ASPECT_RATIOS.find((r) => r.id === id) || ASPECT_RATIOS[0];
}

export function getFontCss(id: TextFontId): string {
  return TEXT_FONTS.find((f) => f.id === id)?.cssFamily || TEXT_FONTS[0].cssFamily;
}
