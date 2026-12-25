/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { CollageCanvas } from './components/CollageCanvas';
import { ExportModal } from './components/ExportModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_EFFECTS,
  DEFAULT_STYLE,
  DEFAULT_TRANSFORM,
  getAspectDimensions,
  SAMPLE_PHOTOS,
} from './data/presets';
import { getTemplateById } from './data/templates';
import {
  CollageCellState,
  CollageEffects,
  CollagePhoto,
  CollageSnapshot,
  CollageStyle,
  NormalizedSlot,
  SidebarTab,
  StickerDefinition,
  StickerOverlay,
  TextOverlay,
} from './types/collage';
import {
  extractHarmonyPalette,
  HarmonyPalette,
  sortPhotoIdsByColor,
} from './utils/colorPalette';
import { extractExifFromFile } from './utils/exifReader';
import { buildZeroCropSlots } from './utils/smartGrid';

const INITIAL_TEMPLATE_ID = 'six-feature';
const MAX_HISTORY = 40;

function buildInitialCells(
  templateId: string,
  photos: CollagePhoto[],
  previous?: Record<string, CollageCellState>
): Record<string, CollageCellState> {
  const template = getTemplateById(templateId);
  const next: Record<string, CollageCellState> = {};
  const previousPhotoIds = previous
    ? Object.values(previous)
        .map((c) => c.photoId)
        .filter((id): id is string => Boolean(id))
    : [];

  template.slots.forEach((slot, idx) => {
    const prevCell = previous?.[slot.id];
    const fallbackPhotoId =
      prevCell?.photoId ??
      previousPhotoIds[idx] ??
      photos[idx % Math.max(1, photos.length)]?.id ??
      null;

    next[slot.id] = {
      slotId: slot.id,
      photoId: prevCell ? prevCell.photoId : fallbackPhotoId,
      transform: prevCell ? { ...prevCell.transform } : { ...DEFAULT_TRANSFORM },
      adjustments: prevCell ? { ...prevCell.adjustments } : { ...DEFAULT_ADJUSTMENTS },
    };
  });

  if (photos.length > 0 && !previous) {
    template.slots.forEach((slot, idx) => {
      if (!next[slot.id].photoId) {
        next[slot.id].photoId = photos[idx % photos.length].id;
      }
    });
  }

  return next;
}

function createInitialSnapshot(): CollageSnapshot {
  const initialStyle: CollageStyle = {
    ...DEFAULT_STYLE,
    aspectRatio: '1:1',
    margin: 36,
    gap: 18,
    radius: 8,
    backgroundColor: '#F6F3EE',
    effects: { ...DEFAULT_EFFECTS },
  };
  return {
    templateId: INITIAL_TEMPLATE_ID,
    customSlots: null,
    cells: buildInitialCells(INITIAL_TEMPLATE_ID, SAMPLE_PHOTOS),
    style: initialStyle,
    stickers: [],
    textOverlays: [],
  };
}

function getActiveSlotsForSnapshot(snap: CollageSnapshot): NormalizedSlot[] {
  return snap.customSlots && snap.customSlots.length > 0
    ? snap.customSlots
    : getTemplateById(snap.templateId).slots;
}

