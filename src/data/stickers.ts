import { StickerDefinition } from '../types/collage';

export const STICKER_LIBRARY: StickerDefinition[] = [
  // ============ TAPE & FILM (10) ============
  {
    id: 'washi-cream',
    name: 'Cream Tape',
    category: 'tape',
    defaultColor: '#EAE1CC',
    defaultWidth: 210,
    aspect: 0.28,
    tintable: true,
    viewBox: '0 0 210 58',
    renderSvg: (c) =>
      `<polygon points="6,8 202,4 206,20 198,34 204,50 4,54 10,36 2,22" fill="${c}" fill-opacity="0.88"/>
       <line x1="22" y1="16" x2="188" y2="14" stroke="#000000" stroke-opacity="0.06" stroke-width="1"/>
       <line x1="18" y1="42" x2="184" y2="40" stroke="#000000" stroke-opacity="0.06" stroke-width="1"/>`,
  },
  {
    id: 'washi-grid',
    name: 'Grid Tape',
    category: 'tape',
    defaultColor: '#CAD4C6',
    defaultWidth: 210,
    aspect: 0.28,
    tintable: true,
    viewBox: '0 0 210 58',
    renderSvg: (c) =>
      `<polygon points="4,6 204,8 200,26 206,50 8,52 2,34 8,20" fill="${c}" fill-opacity="0.88"/>
       <g stroke="#1f2937" stroke-opacity="0.16" stroke-width="1">
         <line x1="28" y1="6" x2="28" y2="52"/><line x1="56" y1="6" x2="56" y2="52"/>
         <line x1="84" y1="6" x2="84" y2="52"/><line x1="112" y1="6" x2="112" y2="52"/>
         <line x1="140" y1="7" x2="140" y2="51"/><line x1="168" y1="7" x2="168" y2="51"/>
         <line x1="4" y1="22" x2="202" y2="22"/><line x1="5" y1="38" x2="204" y2="38"/>
       </g>`,
  },
  {
    id: 'washi-stripes',
    name: 'Striped Tape',
    category: 'tape',
    defaultColor: '#E8C5B5',
    defaultWidth: 210,
    aspect: 0.28,
    tintable: true,
    viewBox: '0 0 210 58',
    renderSvg: (c) =>
      `<defs><clipPath id="st1"><polygon points="4,6 206,8 200,28 205,50 6,52 2,32 8,16"/></clipPath></defs>
       <rect width="210" height="58" fill="${c}" fill-opacity="0.9" clip-path="url(#st1)"/>
       <g stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="6" clip-path="url(#st1)">
         <line x1="10" y1="0" x2="-10" y2="60"/><line x1="34" y1="0" x2="14" y2="60"/>
         <line x1="58" y1="0" x2="38" y2="60"/><line x1="82" y1="0" x2="62" y2="60"/>
         <line x1="106" y1="0" x2="86" y2="60"/><line x1="130" y1="0" x2="110" y2="60"/>
         <line x1="154" y1="0" x2="134" y2="60"/><line x1="178" y1="0" x2="158" y2="60"/>
         <line x1="202" y1="0" x2="182" y2="60"/>
       </g>`,
  },
  {
    id: 'washi-black',
    name: 'Matte Black Tape',
    category: 'tape',
    defaultColor: '#1E1E22',
    defaultWidth: 200,
    aspect: 0.26,
    tintable: true,
    viewBox: '0 0 200 52',
    renderSvg: (c) =>
      `<polygon points="8,4 194,6 198,22 190,48 4,46 10,28 2,14" fill="${c}" fill-opacity="0.92"/>`,
  },
  {
    id: 'washi-cross',
    name: 'Cross Tape',
    category: 'tape',
    defaultColor: '#F1E8D6',
    defaultWidth: 160,
    aspect: 0.72,
    tintable: true,
    viewBox: '0 0 160 116',
    renderSvg: (c) =>
      `<g fill="${c}" fill-opacity="0.86">
         <polygon points="10,72 146,16 154,44 18,98"/>
         <polygon points="20,18 152,72 144,98 12,44"/>
       </g>`,
  },
  {
    id: 'photo-corner',
    name: 'Photo Corner',
    category: 'tape',
    defaultColor: '#18181B',
    defaultWidth: 96,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<polygon points="4,4 96,4 4,96" fill="${c}"/>
       <line x1="10" y1="10" x2="72" y2="10" stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5"/>`,
  },
  {
    id: 'push-pin',
    name: 'Push Pin',
    category: 'tape',
    defaultColor: '#C8553D',
    defaultWidth: 74,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 80 80',
    renderSvg: (c) =>
      `<ellipse cx="44" cy="48" rx="20" ry="18" fill="#000000" fill-opacity="0.22"/>
       <circle cx="40" cy="40" r="24" fill="${c}"/>
       <circle cx="33" cy="32" r="7" fill="#FFFFFF" fill-opacity="0.35"/>`,
  },
  {
    id: 'paper-clip',
    name: 'Paper Clip',
    category: 'tape',
    defaultColor: '#E4E4E7',
    defaultWidth: 68,
    aspect: 1.85,
    tintable: true,
    viewBox: '0 0 60 112',
    renderSvg: (c) =>
      `<path d="M18 32 L18 82 C18 96 42 96 42 82 L42 22 C42 10 24 10 24 22 L24 72 C24 78 36 78 36 72 L36 34" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    id: 'binder-clip',
    name: 'Binder Clip',
    category: 'tape',
    defaultColor: '#27272A',
    defaultWidth: 96,
    aspect: 1.15,
    tintable: true,
    viewBox: '0 0 100 115',
    renderSvg: (c) =>
      `<path d="M36 42 L30 16 C28 6 42 6 44 16 L46 42 M64 42 L70 16 C72 6 58 6 56 16 L54 42" fill="none" stroke="#E4E4E7" stroke-width="4" stroke-linecap="round"/>
       <polygon points="16,44 84,44 92,102 8,102" fill="${c}" rx="4"/>
       <rect x="12" y="92" width="76" height="12" rx="4" fill="#FFFFFF" fill-opacity="0.16"/>`,
  },
  {
    id: 'film-border',
    name: 'Film Strip Bar',
    category: 'tape',
    defaultColor: '#111114',
    defaultWidth: 260,
    aspect: 0.2,
    tintable: true,
    viewBox: '0 0 260 52',
    renderSvg: (c) =>
      `<rect x="0" y="0" width="260" height="52" rx="3" fill="${c}"/>
       <g fill="#F6F3EE" fill-opacity="0.9">
         <rect x="12" y="13" width="22" height="26" rx="4"/>
         <rect x="52" y="13" width="22" height="26" rx="4"/>
         <rect x="92" y="13" width="22" height="26" rx="4"/>
         <rect x="132" y="13" width="22" height="26" rx="4"/>
         <rect x="172" y="13" width="22" height="26" rx="4"/>
         <rect x="212" y="13" width="22" height="26" rx="4"/>
       </g>`,
  },

  // ============ EDITORIAL STAMPS (14) ============
  {
    id: 'stamp-memories',
    name: 'Memories Stamp',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 210,
    aspect: 0.44,
    tintable: true,
    viewBox: '0 0 220 96',
    renderSvg: (c) =>
      `<rect x="6" y="6" width="208" height="84" rx="10" fill="none" stroke="${c}" stroke-width="3.5"/>
       <rect x="13" y="13" width="194" height="70" rx="6" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="6 4"/>
       <text x="110" y="54" text-anchor="middle" fill="${c}" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="26" letter-spacing="3">MEMORIES</text>
       <text x="110" y="73" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="2">COLLECTED</text>`,
  },
  {
    id: 'stamp-film35',
    name: 'Film 35mm',
    category: 'stamps',
    defaultColor: '#F5B041',
    defaultWidth: 190,
    aspect: 0.42,
    tintable: true,
    viewBox: '0 0 200 84',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="192" height="76" rx="8" fill="#111114" fill-opacity="0.88" stroke="${c}" stroke-width="3"/>
       <rect x="16" y="13" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="44" y="13" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="142" y="13" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="170" y="13" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="16" y="61" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="44" y="61" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="142" y="61" width="14" height="10" rx="2" fill="${c}"/>
       <rect x="170" y="61" width="14" height="10" rx="2" fill="${c}"/>
       <text x="100" y="49" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="22" letter-spacing="3">35MM</text>`,
  },
  {
    id: 'stamp-circle-2026',
    name: 'Archive Seal',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 145,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 140 140',
    renderSvg: (c) =>
      `<circle cx="70" cy="70" r="62" fill="none" stroke="${c}" stroke-width="3"/>
       <circle cx="70" cy="70" r="52" fill="none" stroke="${c}" stroke-width="1.2" stroke-dasharray="4 4"/>
       <text x="70" y="54" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-size="11" letter-spacing="2.5">ARCHIVE</text>
       <text x="70" y="80" text-anchor="middle" fill="${c}" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="28" letter-spacing="1">2026</text>
       <line x1="38" y1="92" x2="102" y2="92" stroke="${c}" stroke-width="1.5"/>
       <text x="70" y="106" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-size="9" letter-spacing="2">NO. 01</text>`,
  },
  {
    id: 'stamp-good-times',
    name: 'Good Times',
    category: 'stamps',
    defaultColor: '#18181B',
    defaultWidth: 205,
    aspect: 0.34,
    tintable: true,
    viewBox: '0 0 210 70',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="202" height="62" rx="31" fill="${c}"/>
       <text x="105" y="43" text-anchor="middle" fill="#FFFFFF" font-family="Fraunces, serif" font-style="italic" font-size="25" letter-spacing="0.5">good times</text>`,
  },
  {
    id: 'stamp-favorite',
    name: 'Saved Tag',
    category: 'stamps',
    defaultColor: '#E15A64',
    defaultWidth: 165,
    aspect: 0.42,
    tintable: true,
    viewBox: '0 0 180 76',
    renderSvg: (c) =>
      `<path d="M10 12 L152 12 L172 38 L152 64 L10 64 Z" fill="${c}"/>
       <circle cx="146" cy="38" r="5" fill="#141416" fill-opacity="0.65"/>
       <text x="76" y="45" text-anchor="middle" fill="#FFFFFF" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="20" letter-spacing="2">SAVED</text>`,
  },
  {
    id: 'stamp-weekend',
    name: 'Weekend Label',
    category: 'stamps',
    defaultColor: '#F6F3EE',
    defaultWidth: 196,
    aspect: 0.32,
    tintable: true,
    viewBox: '0 0 200 64',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="192" height="56" rx="4" fill="${c}"/>
       <text x="100" y="39" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-weight="500" font-size="18" letter-spacing="4">WEEKEND</text>`,
  },
  {
    id: 'stamp-golden-hour',
    name: 'Golden Hour',
    category: 'stamps',
    defaultColor: '#F2B84B',
    defaultWidth: 210,
    aspect: 0.36,
    tintable: true,
    viewBox: '0 0 220 80',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="212" height="72" rx="36" fill="none" stroke="${c}" stroke-width="3"/>
       <text x="110" y="48" text-anchor="middle" fill="${c}" font-family="Playfair Display, serif" font-style="italic" font-size="26">Golden Hour</text>`,
  },
  {
    id: 'stamp-airmail',
    name: 'Airmail Stamp',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 210,
    aspect: 0.44,
    tintable: true,
    viewBox: '0 0 220 96',
    renderSvg: (c) =>
      `<rect x="6" y="6" width="208" height="84" rx="4" fill="${c}" stroke="#2563EB" stroke-width="4" stroke-dasharray="16 8"/>
       <text x="110" y="46" text-anchor="middle" fill="#2563EB" font-family="Bebas Neue, sans-serif" font-size="28" letter-spacing="5">AIR MAIL</text>
       <text x="110" y="70" text-anchor="middle" fill="#DC2626" font-family="IBM Plex Mono, monospace" font-size="12" letter-spacing="3">PAR AVION</text>`,
  },
  {
    id: 'stamp-day-off',
    name: 'Day Off Badge',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 165,
    aspect: 0.56,
    tintable: true,
    viewBox: '0 0 180 100',
    renderSvg: (c) =>
      `<ellipse cx="90" cy="50" rx="82" ry="42" fill="none" stroke="${c}" stroke-width="3.5"/>
       <text x="90" y="60" text-anchor="middle" fill="${c}" font-family="Caveat, cursive" font-weight="700" font-size="38">day off!</text>`,
  },
  {
    id: 'stamp-limited',
    name: 'Limited Edition',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 196,
    aspect: 0.42,
    tintable: true,
    viewBox: '0 0 210 88',
    renderSvg: (c) =>
      `<rect x="6" y="6" width="198" height="76" rx="2" fill="none" stroke="${c}" stroke-width="2.5"/>
       <rect x="6" y="6" width="198" height="24" fill="${c}"/>
       <text x="105" y="23" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-weight="700" font-size="11" letter-spacing="3">LIMITED</text>
       <text x="105" y="62" text-anchor="middle" fill="${c}" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="25" letter-spacing="2">EDITION</text>`,
  },
  {
    id: 'stamp-barcode',
    name: 'Barcode Label',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 185,
    aspect: 0.48,
    tintable: true,
    viewBox: '0 0 190 92',
    renderSvg: (c) =>
      `<rect x="0" y="0" width="190" height="92" rx="4" fill="${c}"/>
       <g fill="#18181B">
         <rect x="16" y="14" width="5" height="52"/><rect x="25" y="14" width="2" height="52"/>
         <rect x="32" y="14" width="7" height="52"/><rect x="44" y="14" width="3" height="52"/>
         <rect x="52" y="14" width="2" height="52"/><rect x="60" y="14" width="8" height="52"/>
         <rect x="74" y="14" width="4" height="52"/><rect x="84" y="14" width="2" height="52"/>
         <rect x="92" y="14" width="6" height="52"/><rect x="104" y="14" width="3" height="52"/>
         <rect x="112" y="14" width="9" height="52"/><rect x="128" y="14" width="3" height="52"/>
         <rect x="136" y="14" width="6" height="52"/><rect x="148" y="14" width="2" height="52"/>
         <rect x="155" y="14" width="5" height="52"/><rect x="166" y="14" width="8" height="52"/>
       </g>
       <text x="95" y="81" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing="3">ILIPIC · 2026 · 01</text>`,
  },
  {
    id: 'stamp-love-note',
    name: 'Love Note',
    category: 'stamps',
    defaultColor: '#E15A64',
    defaultWidth: 185,
    aspect: 0.42,
    tintable: true,
    viewBox: '0 0 200 84',
    renderSvg: (c) =>
      `<rect x="6" y="6" width="188" height="72" rx="14" fill="${c}"/>
       <text x="100" y="52" text-anchor="middle" fill="#FFFFFF" font-family="Pacifico, cursive" font-size="28">with love</text>`,
  },
  {
    id: 'stamp-postcard',
    name: 'Postcard Stamp',
    category: 'stamps',
    defaultColor: '#F6F3EE',
    defaultWidth: 120,
    aspect: 1.2,
    tintable: true,
    viewBox: '0 0 100 120',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="92" height="112" fill="${c}" stroke="${c}" stroke-width="6" stroke-dasharray="4 6"/>
       <rect x="14" y="14" width="72" height="92" fill="none" stroke="#18181B" stroke-opacity="0.25" stroke-width="1.5"/>
       <circle cx="50" cy="48" r="18" fill="#E15A64" fill-opacity="0.8"/>
       <text x="50" y="86" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="9" letter-spacing="2">POSTAGE</text>
       <text x="50" y="99" text-anchor="middle" fill="#18181B" font-family="Bricolage Grotesque, sans-serif" font-weight="700" font-size="11">25¢</text>`,
  },
  {
    id: 'stamp-no-filter',
    name: 'Raw Film Stamp',
    category: 'stamps',
    defaultColor: '#FFFFFF',
    defaultWidth: 196,
    aspect: 0.34,
    tintable: true,
    viewBox: '0 0 210 70',
    renderSvg: (c) =>
      `<rect x="4" y="4" width="202" height="62" rx="6" fill="none" stroke="${c}" stroke-width="3"/>
       <text x="105" y="44" text-anchor="middle" fill="${c}" font-family="Bebas Neue, sans-serif" font-size="30" letter-spacing="4">ANALOG VIBES</text>`,
  },

  // ============ SHAPES & ACCENTS (14) ============
  {
    id: 'spark-4',
    name: 'Four-Point Star',
    category: 'shapes',
    defaultColor: '#F6E08B',
    defaultWidth: 118,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<path d="M50 4 C54 34 66 46 96 50 C66 54 54 66 50 96 C46 66 34 54 4 50 C34 46 46 34 50 4Z" fill="${c}"/>`,
  },
  {
    id: 'spark-cluster',
    name: 'Twinkle Trio',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 150,
    aspect: 0.9,
    tintable: true,
    viewBox: '0 0 120 108',
    renderSvg: (c) =>
      `<path d="M46 10 C49 32 58 41 80 44 C58 47 49 56 46 78 C43 56 34 47 12 44 C34 41 43 32 46 10Z" fill="${c}"/>
       <path d="M90 54 C92 66 96 70 108 72 C96 74 92 78 90 90 C88 78 84 74 72 72 C84 70 88 66 90 54Z" fill="${c}"/>
       <circle cx="88" cy="24" r="5" fill="${c}"/>`,
  },
  {
    id: 'heart-solid',
    name: 'Heart',
    category: 'shapes',
    defaultColor: '#E15A64',
    defaultWidth: 118,
    aspect: 0.92,
    tintable: true,
    viewBox: '0 0 100 92',
    renderSvg: (c) =>
      `<path d="M50 85 C50 85 8 58 8 28 C8 14 19 4 32 4 C40 4 47 9 50 15 C53 9 60 4 68 4 C81 4 92 14 92 28 C92 58 50 85 50 85Z" fill="${c}"/>`,
  },
  {
    id: 'heart-outline',
    name: 'Sketch Heart',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 126,
    aspect: 0.92,
    tintable: true,
    viewBox: '0 0 100 92',
    renderSvg: (c) =>
      `<path d="M50 82 C50 82 11 56 11 28 C11 16 20 7 32 7 C40 7 46 12 50 19 C54 12 60 7 68 7 C80 7 89 16 89 28 C89 56 50 82 50 82Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`,
  },
  {
    id: 'heart-double',
    name: 'Double Hearts',
    category: 'shapes',
    defaultColor: '#F48FB1',
    defaultWidth: 140,
    aspect: 0.85,
    tintable: true,
    viewBox: '0 0 140 120',
    renderSvg: (c) =>
      `<path d="M50 96 C50 96 14 72 14 44 C14 31 24 22 36 22 C44 22 48 27 50 32 C52 27 56 22 64 22 C76 22 86 31 86 44 C86 72 50 96 50 96Z" fill="${c}"/>
       <path d="M98 62 C98 62 76 48 76 30 C76 22 82 16 89 16 C93 16 96 19 98 22 C100 19 103 16 107 16 C114 16 120 22 120 30 C120 48 98 62 98 62Z" fill="${c}" fill-opacity="0.72"/>`,
  },
  {
    id: 'starburst-badge',
    name: 'Starburst',
    category: 'shapes',
    defaultColor: '#E7B94B',
    defaultWidth: 135,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<polygon points="50,3 59,20 78,12 76,32 96,35 84,50 96,65 76,68 78,88 59,80 50,97 41,80 22,88 24,68 4,65 16,50 4,35 24,32 22,12 41,20" fill="${c}"/>`,
  },
  {
    id: 'asterisk-bold',
    name: 'Asterisk',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 112,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<g stroke="${c}" stroke-width="11" stroke-linecap="round">
         <line x1="50" y1="12" x2="50" y2="88"/>
         <line x1="17" y1="31" x2="83" y2="69"/>
         <line x1="83" y1="31" x2="17" y2="69"/>
       </g>`,
  },
  {
    id: 'hand-arrow',
    name: 'Curved Arrow',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 150,
    aspect: 0.65,
    tintable: true,
    viewBox: '0 0 140 90',
    renderSvg: (c) =>
      `<path d="M12 72 Q52 14 122 36" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
       <path d="M104 20 L126 37 L101 49" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'circle-loop',
    name: 'Marker Circle',
    category: 'shapes',
    defaultColor: '#F5E7B8',
    defaultWidth: 165,
    aspect: 0.68,
    tintable: true,
    viewBox: '0 0 160 108',
    renderSvg: (c) =>
      `<path d="M22 58 C18 24 58 10 104 14 C146 18 156 54 134 80 C112 104 42 104 16 78 C6 68 8 44 34 32" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>`,
  },
  {
    id: 'wave-ribbon',
    name: 'Squiggle',
    category: 'shapes',
    defaultColor: '#D4A58E',
    defaultWidth: 170,
    aspect: 0.34,
    tintable: true,
    viewBox: '0 0 170 58',
    renderSvg: (c) =>
      `<path d="M8 32 Q26 6 44 30 T80 30 T116 30 T162 28" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`,
  },
  {
    id: 'zigzag-line',
    name: 'Zigzag',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 165,
    aspect: 0.28,
    tintable: true,
    viewBox: '0 0 170 48',
    renderSvg: (c) =>
      `<polyline points="6,36 28,12 50,36 72,12 94,36 116,12 138,36 164,12" fill="none" stroke="${c}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: 'diamond-outline',
    name: 'Diamond',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 108,
    aspect: 1.2,
    tintable: true,
    viewBox: '0 0 90 108',
    renderSvg: (c) =>
      `<polygon points="45,6 84,54 45,102 6,54" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
       <polygon points="45,22 68,54 45,86 22,54" fill="${c}" fill-opacity="0.25"/>`,
  },
  {
    id: 'checker-patch',
    name: 'Checker Patch',
    category: 'shapes',
    defaultColor: '#18181B',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<rect width="100" height="100" rx="10" fill="#FFFFFF"/>
       <g fill="${c}">
         <rect x="0" y="0" width="25" height="25"/><rect x="50" y="0" width="25" height="25"/>
         <rect x="25" y="25" width="25" height="25"/><rect x="75" y="25" width="25" height="25"/>
         <rect x="0" y="50" width="25" height="25"/><rect x="50" y="50" width="25" height="25"/>
         <rect x="25" y="75" width="25" height="25"/><rect x="75" y="75" width="25" height="25"/>
       </g>`,
  },
  {
    id: 'double-ring',
    name: 'Orbit Rings',
    category: 'shapes',
    defaultColor: '#FFFFFF',
    defaultWidth: 140,
    aspect: 0.72,
    tintable: true,
    viewBox: '0 0 140 100',
    renderSvg: (c) =>
      `<ellipse cx="70" cy="50" rx="60" ry="22" fill="none" stroke="${c}" stroke-width="3.5" transform="rotate(-18 70 50)"/>
       <ellipse cx="70" cy="50" rx="60" ry="22" fill="none" stroke="${c}" stroke-width="3.5" transform="rotate(18 70 50)"/>
       <circle cx="70" cy="50" r="6" fill="${c}"/>`,
  },

  // ============ NATURE (12) ============
  {
    id: 'mood-sun',
    name: 'Sun',
    category: 'nature',
    defaultColor: '#F2B84B',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<circle cx="50" cy="50" r="21" fill="${c}"/>
       <g stroke="${c}" stroke-width="5" stroke-linecap="round">
         <line x1="50" y1="8" x2="50" y2="20"/><line x1="50" y1="80" x2="50" y2="92"/>
         <line x1="8" y1="50" x2="20" y2="50"/><line x1="80" y1="50" x2="92" y2="50"/>
         <line x1="20" y1="20" x2="29" y2="29"/><line x1="71" y1="71" x2="80" y2="80"/>
         <line x1="80" y1="20" x2="71" y2="29"/><line x1="29" y1="71" x2="20" y2="80"/>
       </g>`,
  },
  {
    id: 'mood-moon',
    name: 'Crescent Moon',
    category: 'nature',
    defaultColor: '#F4F1DE',
    defaultWidth: 112,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<path d="M62 14 A38 38 0 1 0 88 68 A30 30 0 1 1 62 14Z" fill="${c}"/>`,
  },
  {
    id: 'mood-cloud',
    name: 'Soft Cloud',
    category: 'nature',
    defaultColor: '#FFFFFF',
    defaultWidth: 150,
    aspect: 0.62,
    tintable: true,
    viewBox: '0 0 140 86',
    renderSvg: (c) =>
      `<path d="M32 76 H110 A22 22 0 0 0 112 32 A28 28 0 0 0 60 22 A24 24 0 0 0 28 40 A18 18 0 0 0 32 76Z" fill="${c}" fill-opacity="0.95"/>`,
  },
  {
    id: 'mood-flower',
    name: 'Daisy Flower',
    category: 'nature',
    defaultColor: '#FFFFFF',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<g fill="${c}">
         <ellipse cx="50" cy="24" rx="12" ry="18"/>
         <ellipse cx="50" cy="76" rx="12" ry="18"/>
         <ellipse cx="24" cy="50" rx="18" ry="12"/>
         <ellipse cx="76" cy="50" rx="18" ry="12"/>
         <ellipse cx="31" cy="31" rx="12" ry="16" transform="rotate(-45 31 31)"/>
         <ellipse cx="69" cy="69" rx="12" ry="16" transform="rotate(-45 69 69)"/>
         <ellipse cx="69" cy="31" rx="12" ry="16" transform="rotate(45 69 31)"/>
         <ellipse cx="31" cy="69" rx="12" ry="16" transform="rotate(45 31 69)"/>
       </g>
       <circle cx="50" cy="50" r="14" fill="#F2B84B"/>`,
  },
  {
    id: 'nature-sakura',
    name: 'Blossom',
    category: 'nature',
    defaultColor: '#F9A8D4',
    defaultWidth: 118,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<g fill="${c}">
         <path d="M50 48 C38 22 40 6 50 10 C60 6 62 22 50 48Z"/>
         <path d="M50 48 C38 22 40 6 50 10 C60 6 62 22 50 48Z" transform="rotate(72 50 50)"/>
         <path d="M50 48 C38 22 40 6 50 10 C60 6 62 22 50 48Z" transform="rotate(144 50 50)"/>
         <path d="M50 48 C38 22 40 6 50 10 C60 6 62 22 50 48Z" transform="rotate(216 50 50)"/>
         <path d="M50 48 C38 22 40 6 50 10 C60 6 62 22 50 48Z" transform="rotate(288 50 50)"/>
       </g>
       <circle cx="50" cy="50" r="9" fill="#FEF08A"/>`,
  },
  {
    id: 'nature-tulip',
    name: 'Tulip',
    category: 'nature',
    defaultColor: '#E15A64',
    defaultWidth: 96,
    aspect: 1.35,
    tintable: true,
    viewBox: '0 0 80 108',
    renderSvg: (c) =>
      `<path d="M40 54 V100 M40 82 Q16 78 14 58 Q30 62 40 82 M40 84 Q64 80 66 60 Q50 64 40 84" fill="#6E8F6A" stroke="#6E8F6A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
       <path d="M18 36 C18 54 30 60 40 60 C50 60 62 54 62 36 L58 14 L48 28 L40 12 L32 28 L22 14 Z" fill="${c}"/>`,
  },
  {
    id: 'nature-leaf',
    name: 'Olive Branch',
    category: 'nature',
    defaultColor: '#8CA382',
    defaultWidth: 160,
    aspect: 0.72,
    tintable: true,
    viewBox: '0 0 160 116',
    renderSvg: (c) =>
      `<path d="M16 98 Q78 62 144 20" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>
       <g fill="${c}">
         <ellipse cx="46" cy="70" rx="14" ry="7" transform="rotate(-55 46 70)"/>
         <ellipse cx="62" cy="84" rx="14" ry="7" transform="rotate(14 62 84)"/>
         <ellipse cx="82" cy="48" rx="14" ry="7" transform="rotate(-58 82 48)"/>
         <ellipse cx="100" cy="62" rx="14" ry="7" transform="rotate(8 100 62)"/>
         <ellipse cx="118" cy="30" rx="12" ry="6" transform="rotate(-48 118 30)"/>
         <ellipse cx="136" cy="22" rx="10" ry="5" transform="rotate(-24 136 22)"/>
       </g>`,
  },
  {
    id: 'nature-butterfly',
    name: 'Butterfly',
    category: 'nature',
    defaultColor: '#F6E08B',
    defaultWidth: 132,
    aspect: 0.8,
    tintable: true,
    viewBox: '0 0 120 96',
    renderSvg: (c) =>
      `<path d="M60 44 C36 8 6 12 10 38 C13 56 36 58 58 52 Z" fill="${c}"/>
       <path d="M60 44 C84 8 114 12 110 38 C107 56 84 58 62 52 Z" fill="${c}"/>
       <path d="M58 54 C36 56 18 70 28 84 C38 96 54 78 59 60 Z" fill="${c}" fill-opacity="0.82"/>
       <path d="M62 54 C84 56 102 70 92 84 C82 96 66 78 61 60 Z" fill="${c}" fill-opacity="0.82"/>
       <line x1="60" y1="26" x2="60" y2="74" stroke="#18181B" stroke-width="3.5" stroke-linecap="round"/>`,
  },
  {
    id: 'nature-rainbow',
    name: 'Rainbow Arch',
    category: 'nature',
    defaultColor: '#E15A64',
    defaultWidth: 165,
    aspect: 0.58,
    tintable: false,
    viewBox: '0 0 160 92',
    renderSvg: () =>
      `<path d="M16 84 A64 64 0 0 1 144 84" fill="none" stroke="#E15A64" stroke-width="11" stroke-linecap="round"/>
       <path d="M30 84 A50 50 0 0 1 130 84" fill="none" stroke="#F5B041" stroke-width="11" stroke-linecap="round"/>
       <path d="M44 84 A36 36 0 0 1 116 84" fill="none" stroke="#82B366" stroke-width="11" stroke-linecap="round"/>
       <path d="M58 84 A22 22 0 0 1 102 84" fill="none" stroke="#60A5FA" stroke-width="11" stroke-linecap="round"/>`,
  },
  {
    id: 'nature-wave',
    name: 'Ocean Wave',
    category: 'nature',
    defaultColor: '#60A5FA',
    defaultWidth: 165,
    aspect: 0.44,
    tintable: true,
    viewBox: '0 0 160 70',
    renderSvg: (c) =>
      `<path d="M8 42 Q28 16 48 42 T88 42 T128 42 T154 34" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>
       <path d="M18 58 Q38 36 58 58 T98 58 T138 58" fill="none" stroke="${c}" stroke-opacity="0.6" stroke-width="5" stroke-linecap="round"/>`,
  },
  {
    id: 'nature-mountain',
    name: 'Mountains',
    category: 'nature',
    defaultColor: '#FFFFFF',
    defaultWidth: 170,
    aspect: 0.56,
    tintable: true,
    viewBox: '0 0 160 90',
    renderSvg: (c) =>
      `<polygon points="10,80 56,16 96,80" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
       <polygon points="62,80 104,28 150,80" fill="${c}" fill-opacity="0.22" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
       <circle cx="126" cy="20" r="10" fill="${c}"/>`,
  },
  {
    id: 'nature-mushroom',
    name: 'Mushroom',
    category: 'nature',
    defaultColor: '#D96B52',
    defaultWidth: 108,
    aspect: 1.05,
    tintable: true,
    viewBox: '0 0 100 105',
    renderSvg: (c) =>
      `<path d="M36 56 L32 94 Q50 100 68 94 L64 56 Z" fill="#F6F3EE"/>
       <path d="M10 56 C10 18 90 18 90 56 Z" fill="${c}"/>
       <circle cx="34" cy="40" r="6" fill="#F6F3EE"/>
       <circle cx="62" cy="34" r="5" fill="#F6F3EE"/>
       <circle cx="72" cy="48" r="4" fill="#F6F3EE"/>`,
  },

  // ============ TRAVEL (8) ============
  {
    id: 'mood-camera',
    name: 'Camera',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 128,
    aspect: 0.78,
    tintable: true,
    viewBox: '0 0 120 94',
    renderSvg: (c) =>
      `<path d="M16 24 H36 L44 12 H76 L84 24 H104 A10 10 0 0 1 114 34 V78 A10 10 0 0 1 104 88 H16 A10 10 0 0 1 6 78 V34 A10 10 0 0 1 16 24Z" fill="none" stroke="${c}" stroke-width="5.5" stroke-linejoin="round"/>
       <circle cx="60" cy="56" r="19" fill="none" stroke="${c}" stroke-width="5.5"/>
       <circle cx="94" cy="38" r="4" fill="${c}"/>`,
  },
  {
    id: 'mood-compass',
    name: 'Compass',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<circle cx="50" cy="50" r="42" fill="none" stroke="${c}" stroke-width="4.5"/>
       <polygon points="50,18 60,50 50,82 40,50" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round"/>
       <polygon points="50,18 60,50 50,50" fill="${c}"/>
       <circle cx="50" cy="50" r="4" fill="${c}"/>`,
  },
  {
    id: 'travel-plane',
    name: 'Airplane',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 138,
    aspect: 0.85,
    tintable: true,
    viewBox: '0 0 120 102',
    renderSvg: (c) =>
      `<path d="M108 14 L64 46 L22 30 L12 38 L44 58 L28 74 L14 70 L8 76 L26 84 L34 100 L40 94 L36 80 L54 64 L74 96 L82 86 L66 44 L108 14Z" fill="${c}"/>`,
  },
  {
    id: 'travel-pin',
    name: 'Location Pin',
    category: 'travel',
    defaultColor: '#E15A64',
    defaultWidth: 96,
    aspect: 1.25,
    tintable: true,
    viewBox: '0 0 80 100',
    renderSvg: (c) =>
      `<path d="M40 6 C21 6 8 20 8 38 C8 62 40 94 40 94 C40 94 72 62 72 38 C72 20 59 6 40 6Z" fill="${c}"/>
       <circle cx="40" cy="38" r="13" fill="#FFFFFF"/>`,
  },
  {
    id: 'travel-globe',
    name: 'Globe',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="4.5"/>
       <ellipse cx="50" cy="50" rx="18" ry="40" fill="none" stroke="${c}" stroke-width="3.5"/>
       <line x1="12" y1="50" x2="88" y2="50" stroke="${c}" stroke-width="3.5"/>
       <line x1="18" y1="30" x2="82" y2="30" stroke="${c}" stroke-width="3"/>
       <line x1="18" y1="70" x2="82" y2="70" stroke="${c}" stroke-width="3"/>`,
  },
  {
    id: 'travel-passport',
    name: 'Passport Seal',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 175,
    aspect: 0.62,
    tintable: true,
    viewBox: '0 0 180 112',
    renderSvg: (c) =>
      `<rect x="6" y="6" width="168" height="100" rx="16" fill="none" stroke="${c}" stroke-width="3.5" stroke-dasharray="10 5"/>
       <text x="90" y="40" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-size="12" letter-spacing="3">DEPARTED</text>
       <text x="90" y="72" text-anchor="middle" fill="${c}" font-family="Bebas Neue, sans-serif" font-size="32" letter-spacing="4">DEC 2026</text>
       <text x="90" y="92" text-anchor="middle" fill="${c}" font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing="2">★ BON VOYAGE ★</text>`,
  },
  {
    id: 'travel-sailboat',
    name: 'Sailboat',
    category: 'travel',
    defaultColor: '#FFFFFF',
    defaultWidth: 128,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<polygon points="48,14 48,68 18,68" fill="${c}"/>
       <polygon points="54,28 54,68 82,68" fill="${c}" fill-opacity="0.72"/>
       <path d="M12 74 H88 L76 88 H24 Z" fill="${c}"/>`,
  },
  {
    id: 'travel-suitcase',
    name: 'Suitcase',
    category: 'travel',
    defaultColor: '#D4A574',
    defaultWidth: 132,
    aspect: 0.85,
    tintable: true,
    viewBox: '0 0 120 102',
    renderSvg: (c) =>
      `<path d="M44 26 V16 A8 8 0 0 1 52 8 H68 A8 8 0 0 1 76 16 V26" fill="none" stroke="${c}" stroke-width="6"/>
       <rect x="10" y="26" width="100" height="68" rx="10" fill="${c}"/>
       <line x1="34" y1="26" x2="34" y2="94" stroke="#18181B" stroke-opacity="0.22" stroke-width="6"/>
       <line x1="86" y1="26" x2="86" y2="94" stroke="#18181B" stroke-opacity="0.22" stroke-width="6"/>`,
  },

  // ============ FUN & LIFESTYLE (10) ============
  {
    id: 'mood-coffee',
    name: 'Coffee Cup',
    category: 'fun',
    defaultColor: '#FFFFFF',
    defaultWidth: 112,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<path d="M22 44 H70 V68 A20 20 0 0 1 50 88 H42 A20 20 0 0 1 22 68 Z" fill="none" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>
       <path d="M70 50 H78 A10 10 0 0 1 78 70 H68" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>
       <path d="M36 30 Q40 20 36 12 M52 30 Q56 20 52 12" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    id: 'mood-bolt',
    name: 'Lightning',
    category: 'fun',
    defaultColor: '#F6E08B',
    defaultWidth: 96,
    aspect: 1.25,
    tintable: true,
    viewBox: '0 0 80 100',
    renderSvg: (c) =>
      `<polygon points="48,4 12,56 38,56 30,96 68,42 42,42" fill="${c}" stroke-linejoin="round"/>`,
  },
  {
    id: 'fun-vinyl',
    name: 'Vinyl Record',
    category: 'fun',
    defaultColor: '#18181B',
    defaultWidth: 132,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<circle cx="50" cy="50" r="46" fill="${c}"/>
       <circle cx="50" cy="50" r="36" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>
       <circle cx="50" cy="50" r="28" fill="none" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5"/>
       <circle cx="50" cy="50" r="18" fill="#E15A64"/>
       <circle cx="50" cy="50" r="4" fill="#FFFFFF"/>`,
  },
  {
    id: 'fun-headphones',
    name: 'Headphones',
    category: 'fun',
    defaultColor: '#FFFFFF',
    defaultWidth: 120,
    aspect: 1,
    tintable: true,
    viewBox: '0 0 100 100',
    renderSvg: (c) =>
      `<path d="M18 58 V46 A32 32 0 0 1 82 46 V58" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/>
       <rect x="12" y="52" width="16" height="32" rx="7" fill="${c}"/>
       <rect x="72" y="52" width="16" height="32" rx="7" fill="${c}"/>`,
  },
  {
    id: 'fun-music',
    name: 'Music Note',
    category: 'fun',
    defaultColor: '#FFFFFF',
    defaultWidth: 108,
    aspect: 1.05,
    tintable: true,
    viewBox: '0 0 100 105',
    renderSvg: (c) =>
      `<path d="M36 74 V22 L82 12 V64" fill="none" stroke="${c}" stroke-width="7" stroke-linejoin="round"/>
       <line x1="36" y1="36" x2="82" y2="26" stroke="${c}" stroke-width="5"/>
       <ellipse cx="26" cy="76" rx="14" ry="10" transform="rotate(-18 26 76)" fill="${c}"/>
       <ellipse cx="72" cy="66" rx="14" ry="10" transform="rotate(-18 72 66)" fill="${c}"/>`,
  },
  {
    id: 'fun-crown',
    name: 'Crown',
    category: 'fun',
    defaultColor: '#F2B84B',
    defaultWidth: 128,
    aspect: 0.72,
    tintable: true,
    viewBox: '0 0 120 86',
    renderSvg: (c) =>
      `<polygon points="12,72 18,22 44,48 60,12 76,48 102,22 108,72" fill="${c}" stroke-linejoin="round"/>
       <circle cx="18" cy="18" r="5" fill="${c}"/>
       <circle cx="60" cy="8" r="6" fill="${c}"/>
       <circle cx="102" cy="18" r="5" fill="${c}"/>`,
  },
  {
    id: 'fun-ticket',
    name: 'Cinema Ticket',
    category: 'fun',
    defaultColor: '#EAE1CC',
    defaultWidth: 185,
    aspect: 0.46,
    tintable: true,
    viewBox: '0 0 190 88',
    renderSvg: (c) =>
      `<path d="M12 8 H178 A8 8 0 0 1 186 16 V32 A12 12 0 0 0 186 56 V72 A8 8 0 0 1 178 80 H12 A8 8 0 0 1 4 72 V56 A12 12 0 0 0 4 32 V16 A8 8 0 0 1 12 8Z" fill="${c}"/>
       <line x1="138" y1="14" x2="138" y2="74" stroke="#18181B" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 4"/>
       <text x="72" y="42" text-anchor="middle" fill="#18181B" font-family="Bebas Neue, sans-serif" font-size="24" letter-spacing="3">ADMIT ONE</text>
       <text x="72" y="61" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="10" letter-spacing="2">NO. 042</text>
       <text x="162" y="48" text-anchor="middle" fill="#18181B" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700">★</text>`,
  },
  {
    id: 'fun-balloon',
    name: 'Balloon',
    category: 'fun',
    defaultColor: '#E15A64',
    defaultWidth: 96,
    aspect: 1.4,
    tintable: true,
    viewBox: '0 0 80 112',
    renderSvg: (c) =>
      `<path d="M40 72 Q34 86 42 98 T38 110" fill="none" stroke="#FFFFFF" stroke-opacity="0.7" stroke-width="2.5" stroke-linecap="round"/>
       <ellipse cx="40" cy="38" rx="28" ry="33" fill="${c}"/>
       <polygon points="36,70 44,70 40,76" fill="${c}"/>
       <ellipse cx="29" cy="26" rx="7" ry="12" transform="rotate(-24 29 26)" fill="#FFFFFF" fill-opacity="0.35"/>`,
  },
  {
    id: 'fun-glasses',
    name: 'Sunglasses',
    category: 'fun',
    defaultColor: '#18181B',
    defaultWidth: 165,
    aspect: 0.42,
    tintable: true,
    viewBox: '0 0 160 68',
    renderSvg: (c) =>
      `<rect x="10" y="14" width="60" height="40" rx="18" fill="${c}"/>
       <rect x="90" y="14" width="60" height="40" rx="18" fill="${c}"/>
       <path d="M68 28 Q80 20 92 28" fill="none" stroke="${c}" stroke-width="7"/>
       <line x1="22" y1="24" x2="38" y2="40" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round"/>
       <line x1="102" y1="24" x2="118" y2="40" stroke="#FFFFFF" stroke-opacity="0.28" stroke-width="4" stroke-linecap="round"/>`,
  },
  {
    id: 'fun-gem',
    name: 'Gem',
    category: 'fun',
    defaultColor: '#7DD3FC',
    defaultWidth: 118,
    aspect: 0.88,
    tintable: true,
    viewBox: '0 0 110 96',
    renderSvg: (c) =>
      `<polygon points="24,10 86,10 104,34 55,88 6,34" fill="${c}"/>
       <polygon points="24,10 55,34 6,34" fill="#FFFFFF" fill-opacity="0.3"/>
       <polygon points="86,10 104,34 55,34" fill="#000000" fill-opacity="0.14"/>
       <polygon points="36,34 74,34 55,88" fill="#FFFFFF" fill-opacity="0.2"/>`,
  },
];

export function getStickerDef(id: string): StickerDefinition | undefined {
  return STICKER_LIBRARY.find((s) => s.id === id);
}

export function buildStickerSvgMarkup(
  def: StickerDefinition,
  color: string
): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${def.viewBox}" width="100%" height="100%">${def.renderSvg(color)}</svg>`;
}

export function buildStickerDataUrl(
  def: StickerDefinition,
  color: string
): string {
  const svg = buildStickerSvgMarkup(def, color);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
