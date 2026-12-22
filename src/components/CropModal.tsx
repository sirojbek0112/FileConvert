import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CropRect, QueueItem } from '../types/converter';

interface CropModalProps {
  item: QueueItem | null;
  defaultRotation: number;
  defaultFlipH: boolean;
  defaultFlipV: boolean;
  onClose: () => void;
  onApply: (
    itemId: string,
    crop: CropRect | null,
    rotation: number,
    flipH: boolean,
    flipV: boolean
  ) => void;
}

type AspectId = 'free' | '1:1' | '4:3' | '16:9' | '3:4' | '3:2';

const ASPECT_OPTIONS: Array<{ id: AspectId; label: string; ratio: number | null }> = [
  { id: 'free', label: 'Erkin', ratio: null },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
  { id: '3:2', label: '3:2', ratio: 3 / 2 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
];

type DragMode = 'move' | 'nw' | 'ne' | 'sw' | 'se';

const MIN_SIZE = 0.08;

export const CropModal: React.FC<CropModalProps> = ({
  item,
  defaultRotation,
  defaultFlipH,
  defaultFlipV,
  onClose,
  onApply,
}) => {
  const [rect, setRect] = useState<CropRect>({ x: 0.08, y: 0.08, width: 0.84, height: 0.84 });
  const [aspectId, setAspectId] = useState<AspectId>('free');
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [imgBox, setImgBox] = useState<{ width: number; height: number }>({ width: 1, height: 1 });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    mode: DragMode;
    startX: number;
    startY: number;
    startRect: CropRect;
    boxW: number;
    boxH: number;
  } | null>(null);

  useEffect(() => {
    if (!item) return;
    setRect(item.customCrop ?? { x: 0, y: 0, width: 1, height: 1 });
    setAspectId('free');
    setRotation(item.customRotation ?? defaultRotation);
    setFlipH(item.customFlipH ?? defaultFlipH);
    setFlipV(item.customFlipV ?? defaultFlipV);
  }, [item, defaultRotation, defaultFlipH, defaultFlipV]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  const activeRatio = ASPECT_OPTIONS.find((a) => a.id === aspectId)?.ratio ?? null;

  const applyAspectPreset = (nextId: AspectId) => {
    setAspectId(nextId);
    const ratio = ASPECT_OPTIONS.find((a) => a.id === nextId)?.ratio ?? null;
    if (!ratio || !item?.width || !item?.height) return;

    const imgRatio = item.width / item.height;
    let w = 0.86;
    let h = (w * imgRatio) / ratio;
    if (h > 0.86) {
      h = 0.86;
      w = (h * ratio) / imgRatio;
    }
    setRect({
      x: (1 - w) / 2,
      y: (1 - h) / 2,
      width: Math.max(MIN_SIZE, Math.min(1, w)),
      height: Math.max(MIN_SIZE, Math.min(1, h)),
    });
  };

  const startDrag = (mode: DragMode, e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const box = containerRef.current?.getBoundingClientRect();
    if (!box || box.width <= 0 || box.height <= 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      startRect: { ...rect },
      boxW: box.width,
      boxH: box.height,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;

    const dx = (e.clientX - drag.startX) / drag.boxW;
    const dy = (e.clientY - drag.startY) / drag.boxH;
    const s = drag.startRect;
    const imgRatio = drag.boxW / drag.boxH;

    if (drag.mode === 'move') {
      const nx = Math.max(0, Math.min(1 - s.width, s.x + dx));
      const ny = Math.max(0, Math.min(1 - s.height, s.y + dy));
      setRect({ ...s, x: nx, y: ny });
      return;
    }

    let left = s.x;
    let top = s.y;
    let right = s.x + s.width;
    let bottom = s.y + s.height;

    if (drag.mode.includes('w')) left = Math.max(0, Math.min(right - MIN_SIZE, s.x + dx));
    if (drag.mode.includes('e')) right = Math.min(1, Math.max(left + MIN_SIZE, s.x + s.width + dx));
    if (drag.mode.includes('n')) top = Math.max(0, Math.min(bottom - MIN_SIZE, s.y + dy));
    if (drag.mode.includes('s')) bottom = Math.min(1, Math.max(top + MIN_SIZE, s.y + s.height + dy));

    if (activeRatio) {
      let w = right - left;
      let h = (w * imgRatio) / activeRatio;
      if (h < MIN_SIZE) {
        h = MIN_SIZE;
        w = (h * activeRatio) / imgRatio;
      }

      if (drag.mode.includes('n')) {
        top = bottom - h;
        if (top < 0) {
          top = 0;
          h = bottom;
          w = (h * activeRatio) / imgRatio;
        }
      } else {
        bottom = top + h;
        if (bottom > 1) {
          bottom = 1;
          h = 1 - top;
          w = (h * activeRatio) / imgRatio;
        }
      }

      if (drag.mode.includes('w')) {
        left = right - w;
        if (left < 0) {
          left = 0;
          w = right;
          h = (w * imgRatio) / activeRatio;
          if (drag.mode.includes('n')) top = bottom - h;
          else bottom = top + h;
        }
      } else {
        right = left + w;
        if (right > 1) {
          right = 1;
          w = 1 - left;
          h = (w * imgRatio) / activeRatio;
          if (drag.mode.includes('n')) top = bottom - h;
          else bottom = top + h;
        }
      }
    }

    setRect({
      x: Math.max(0, left),
      y: Math.max(0, top),
      width: Math.max(MIN_SIZE, Math.min(1 - left, right - left)),
      height: Math.max(MIN_SIZE, Math.min(1 - top, bottom - top)),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const isFullImage =
    rect.x <= 0.002 && rect.y <= 0.002 && rect.width >= 0.996 && rect.height >= 0.996;

  const cropPxW = item?.width ? Math.max(1, Math.round(rect.width * item.width)) : null;
  const cropPxH = item?.height ? Math.max(1, Math.round(rect.height * item.height)) : null;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Rasmni kesish va aylantirish"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div className="min-w-0">
                <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                  Kesish va aylantirish
                </h2>
                <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                  {item.name}
                  {cropPxW && cropPxH ? ` · Tanlangan soha: ${cropPxW} × ${cropPxH} px` : ''}
                  {rotation !== 0 ? ` · ${rotation}°` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Oynani yopish"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Crop canvas stage */}
            <div className="flex flex-1 items-center justify-center overflow-hidden bg-slate-100 p-4 sm:p-6 dark:bg-slate-950">
              <div
                ref={containerRef}
                onPointerMove={handlePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                style={{
                  aspectRatio: `${imgBox.width} / ${imgBox.height}`,
                }}
                className="checkerboard-bg relative max-h-[48vh] max-w-full select-none overflow-hidden rounded-lg shadow-sm touch-none"
              >
                <img
                  src={item.previewUrl}
                  alt={item.name}
                  draggable={false}
                  referrerPolicy="no-referrer"
                  onLoad={(e) => {
                    const el = e.currentTarget;
                    if (el.naturalWidth && el.naturalHeight) {
                      setImgBox({ width: el.naturalWidth, height: el.naturalHeight });
                    }
                  }}
                  className="pointer-events-none block h-full w-full object-contain"
                />

                {/* 4 translucent scrim strips */}
                <div
                  style={{ top: 0, left: 0, right: 0, height: `${rect.y * 100}%` }}
                  className="pointer-events-none absolute bg-slate-950/55"
                />
                <div
                  style={{
                    top: `${(rect.y + rect.height) * 100}%`,
                    left: 0,
                    right: 0,
                    bottom: 0,
                  }}
                  className="pointer-events-none absolute bg-slate-950/55"
                />
                <div
                  style={{
                    top: `${rect.y * 100}%`,
                    left: 0,
                    width: `${rect.x * 100}%`,
                    height: `${rect.height * 100}%`,
                  }}
                  className="pointer-events-none absolute bg-slate-950/55"
                />
                <div
                  style={{
                    top: `${rect.y * 100}%`,
                    left: `${(rect.x + rect.width) * 100}%`,
                    right: 0,
                    height: `${rect.height * 100}%`,
                  }}
                  className="pointer-events-none absolute bg-slate-950/55"
                />

                {/* Active crop selection */}
                <div
                  onPointerDown={(e) => startDrag('move', e)}
                  style={{
                    left: `${rect.x * 100}%`,
                    top: `${rect.y * 100}%`,
                    width: `${rect.width * 100}%`,
                    height: `${rect.height * 100}%`,
                  }}
                  className="absolute cursor-move border-2 border-white shadow-[0_0_0_1px_rgba(124,58,237,0.85)]"
                >
                  {/* Rule of thirds grid */}
                  <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                    <div className="border-r border-b border-white/30" />
                    <div className="border-r border-b border-white/30" />
                    <div className="border-b border-white/30" />
                    <div className="border-r border-b border-white/30" />
                    <div className="border-r border-b border-white/30" />
                    <div className="border-b border-white/30" />
                    <div className="border-r border-white/30" />
                    <div className="border-r border-white/30" />
                    <div />
                  </div>

                  {/* Corner handles */}
                  {(['nw', 'ne', 'sw', 'se'] as const).map((corner) => {
                    const posClass =
                      corner === 'nw'
                        ? '-top-2 -left-2 cursor-nwse-resize'
                        : corner === 'ne'
                          ? '-top-2 -right-2 cursor-nesw-resize'
                          : corner === 'sw'
                            ? '-bottom-2 -left-2 cursor-nesw-resize'
                            : '-right-2 -bottom-2 cursor-nwse-resize';
                    return (
                      <div
                        key={corner}
                        onPointerDown={(e) => startDrag(corner, e)}
                        className={`absolute h-4 w-4 rounded-sm border-2 border-violet-600 bg-white shadow ${posClass}`}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Controls bar */}
            <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Aspect ratio */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                    Nisbat:
                  </span>
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => applyAspectPreset(opt.id)}
                      className={`h-8 cursor-pointer whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-colors ${
                        aspectId === opt.id
                          ? 'bg-violet-600 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Rotation & flip */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                    title="Chapga 90°"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>-90°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    title="O‘ngga 90°"
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>+90°</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={flipH}
                    onClick={() => setFlipH((v) => !v)}
                    title="Gorizontal aks"
                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border ${
                      flipH
                        ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/50 dark:text-violet-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-pressed={flipV}
                    onClick={() => setFlipV((v) => !v)}
                    title="Vertikal aks"
                    className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border ${
                      flipV
                        ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/50 dark:text-violet-300'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setRect({ x: 0, y: 0, width: 1, height: 1 });
                    setAspectId('free');
                    setRotation(0);
                    setFlipH(false);
                    setFlipV(false);
                  }}
                  className="h-9 cursor-pointer rounded-lg px-3 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  To‘liq rasmni tiklash
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-10 cursor-pointer whitespace-nowrap rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Bekor qilish
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onApply(item.id, isFullImage ? null : rect, rotation, flipH, flipV)
                    }
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white transition-all hover:bg-violet-700 active:scale-[0.97]"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Qo‘llash</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