async function readFileAsPhoto(
  file: File,
  fallbackName = 'Uploaded photo'
): Promise<CollagePhoto> {
  const exifPromise = extractExifFromFile(file).catch(() => undefined);
  const photo = await new Promise<CollagePhoto>((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name ? file.name.replace(/\.[^/.]+$/, '') : fallbackName,
        src: objectUrl,
        width: img.naturalWidth || 1000,
        height: img.naturalHeight || 1000,
        isSample: false,
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not read ${file.name}`));
    };
    img.src = objectUrl;
  });
  const exif = await exifPromise;
  return exif ? { ...photo, exif } : photo;
}

function cloneSnapshot(snap: CollageSnapshot): CollageSnapshot {
  const cellsCopy: Record<string, CollageCellState> = {};
  for (const [k, v] of Object.entries(snap.cells)) {
    cellsCopy[k] = {
      slotId: v.slotId,
      photoId: v.photoId,
      transform: { ...v.transform },
      adjustments: { ...v.adjustments },
    };
  }
  return {
    templateId: snap.templateId,
    customSlots: snap.customSlots ? snap.customSlots.map((s) => ({ ...s })) : null,
    cells: cellsCopy,
    style: {
      ...snap.style,
      gradient: { ...snap.style.gradient },
      effects: { ...snap.style.effects },
    },
    stickers: snap.stickers.map((s) => ({ ...s })),
    textOverlays: snap.textOverlays.map((t) => ({ ...t })),
  };
}

export default function App() {
  const [photos, setPhotos] = useState<CollagePhoto[]>(SAMPLE_PHOTOS);
  const [snapshot, setSnapshot] = useState<CollageSnapshot>(createInitialSnapshot);
  const [harmonyPalette, setHarmonyPalette] = useState<HarmonyPalette | null>(null);
  const [isAnalyzingColors, setIsAnalyzingColors] = useState(false);
  const [activeTab, setActiveTab] = useState<SidebarTab>('photos');
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [selectedTextId, setSelectedTextId] = useState<string | null>(null);
  const [swapSourceSlotId, setSwapSourceSlotId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const globalUploadRef = useRef<HTMLInputElement>(null);
  const uploadTargetSlotRef = useRef<string | null>(null);

  const historyRef = useRef<{ past: CollageSnapshot[]; future: CollageSnapshot[] }>({
    past: [],
    future: [],
  });
  const [historyCounts, setHistoryCounts] = useState({ past: 0, future: 0 });
  const latestSnapshotRef = useRef<CollageSnapshot>(snapshot);
  latestSnapshotRef.current = snapshot;
  const toastTimerRef = useRef<number | null>(null);
  const pendingDragBaseRef = useRef<CollageSnapshot | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const syncHistoryCounts = useCallback(() => {
    setHistoryCounts({
      past: historyRef.current.past.length,
      future: historyRef.current.future.length,
    });
  }, []);

  const commitSnapshot = useCallback(
    (updater: (prev: CollageSnapshot) => CollageSnapshot) => {
      const prev = latestSnapshotRef.current;
      const next = updater(prev);
      historyRef.current.past.push(cloneSnapshot(prev));
      if (historyRef.current.past.length > MAX_HISTORY) {
        historyRef.current.past.shift();
      }
      historyRef.current.future = [];
      syncHistoryCounts();
      setSnapshot(next);
    },
    [syncHistoryCounts]
  );

  const mutateWithOptionalCommit = useCallback(
    (updater: (prev: CollageSnapshot) => CollageSnapshot, commitHistory = true) => {
      if (!commitHistory) {
        if (!pendingDragBaseRef.current) {
          pendingDragBaseRef.current = cloneSnapshot(latestSnapshotRef.current);
        }
        setSnapshot(updater);
        return;
      }

      const base = pendingDragBaseRef.current || cloneSnapshot(latestSnapshotRef.current);
      pendingDragBaseRef.current = null;
      historyRef.current.past.push(base);
      if (historyRef.current.past.length > MAX_HISTORY) {
        historyRef.current.past.shift();
      }
      historyRef.current.future = [];
      syncHistoryCounts();
      setSnapshot(updater);
    },
    [syncHistoryCounts]
  );

  const handleUndo = useCallback(() => {
    const past = historyRef.current.past;
    if (past.length === 0) return;
    const prevSnap = past.pop()!;
    historyRef.current.future.push(cloneSnapshot(latestSnapshotRef.current));
    syncHistoryCounts();
    setSnapshot(prevSnap);
  }, [syncHistoryCounts]);

  const handleRedo = useCallback(() => {
    const future = historyRef.current.future;
    if (future.length === 0) return;
    const nextSnap = future.pop()!;
    historyRef.current.past.push(cloneSnapshot(latestSnapshotRef.current));
    syncHistoryCounts();
    setSnapshot(nextSnap);
  }, [syncHistoryCounts]);

  const handleSelectTemplate = useCallback(
    (templateId: string) => {
      setSwapSourceSlotId(null);
      setSelectedSlotId(null);
      commitSnapshot((prev) => ({
        ...prev,
        templateId,
        customSlots: null,
        cells: buildInitialCells(templateId, photos, prev.cells),
      }));
    },
    [commitSnapshot, photos]
  );

  const handleApplyZeroCropGrid = useCallback(() => {
    const prev = latestSnapshotRef.current;
    const activeSlots = getActiveSlotsForSnapshot(prev);
    const photoMap = new Map(photos.map((p) => [p.id, p]));
    const filledPhotos: CollagePhoto[] = [];
    const seen = new Set<string>();
    for (const slot of activeSlots) {
      const pid = prev.cells[slot.id]?.photoId;
      const photo = pid ? photoMap.get(pid) : undefined;
      if (photo && !seen.has(photo.id)) {
        seen.add(photo.id);
        filledPhotos.push(photo);
      }
    }
    const sourcePhotos =
      filledPhotos.length >= 2 ? filledPhotos : photos.slice(0, Math.min(9, photos.length));
    if (sourcePhotos.length === 0) {
      showToast('Upload at least one photo to build a Zero-Crop grid.');
      return;
    }

    const ratio = getAspectDimensions(prev.style.aspectRatio);
    const customSlots = buildZeroCropSlots(sourcePhotos, ratio.width, ratio.height);
    const nextCells: Record<string, CollageCellState> = {};
    customSlots.forEach((slot, idx) => {
      const photo = sourcePhotos[idx];
      nextCells[slot.id] = {
        slotId: slot.id,
        photoId: photo ? photo.id : null,
        transform: { ...DEFAULT_TRANSFORM },
        adjustments: { ...DEFAULT_ADJUSTMENTS },
      };
    });

    setSwapSourceSlotId(null);
    setSelectedSlotId(null);
    commitSnapshot((current) => ({
      ...current,
      customSlots,
      cells: nextCells,
    }));
    showToast(`Built Zero-Crop grid for ${sourcePhotos.length} photos`);
  }, [commitSnapshot, photos, showToast]);

  const handleExtractHarmony = useCallback(async () => {
    if (photos.length === 0) {
      showToast('Add photos first to extract a color palette.');
      return;
    }
    setIsAnalyzingColors(true);
    try {
      const palette = await extractHarmonyPalette(photos);
      if (!palette) {
        showToast('Could not analyze photo colors.');
        return;
      }
      setHarmonyPalette(palette);
      commitSnapshot((prev) => ({
        ...prev,
        style: {
          ...prev.style,
          backgroundMode: 'solid',
          backgroundColor: palette.recommendedBg,
        },
        textOverlays: prev.textOverlays.map((ov) =>
          ov.backdrop === 'none' ? { ...ov, color: palette.recommendedTextColor } : ov
        ),
      }));
      showToast('Applied Auto-Harmony palette');
    } finally {
      setIsAnalyzingColors(false);
    }
  }, [commitSnapshot, photos, showToast]);

  const handleApplyHarmonyColor = useCallback(
    (color: string) => {
      commitSnapshot((prev) => ({
        ...prev,
        style: { ...prev.style, backgroundMode: 'solid', backgroundColor: color },
      }));
    },
    [commitSnapshot]
  );

  const handleApplyHarmonyGradient = useCallback(() => {
    if (!harmonyPalette) return;
    commitSnapshot((prev) => ({
      ...prev,
      style: {
        ...prev.style,
        backgroundMode: 'gradient',
        gradient: {
          id: 'harmony-auto',
          name: 'Harmony',
          from: harmonyPalette.recommendedGradient.from,
          to: harmonyPalette.recommendedGradient.to,
          angle: harmonyPalette.recommendedGradient.angle,
        },
      },
    }));
    showToast('Applied Auto-Harmony gradient');
  }, [commitSnapshot, harmonyPalette, showToast]);

  const handleSortByColor = useCallback(
    async (mode: 'light-dark' | 'dark-light' | 'warm-cool') => {
      if (photos.length < 2) return;
      setIsAnalyzingColors(true);
      try {
        const sortedIds = await sortPhotoIdsByColor(photos, mode);
        const photoMap = new Map(photos.map((p) => [p.id, p]));
        const nextPhotos = sortedIds
          .map((id) => photoMap.get(id))
          .filter((p): p is CollagePhoto => Boolean(p));
        setPhotos(nextPhotos);

        commitSnapshot((prev) => {
          const activeSlots = getActiveSlotsForSnapshot(prev);
          const nextCells: Record<string, CollageCellState> = { ...prev.cells };
          activeSlots.forEach((slot, idx) => {
            const pid = sortedIds[idx % sortedIds.length];
            if (nextCells[slot.id] && pid) {
              nextCells[slot.id] = {
                ...nextCells[slot.id],
                photoId: pid,
                transform: { ...DEFAULT_TRANSFORM },
              };
            }
          });
          return { ...prev, cells: nextCells };
        });
        const labels = {
          'light-dark': 'Light → Dark',
          'dark-light': 'Dark → Light',
          'warm-cool': 'Warm → Cool',
        };
        showToast(`Sorted collage ${labels[mode]}`);
      } finally {
        setIsAnalyzingColors(false);
      }
    },
    [commitSnapshot, photos, showToast]
  );

  const handleUploadFiles = useCallback(
    async (files: FileList | File[], targetSlotId: string | null = null) => {
      const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (imageFiles.length === 0) {
        showToast('Please select image files (JPG, PNG, or WebP).');
        return;
      }

      const loaded: CollagePhoto[] = [];
      for (const file of imageFiles) {
        try {
          loaded.push(await readFileAsPhoto(file));
        } catch {
          // skip unreadable file
        }
      }
      if (loaded.length === 0) {
        showToast('Could not load selected images.');
        return;
      }

      setPhotos((prev) => [...loaded, ...prev]);

      commitSnapshot((prev) => {
        const activeSlots = getActiveSlotsForSnapshot(prev);
        const nextCells: Record<string, CollageCellState> = {};
        for (const [k, v] of Object.entries(prev.cells)) {
          nextCells[k] = {
            ...v,
            transform: { ...v.transform },
            adjustments: { ...v.adjustments },
          };
        }

        if (targetSlotId && nextCells[targetSlotId]) {
          nextCells[targetSlotId] = {
            slotId: targetSlotId,
            photoId: loaded[0].id,
            transform: { ...DEFAULT_TRANSFORM },
            adjustments: { ...DEFAULT_ADJUSTMENTS },
          };
          if (loaded.length > 1) {
            let extraIdx = 1;
            for (const slot of activeSlots) {
              if (extraIdx >= loaded.length) break;
              if (slot.id !== targetSlotId && !nextCells[slot.id]?.photoId) {
                nextCells[slot.id].photoId = loaded[extraIdx].id;
                extraIdx++;
              }
            }
          }
        } else {
          const emptySlots = activeSlots.filter((s) => !nextCells[s.id]?.photoId);
          loaded.forEach((photo, idx) => {
            const destSlot = emptySlots[idx] || activeSlots[idx % activeSlots.length];
            if (destSlot && nextCells[destSlot.id]) {
              nextCells[destSlot.id] = {
                slotId: destSlot.id,
                photoId: photo.id,
                transform: { ...DEFAULT_TRANSFORM },
                adjustments: { ...DEFAULT_ADJUSTMENTS },
              };
            }
          });
        }

        return { ...prev, cells: nextCells };
      });

      showToast(
        loaded.length === 1
          ? `Added "${loaded[0].name}"`
          : `Added ${loaded.length} photos`
      );
    },
    [commitSnapshot, showToast]
  );

  const handleTriggerUploadPicker = useCallback((slotId: string | null) => {
    uploadTargetSlotRef.current = slotId;
    globalUploadRef.current?.click();
  }, []);

  const handleClearSamplePhotos = useCallback(() => {
    const sampleIds = new Set(photos.filter((p) => p.isSample).map((p) => p.id));
    setPhotos((prev) => prev.filter((p) => !p.isSample));
    commitSnapshot((prev) => {
      const nextCells: Record<string, CollageCellState> = {};
      for (const [k, v] of Object.entries(prev.cells)) {
        nextCells[k] =
          v.photoId && sampleIds.has(v.photoId)
            ? { ...v, photoId: null, transform: { ...DEFAULT_TRANSFORM } }
            : v;
      }
      return { ...prev, cells: nextCells };
    });
    showToast('Removed sample photos');
  }, [commitSnapshot, photos, showToast]);

  const handleClearAllSlots = useCallback(() => {
    commitSnapshot((prev) => {
      const nextCells: Record<string, CollageCellState> = {};
      for (const [k, v] of Object.entries(prev.cells)) {
        nextCells[k] = { ...v, photoId: null, transform: { ...DEFAULT_TRANSFORM } };
      }
      return { ...prev, cells: nextCells };
    });
    showToast('Cleared canvas slots');
  }, [commitSnapshot, showToast]);

  const handleAssignPhotoToSlot = useCallback(
    (photoId: string) => {
      commitSnapshot((prev) => {
        const activeSlots = getActiveSlotsForSnapshot(prev);
        const target =
          (selectedSlotId && prev.cells[selectedSlotId] ? selectedSlotId : null) ||
          activeSlots.find((s) => !prev.cells[s.id]?.photoId)?.id ||
          activeSlots[0]?.id;

        if (!target) return prev;
        return {
          ...prev,
          cells: {
            ...prev.cells,
            [target]: {
              slotId: target,
              photoId,
              transform: { ...DEFAULT_TRANSFORM },
              adjustments: prev.cells[target]?.adjustments || { ...DEFAULT_ADJUSTMENTS },
            },
          },
        };
      });
    },
    [commitSnapshot, selectedSlotId]
  );

  const handleDropPhotoOnSlot = useCallback(
    (slotId: string, photoId: string) => {
      commitSnapshot((prev) => ({
        ...prev,
        cells: {
          ...prev.cells,
          [slotId]: {
            slotId,
            photoId,
            transform: { ...DEFAULT_TRANSFORM },
            adjustments: prev.cells[slotId]?.adjustments || { ...DEFAULT_ADJUSTMENTS },
          },
        },
      }));
    },
    [commitSnapshot]
  );

  const handleDeletePhoto = useCallback(
    (photoId: string) => {
      const target = photos.find((p) => p.id === photoId);
      if (target && !target.isSample && target.src.startsWith('blob:')) {
        URL.revokeObjectURL(target.src);
      }
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      commitSnapshot((prev) => {
        const nextCells: Record<string, CollageCellState> = {};
        for (const [k, v] of Object.entries(prev.cells)) {
          nextCells[k] = v.photoId === photoId ? { ...v, photoId: null } : v;
        }
        return { ...prev, cells: nextCells };
      });
    },
    [commitSnapshot, photos]
  );

  const handleSwapSlots = useCallback(
    (slotA: string, slotB: string) => {
      commitSnapshot((prev) => {
        const cellA = prev.cells[slotA];
        const cellB = prev.cells[slotB];
        if (!cellA || !cellB) return prev;
        return {
          ...prev,
          cells: {
            ...prev.cells,
            [slotA]: { ...cellA, photoId: cellB.photoId, transform: { ...DEFAULT_TRANSFORM } },
            [slotB]: { ...cellB, photoId: cellA.photoId, transform: { ...DEFAULT_TRANSFORM } },
          },
        };
      });
      showToast('Swapped photos');
    },
    [commitSnapshot, showToast]
  );

  const handleClearSlot = useCallback(
    (slotId: string) => {
      commitSnapshot((prev) => {
        const cell = prev.cells[slotId];
        if (!cell) return prev;
        return {
          ...prev,
          cells: {
            ...prev.cells,
            [slotId]: { ...cell, photoId: null, transform: { ...DEFAULT_TRANSFORM } },
          },
        };
      });
    },
    [commitSnapshot]
  );

  const handleShuffle = useCallback(() => {
    commitSnapshot((prev) => {
      const activeSlots = getActiveSlotsForSnapshot(prev);
      const activeIds = activeSlots.map((s) => prev.cells[s.id]?.photoId ?? null);
      const filled = activeIds.filter((id): id is string => Boolean(id));
      if (filled.length < 2) return prev;

      const shuffled = [...filled];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      if (shuffled.every((id, i) => id === filled[i]) && shuffled.length >= 2) {
        [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
      }

      const nextCells: Record<string, CollageCellState> = { ...prev.cells };
      let idx = 0;
      for (const slot of activeSlots) {
        if (nextCells[slot.id]?.photoId) {
          nextCells[slot.id] = {
            ...nextCells[slot.id],
            photoId: shuffled[idx++],
            transform: { ...DEFAULT_TRANSFORM },
          };
        }
      }
      return { ...prev, cells: nextCells };
    });
  }, [commitSnapshot]);

  const handleResetAllCrops = useCallback(() => {
    commitSnapshot((prev) => {
      const nextCells: Record<string, CollageCellState> = {};
      for (const [k, v] of Object.entries(prev.cells)) {
        nextCells[k] = { ...v, transform: { ...DEFAULT_TRANSFORM } };
      }
      return { ...prev, cells: nextCells };
    });
    showToast('Reset framing across all slots');
  }, [commitSnapshot, showToast]);

  const handleUpdateStyle = useCallback(
    (patch: Partial<CollageStyle>, commitHistory = true) => {
      mutateWithOptionalCommit((prev) => {
        const extra: Partial<CollageStyle> = {};
        if (patch.aspectRatio) {
          if (patch.aspectRatio === '2:1') extra.carouselSlides = 2;
          else if (patch.aspectRatio === '3:1') extra.carouselSlides = 3;
          else if (['4x6', '5x7', '8x10', 'a4'].includes(patch.aspectRatio)) {
            extra.printGuides = true;
          }
        }
        return {
          ...prev,
          style: { ...prev.style, ...extra, ...patch },
        };
      }, commitHistory);
    },
    [mutateWithOptionalCommit]
  );

  const handleUpdateEffects = useCallback(
    (patch: Partial<CollageEffects>, commitHistory = true) => {
      mutateWithOptionalCommit(
        (prev) => ({
          ...prev,
          style: {
            ...prev.style,
            effects: { ...prev.style.effects, ...patch },
          },
        }),
        commitHistory
      );
    },
    [mutateWithOptionalCommit]
  );

  const handleUpdateCellTransform = useCallback(
    (
      slotId: string,
      patch: Partial<CollageCellState['transform']>,
      commitHistory = true
    ) => {
      mutateWithOptionalCommit((prev) => {
        const cell = prev.cells[slotId];
        if (!cell) return prev;
        return {
          ...prev,
          cells: {
            ...prev.cells,
            [slotId]: {
              ...cell,
              transform: { ...cell.transform, ...patch },
            },
          },
        };
      }, commitHistory);
    },
    [mutateWithOptionalCommit]
  );

  const handleUpdateCellAdjustments = useCallback(
    (
      slotId: string,
      patch: Partial<CollageCellState['adjustments']>,
      commitHistory = true
    ) => {
      mutateWithOptionalCommit((prev) => {
        const cell = prev.cells[slotId];
        if (!cell) return prev;
        return {
          ...prev,
          cells: {
            ...prev.cells,
            [slotId]: {
              ...cell,
              adjustments: { ...cell.adjustments, ...patch },
            },
          },
        };
      }, commitHistory);
    },
    [mutateWithOptionalCommit]
  );

  const handleApplyAdjustmentsToAll = useCallback(
    (adj: CollageCellState['adjustments']) => {
      commitSnapshot((prev) => {
        const nextCells: Record<string, CollageCellState> = {};
        for (const [k, v] of Object.entries(prev.cells)) {
          nextCells[k] = { ...v, adjustments: { ...adj } };
        }
        return { ...prev, cells: nextCells };
      });
      showToast('Applied filter to all photos');
    },
    [commitSnapshot, showToast]
  );

  // ============ STICKER HANDLERS ============
  const handleAddSticker = useCallback(
    (def: StickerDefinition) => {
      const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const offset = (latestSnapshotRef.current.stickers.length % 5) * 0.03;
      const newSticker: StickerOverlay = {
        id,
        stickerId: def.id,
        name: def.name,
        x: Math.min(0.85, 0.5 + offset),
        y: Math.min(0.85, 0.5 + offset),
        width: def.defaultWidth,
        aspect: def.aspect,
        rotation: 0,
        opacity: 1,
        color: def.defaultColor,
        flipX: false,
      };
      commitSnapshot((prev) => ({
        ...prev,
        stickers: [...prev.stickers, newSticker],
      }));
      setSelectedSlotId(null);
      setSelectedTextId(null);
      setSelectedStickerId(id);
    },
    [commitSnapshot]
  );

  const handleUploadCustomSticker = useCallback(
    (file: File) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const aspect =
          img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 1;
        const id = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const sticker: StickerOverlay = {
          id,
          stickerId: 'custom',
          customSrc: objectUrl,
          name: file.name.replace(/\.[^/.]+$/, '') || 'Custom Sticker',
          x: 0.5,
          y: 0.5,
          width: 220,
          aspect,
          rotation: 0,
          opacity: 1,
          color: '#FFFFFF',
          flipX: false,
        };
        commitSnapshot((prev) => ({
          ...prev,
          stickers: [...prev.stickers, sticker],
        }));
        setSelectedSlotId(null);
        setSelectedTextId(null);
        setSelectedStickerId(id);
        showToast('Added custom sticker');
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        showToast('Could not read sticker file.');
      };
      img.src = objectUrl;
    },
    [commitSnapshot, showToast]
  );

  const handleUpdateSticker = useCallback(
    (id: string, patch: Partial<StickerOverlay>, commitHistory = true) => {
      mutateWithOptionalCommit(
        (prev) => ({
          ...prev,
          stickers: prev.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }),
        commitHistory
      );
    },
    [mutateWithOptionalCommit]
  );

  const handleReorderSticker = useCallback(
    (id: string, direction: 'up' | 'down') => {
      commitSnapshot((prev) => {
        const idx = prev.stickers.findIndex((s) => s.id === id);
        if (idx === -1) return prev;
        const nextIdx = direction === 'up' ? idx + 1 : idx - 1;
        if (nextIdx < 0 || nextIdx >= prev.stickers.length) return prev;
        const next = [...prev.stickers];
        const [item] = next.splice(idx, 1);
        next.splice(nextIdx, 0, item);
        return { ...prev, stickers: next };
      });
    },
    [commitSnapshot]
  );

  const handleDuplicateSticker = useCallback(
    (id: string) => {
      const target = latestSnapshotRef.current.stickers.find((s) => s.id === id);
      if (!target) return;
      const newId = `stk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const copy: StickerOverlay = {
        ...target,
        id: newId,
        x: Math.min(0.92, target.x + 0.04),
        y: Math.min(0.92, target.y + 0.04),
      };
      commitSnapshot((prev) => ({
        ...prev,
        stickers: [...prev.stickers, copy],
      }));
      setSelectedStickerId(newId);
    },
    [commitSnapshot]
  );

  const handleDeleteSticker = useCallback(
    (id: string) => {
      commitSnapshot((prev) => ({
        ...prev,
        stickers: prev.stickers.filter((s) => s.id !== id),
      }));
      setSelectedStickerId((prev) => (prev === id ? null : prev));
    },
    [commitSnapshot]
  );

  // ============ TEXT HANDLERS ============
  const handleAddText = useCallback(
    (preset: 'title' | 'caption' | 'date') => {
      const id = `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const isDarkBg =
        snapshot.style.backgroundMode === 'solid' &&
        parseInt(snapshot.style.backgroundColor.slice(1, 3) || 'ff', 16) < 90;

      const base: TextOverlay =
        preset === 'title'
          ? {
              id,
              text: 'Coastal Studies',
              x: 0.5,
              y: 0.5,
              fontSize: 72,
              fontFamily: 'editorial',
              fontWeight: 600,
              italic: false,
              color: '#FFFFFF',
              letterSpacing: -1,
              uppercase: false,
              align: 'center',
              backdrop: 'dark',
            }
          : preset === 'caption'
            ? {
                id,
                text: 'Collected frames from the weekend',
                x: 0.5,
                y: 0.94,
                fontSize: 28,
                fontFamily: 'sans',
                fontWeight: 400,
                italic: false,
                color: isDarkBg ? '#F4F4F5' : '#18181B',
                letterSpacing: 1,
                uppercase: false,
                align: 'center',
                backdrop: 'none',
              }
            : {
                id,
                text: 'SUMMER 2026',
                x: 0.85,
                y: 0.92,
                fontSize: 22,
                fontFamily: 'mono',
                fontWeight: 400,
                italic: false,
                color: isDarkBg ? '#E4E4E7' : '#27272A',
                letterSpacing: 16,
                uppercase: true,
                align: 'center',
                backdrop: 'none',
              };

      commitSnapshot((prev) => ({
        ...prev,
        textOverlays: [...prev.textOverlays, base],
      }));
      setSelectedSlotId(null);
      setSelectedStickerId(null);
      setSelectedTextId(id);
    },
    [commitSnapshot, snapshot.style.backgroundColor, snapshot.style.backgroundMode]
  );

  const handleUpdateText = useCallback(
    (id: string, patch: Partial<TextOverlay>, commitHistory = true) => {
      mutateWithOptionalCommit(
        (prev) => ({
          ...prev,
          textOverlays: prev.textOverlays.map((t) =>
            t.id === id ? { ...t, ...patch } : t
          ),
        }),
        commitHistory
      );
    },
    [mutateWithOptionalCommit]
  );

  const handleUpdateTextPosition = useCallback(
    (id: string, x: number, y: number, commitHistory = true) => {
      mutateWithOptionalCommit(
        (prev) => ({
          ...prev,
          textOverlays: prev.textOverlays.map((t) =>
            t.id === id ? { ...t, x, y } : t
          ),
        }),
        commitHistory
      );
    },
    [mutateWithOptionalCommit]
  );

  const handleDuplicateText = useCallback(
    (id: string) => {
      const target = latestSnapshotRef.current.textOverlays.find((t) => t.id === id);
      if (!target) return;
      const newId = `txt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const copy: TextOverlay = {
        ...target,
        id: newId,
        x: Math.min(0.92, target.x + 0.04),
        y: Math.min(0.92, target.y + 0.04),
      };
      commitSnapshot((prev) => ({
        ...prev,
        textOverlays: [...prev.textOverlays, copy],
      }));
      setSelectedTextId(newId);
    },
    [commitSnapshot]
  );

  const handleDeleteText = useCallback(
    (id: string) => {
      commitSnapshot((prev) => ({
        ...prev,
        textOverlays: prev.textOverlays.filter((t) => t.id !== id),
      }));
      setSelectedTextId((prev) => (prev === id ? null : prev));
    },
    [commitSnapshot]
  );

  // Global keyboard shortcuts + clipboard image paste (Ctrl+V)
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        handleUploadFiles(files, selectedSlotId);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (isTyping) return;
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (isTyping) return;
        e.preventDefault();
        handleRedo();
        return;
      }

      if (e.key === 'Escape') {
        setSwapSourceSlotId(null);
        setSelectedSlotId(null);
        setSelectedStickerId(null);
        setSelectedTextId(null);
        return;
      }

      if (isTyping || exportOpen) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedStickerId) {
        e.preventDefault();
        handleDeleteSticker(selectedStickerId);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedTextId) {
        e.preventDefault();
        handleDeleteText(selectedTextId);
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedSlotId) {
        e.preventDefault();
        handleClearSlot(selectedSlotId);
        return;
      }

      if (
        selectedSlotId &&
        ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)
      ) {
        e.preventDefault();
        const step = e.shiftKey ? 5 : 2;
        const cell = latestSnapshotRef.current.cells[selectedSlotId];
        if (!cell) return;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        handleUpdateCellTransform(
          selectedSlotId,
          {
            panX: Math.max(-50, Math.min(50, cell.transform.panX + dx)),
            panY: Math.max(-50, Math.min(50, cell.transform.panY + dy)),
          },
          true
        );
      }
    };

    window.addEventListener('paste', onPaste);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('paste', onPaste);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    exportOpen,
    handleClearSlot,
    handleDeleteSticker,
    handleDeleteText,
    handleRedo,
    handleUndo,
    handleUpdateCellTransform,
    handleUploadFiles,
    selectedSlotId,
    selectedStickerId,
    selectedTextId,
  ]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[#0F0F11] text-[#F4F4F5]">
      {/* Hidden global file picker for toolbar Add Photos, empty slots, and Replace */}
      <input
        ref={globalUploadRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleUploadFiles(e.target.files, uploadTargetSlotRef.current);
            uploadTargetSlotRef.current = null;
            e.target.value = '';
          }
        }}
      />

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenExport={() => setExportOpen(true)}
      />

      <main className="flex-1 flex flex-col-reverse lg:flex-row min-h-0 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          templateId={snapshot.templateId}
          hasCustomSlots={Boolean(snapshot.customSlots && snapshot.customSlots.length > 0)}
          harmonyPalette={harmonyPalette}
          isAnalyzingColors={isAnalyzingColors}
          photos={photos}
          cells={snapshot.cells}
          style={snapshot.style}
          stickers={snapshot.stickers}
          textOverlays={snapshot.textOverlays}
          selectedSlotId={selectedSlotId}
          selectedStickerId={selectedStickerId}
          selectedTextId={selectedTextId}
          onSelectTemplate={handleSelectTemplate}
          onApplyZeroCropGrid={handleApplyZeroCropGrid}
          onExtractHarmony={handleExtractHarmony}
          onApplyHarmonyColor={handleApplyHarmonyColor}
          onApplyHarmonyGradient={handleApplyHarmonyGradient}
          onSortByColor={handleSortByColor}
          onUploadFiles={(files) => handleUploadFiles(files, null)}
          onUploadCustomSticker={handleUploadCustomSticker}
          onClearSamplePhotos={handleClearSamplePhotos}
          onClearAllSlots={handleClearAllSlots}
          onAssignPhotoToSlot={handleAssignPhotoToSlot}
          onDeletePhoto={handleDeletePhoto}
          onUpdateStyle={handleUpdateStyle}
          onUpdateEffects={handleUpdateEffects}
          onUpdateCellTransform={handleUpdateCellTransform}
          onUpdateCellAdjustments={handleUpdateCellAdjustments}
          onApplyAdjustmentsToAll={handleApplyAdjustmentsToAll}
          onAddSticker={handleAddSticker}
          onSelectSticker={(id) => {
            setSelectedSlotId(null);
            setSelectedTextId(null);
            setSelectedStickerId(id);
          }}
          onUpdateSticker={handleUpdateSticker}
          onReorderSticker={handleReorderSticker}
          onDuplicateSticker={handleDuplicateSticker}
          onDeleteSticker={handleDeleteSticker}
          onSelectText={(id) => {
            setSelectedSlotId(null);
            setSelectedStickerId(null);
            setSelectedTextId(id);
          }}
          onAddText={handleAddText}
          onUpdateText={handleUpdateText}
          onDuplicateText={handleDuplicateText}
          onDeleteText={handleDeleteText}
        />

        <CollageCanvas
          templateId={snapshot.templateId}
          customSlots={snapshot.customSlots}
          cells={snapshot.cells}
          photos={photos}
          style={snapshot.style}
          stickers={snapshot.stickers}
          textOverlays={snapshot.textOverlays}
          selectedSlotId={selectedSlotId}
          selectedStickerId={selectedStickerId}
          selectedTextId={selectedTextId}
          swapSourceSlotId={swapSourceSlotId}
          canUndo={historyCounts.past > 0}
          canRedo={historyCounts.future > 0}
          onSelectSlot={(slotId) => {
            setSelectedSlotId(slotId);
            if (slotId) {
              setSelectedStickerId(null);
              setSelectedTextId(null);
            }
          }}
          onSelectSticker={(id) => {
            setSelectedStickerId(id);
            if (id) {
              setSelectedSlotId(null);
              setSelectedTextId(null);
            }
          }}
          onSelectText={(id) => {
            setSelectedTextId(id);
            if (id) {
              setSelectedSlotId(null);
              setSelectedStickerId(null);
            }
          }}
          onStartSwap={setSwapSourceSlotId}
          onSwapSlots={handleSwapSlots}
          onDropPhotoOnSlot={handleDropPhotoOnSlot}
          onUploadFilesToSlot={(slotId, files) => handleUploadFiles(files, slotId)}
          onTriggerUploadPicker={handleTriggerUploadPicker}
          onUpdateCellTransform={handleUpdateCellTransform}
          onClearSlot={handleClearSlot}
          onUpdateSticker={handleUpdateSticker}
          onUpdateTextPosition={handleUpdateTextPosition}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onShuffle={handleShuffle}
          onResetAllCrops={handleResetAllCrops}
          onRequestStickerTab={() => setActiveTab('stickers')}
          onRequestTextTab={() => setActiveTab('text')}
        />
      </main>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        templateId={snapshot.templateId}
        customSlots={snapshot.customSlots}
        cells={snapshot.cells}
        photos={photos}
        style={snapshot.style}
        stickers={snapshot.stickers}
        textOverlays={snapshot.textOverlays}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-3.5 py-2 text-xs font-medium text-[#F4F4F5] bg-[#1F1F26] border border-[#353540] rounded-md shadow-xl pointer-events-none"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
