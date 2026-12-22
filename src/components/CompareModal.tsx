import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Columns2,
  Download,
  MoveHorizontal,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { QueueItem } from '../types/converter';
import { calculateSavings, formatBytes } from '../core/imageEngine';
import { FORMAT_META } from '../core/tools';

interface CompareModalProps {
  item: QueueItem | null;
  onClose: () => void;
  onDownload: (item: QueueItem) => void;
}

export const CompareModal: React.FC<CompareModalProps> = ({ item, onClose, onDownload }) => {
  const [mode, setMode] = useState<'slider' | 'side'>('slider');
  const [position, setPosition] = useState(50);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!item || !item.result) return;
    setPosition(50);
    if (item.width && item.height) {
      const origRatio = item.width / item.height;
      const newRatio = item.result.width / item.result.height;
      setMode(Math.abs(origRatio - newRatio) > 0.08 ? 'side' : 'slider');
    } else {
      setMode('slider');
    }
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, next)));
  };

  return (
    <AnimatePresence>
      {item && item.result && (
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
          aria-label="Natijani taqqoslash"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6 dark:border-slate-800">
              <div className="min-w-0">
                <h2 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                  {item.result.filename}
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {FORMAT_META[item.sourceFormat].label} → {FORMAT_META[item.result.format].label}
                  {item.width && item.height
                    ? ` · ${item.width}×${item.height} → ${item.result.width}×${item.result.height} px`
                    : ''}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setMode('slider')}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      mode === 'slider'
                        ? 'bg-white text-slate-900 dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Slayder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('side')}
                    className={`inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition-colors ${
                      mode === 'side'
                        ? 'bg-white text-slate-900 dark:bg-slate-700 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Yonma-yon</span>
                  </button>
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
            </div>

            {/* Viewport */}
            <div className="flex-1 overflow-auto p-4 sm:p-6">
              {mode === 'slider' ? (
                <div
                  ref={stageRef}
                  onPointerDown={(e) => {
                    draggingRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateFromClientX(e.clientX);
                  }}
                  onPointerMove={(e) => {
                    if (!draggingRef.current) return;
                    updateFromClientX(e.clientX);
                  }}
                  onPointerUp={() => {
                    draggingRef.current = false;
                  }}
                  onPointerCancel={() => {
                    draggingRef.current = false;
                  }}
                  className="checkerboard-bg relative mx-auto flex h-[48vh] max-h-[520px] min-h-[260px] w-full cursor-ew-resize select-none items-center justify-center overflow-hidden rounded-xl border border-slate-200 touch-none dark:border-slate-700"
                >
                  {/* Converted image (full underneath) */}
                  <img
                    src={item.result.url}
                    alt="O‘zgartirilgan rasm"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />

                  {/* Original image (clipped left) */}
                  <img
                    src={item.previewUrl}
                    alt="Asl rasm"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />

                  {/* Divider line + handle */}
                  <div
                    style={{ left: `${position}%` }}
                    className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgba(15,23,42,0.28)]"
                  >
                    <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                      <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Corner labels */}
                  <span className="pointer-events-none absolute top-3 left-3 rounded-md bg-slate-950/75 px-2.5 py-1 text-xs font-medium text-white">
                    Asl · {formatBytes(item.size)}
                  </span>
                  <span className="pointer-events-none absolute top-3 right-3 rounded-md bg-blue-600/90 px-2.5 py-1 text-xs font-medium text-white">
                    Yangi · {formatBytes(item.result.size)}
                  </span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">Asl rasm</span>
                      <span className="font-mono tabular-nums">
                        {FORMAT_META[item.sourceFormat].label} · {formatBytes(item.size)}
                      </span>
                    </div>
                    <div className="checkerboard-bg flex h-[38vh] min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                      <img
                        src={item.previewUrl}
                        alt="Asl rasm"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        O‘zgartirilgan rasm
                      </span>
                      <span className="font-mono tabular-nums">
                        {FORMAT_META[item.result.format].label} · {formatBytes(item.result.size)}
                      </span>
                    </div>
                    <div className="checkerboard-bg flex h-[38vh] min-h-[220px] items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-2 dark:border-slate-700">
                      <img
                        src={item.result.url}
                        alt="O‘zgartirilgan rasm"
                        referrerPolicy="no-referrer"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom metrics + download */}
            {(() => {
              const savings = calculateSavings(item.size, item.result.size);
              return (
                <div className="flex flex-col justify-between gap-4 border-t border-slate-200 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-slate-800 dark:bg-slate-950/40">
                  <div className="grid grid-cols-3 gap-6 sm:flex sm:items-center sm:gap-8">
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Oldingi hajm</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatBytes(item.size)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Keyingi hajm</p>
                      <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                        {formatBytes(item.result.size)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Siqish natijasi</p>
                      <p
                        className={`mt-0.5 inline-flex items-center gap-0.5 font-mono text-sm font-semibold tabular-nums ${
                          savings.isSmaller
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : savings.isSame
                              ? 'text-slate-600 dark:text-slate-300'
                              : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {savings.isSmaller ? (
                          <>
                            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                            -{savings.percent}%
                          </>
                        ) : savings.isSame ? (
                          '0%'
                        ) : (
                          <>
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            +{savings.percent}%
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDownload(item)}
                    className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition-all hover:bg-blue-700 active:scale-[0.97]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Yuklab olish</span>
                  </button>
                </div>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
