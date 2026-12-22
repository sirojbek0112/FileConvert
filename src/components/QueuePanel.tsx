import React from 'react';
import {
  AlertCircle,
  Archive,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Columns2,
  Crop,
  Download,
  Loader2,
  Play,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { QueueItem, ToolDefinition, TransformOptions } from '../types/converter';
import { calculateSavings, formatBytes } from '../core/imageEngine';
import { FORMAT_META } from '../core/tools';

interface QueuePanelProps {
  items: QueueItem[];
  activeTool: ToolDefinition;
  options: TransformOptions;
  isProcessingAll: boolean;
  isZipping: boolean;
  zipProgress: number;
  onProcessAll: () => void;
  onProcessOne: (id: string) => void;
  onDownloadOne: (item: QueueItem) => void;
  onDownloadZip: () => void;
  onRemoveOne: (id: string) => void;
  onClearAll: () => void;
  onOpenCrop: (item: QueueItem) => void;
  onOpenCompare: (item: QueueItem) => void;
}

export const QueuePanel: React.FC<QueuePanelProps> = ({
  items,
  activeTool,
  options,
  isProcessingAll,
  isZipping,
  zipProgress,
  onProcessAll,
  onProcessOne,
  onDownloadOne,
  onDownloadZip,
  onRemoveOne,
  onClearAll,
  onOpenCrop,
  onOpenCompare,
}) => {
  if (items.length === 0) return null;

  const doneItems = items.filter((item) => item.status === 'done' && item.result);
  const queuedCount = items.filter((item) => item.status === 'queued').length;
  const totalOriginalDone = doneItems.reduce((sum, item) => sum + item.size, 0);
  const totalResultDone = doneItems.reduce((sum, item) => sum + (item.result?.size ?? 0), 0);
  const batchSavings = calculateSavings(totalOriginalDone, totalResultDone);

  const isViolet = activeTool.accent === 'violet';
  const primaryBtnClass = isViolet
    ? 'bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-600'
    : 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-600';

  const processButtonLabel = isProcessingAll
    ? 'Qayta ishlanmoqda...'
    : queuedCount > 0 && doneItems.length > 0
      ? `Qolganini boshlash (${queuedCount})`
      : doneItems.length === items.length
        ? 'Qaytadan qayta ishlash'
        : items.length === 1
          ? 'Konvertatsiya qilish'
          : `Barchasini boshlash (${items.length})`;

  return (
    <section
      aria-label="Fayllar navbati"
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Queue header bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:px-6 dark:border-slate-800">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Fayllar navbati
            <span className="ml-2 font-mono text-sm font-normal tabular-nums text-slate-500 dark:text-slate-400">
              {items.length} ta
            </span>
          </h3>

          {doneItems.length > 0 ? (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-mono tabular-nums">
                {formatBytes(totalOriginalDone)} → {formatBytes(totalResultDone)}
              </span>
              <span aria-hidden="true">·</span>
              {batchSavings.isSmaller ? (
                <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  -{batchSavings.percent}% ({formatBytes(batchSavings.deltaBytes)} tejaldi)
                </span>
              ) : batchSavings.isSame ? (
                <span>Hajm o‘zgarmadi</span>
              ) : (
                <span className="font-mono font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                  +{batchSavings.percent}% oshdi
                </span>
              )}
            </div>
          ) : (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Sozlamalarni tekshirib, qayta ishlashni boshlang.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isProcessingAll}
            onClick={onProcessAll}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-xs font-semibold text-white transition-all duration-150 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:text-sm dark:focus-visible:ring-offset-slate-900 ${primaryBtnClass}`}
          >
            {isProcessingAll ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{processButtonLabel}</span>
          </button>

          {doneItems.length > 0 && (
            <button
              type="button"
              disabled={isZipping}
              onClick={onDownloadZip}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-800 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.97] disabled:cursor-wait disabled:opacity-70 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-700"
            >
              {isZipping ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Archive className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="tabular-nums">
                {isZipping ? `ZIP (${zipProgress}%)` : `ZIP yuklab olish (${doneItems.length})`}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={isProcessingAll}
            onClick={onClearAll}
            aria-label="Barcha fayllarni o‘chirish"
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-medium text-slate-500 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50 dark:text-slate-400 dark:hover:bg-red-950/40 dark:hover:text-red-400"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Tozalash</span>
          </button>
        </div>
      </div>

      {/* Hairline-separated queue rows (no nested cards) */}
      <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const plannedFormat =
              options.targetFormat === 'original' ? item.sourceFormat : options.targetFormat;
            const sourceLabel = FORMAT_META[item.sourceFormat].label;
            const targetLabel = FORMAT_META[item.result?.format ?? plannedFormat].label;
            const savings = item.result ? calculateSavings(item.size, item.result.size) : null;
            const hasPerFileEdit =
              item.customCrop !== null ||
              (item.customRotation !== null && item.customRotation !== 0) ||
              Boolean(item.customFlipH) ||
              Boolean(item.customFlipV);

            const mismatchNote =
              activeTool.category === 'convert' &&
              !activeTool.sourceFormats.includes(item.sourceFormat)
                ? `${sourceLabel} → ${targetLabel} sifatida o‘tkaziladi`
                : null;

            return (
              <motion.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:px-6 lg:flex-row lg:items-center lg:justify-between dark:hover:bg-slate-800/35"
              >
                {/* Left: Thumbnail + file info */}
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      item.status === 'done' && item.result
                        ? onOpenCompare(item)
                        : onOpenCrop(item)
                    }
                    title={item.status === 'done' ? 'Natijani taqqoslash' : 'Rasmni kesish'}
                    className="checkerboard-bg relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-slate-200 transition-transform duration-150 hover:scale-[1.04] active:scale-95 dark:border-slate-700"
                  >
                    <img
                      src={item.result?.url ?? item.previewUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p
                        title={item.name}
                        className="truncate text-sm font-semibold text-slate-900 dark:text-white"
                      >
                        {item.name}
                      </p>
                      {hasPerFileEdit && (
                        <span className="shrink-0 text-[11px] font-medium text-violet-600 dark:text-violet-400">
                          Tahrirlangan
                        </span>
                      )}
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                        {sourceLabel} → {targetLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{formatBytes(item.size)}</span>
                      {item.width && item.height && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {item.width}×{item.height}
                            {item.result &&
                            (item.result.width !== item.width || item.result.height !== item.height)
                              ? ` → ${item.result.width}×${item.result.height}`
                              : ''}
                          </span>
                        </>
                      )}
                    </div>

                    {mismatchNote && item.status === 'queued' && (
                      <p className="mt-1 text-[11px] text-blue-600 dark:text-blue-400">
                        {mismatchNote}
                      </p>
                    )}

                    {item.warningMessage && item.status === 'done' && (
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.warningMessage}
                      </p>
                    )}
                  </div>
                </div>

                {/* Middle: Status / progress / result comparison */}
                <div className="w-full lg:w-64 lg:shrink-0">
                  {item.status === 'queued' && (
                    <div className="flex items-center justify-between text-xs text-slate-500 lg:justify-end dark:text-slate-400">
                      <span>Navbatda kutilmoqda</span>
                    </div>
                  )}

                  {item.status === 'processing' && (
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {item.stageLabel}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                          {item.progress}%
                        </span>
                      </div>
                      <div className="relative mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <motion.div
                          className={`h-full w-full origin-left rounded-full ${
                            isViolet ? 'bg-violet-600 dark:bg-violet-500' : 'bg-blue-600 dark:bg-blue-500'
                          }`}
                          initial={{ scaleX: 0.05 }}
                          animate={{ scaleX: Math.max(0.05, item.progress / 100) }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        />
                        <div className="animate-progress-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                      </div>
                    </div>
                  )}

                  {item.status === 'done' && item.result && savings && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                      className="flex flex-wrap items-center justify-between gap-2 lg:flex-col lg:items-end lg:gap-0.5"
                    >
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatBytes(item.result.size)}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">
                          · Tayyor
                        </span>
                      </div>

                      {savings.isSmaller ? (
                        <span className="inline-flex items-center gap-0.5 font-mono text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          -{savings.percent}% tejaldi
                        </span>
                      ) : savings.isSame ? (
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          Hajm o‘zgarmadi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 font-mono text-xs font-medium tabular-nums text-amber-600 dark:text-amber-400">
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          +{savings.percent}% oshdi
                        </span>
                      )}
                    </motion.div>
                  )}

                  {item.status === 'error' && (
                    <div className="flex items-start gap-1.5 text-xs text-red-600 lg:justify-end dark:text-red-400">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.errorMessage || 'Qayta ishlashda xatolik yuz berdi.'}</span>
                    </div>
                  )}
                </div>

                {/* Right: Row actions */}
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <button
                    type="button"
                    disabled={item.status === 'processing'}
                    onClick={() => onOpenCrop(item)}
                    title="Kesish va aylantirish"
                    aria-label={`${item.name} faylini kesish`}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 active:scale-[0.97] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-violet-600 dark:hover:bg-violet-950/40 dark:hover:text-violet-300"
                  >
                    <Crop className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sm:hidden xl:inline">Kesish</span>
                  </button>

                  {item.status === 'done' && item.result && (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenCompare(item)}
                        title="Asl va natijani taqqoslash"
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Taqqoslash</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDownloadOne(item)}
                        className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-semibold text-white transition-all active:scale-[0.97] ${primaryBtnClass}`}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Yuklab olish</span>
                      </button>
                    </>
                  )}

                  {(item.status === 'done' || item.status === 'error') && (
                    <button
                      type="button"
                      disabled={isProcessingAll}
                      onClick={() => onProcessOne(item.id)}
                      title="Qaytadan ishlash"
                      aria-label={`${item.name} faylini qaytadan ishlash`}
                      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 active:scale-95 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={item.status === 'processing'}
                    onClick={() => onRemoveOne(item.id)}
                    title="Navbatdan o‘chirish"
                    aria-label={`${item.name} faylini o‘chirish`}
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 active:scale-95 disabled:opacity-40 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </section>
  );
};
