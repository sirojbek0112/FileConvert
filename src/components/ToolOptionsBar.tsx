import React from 'react';
import {
  Crop,
  FlipHorizontal2,
  FlipVertical2,
  Lock,
  RotateCcw,
  RotateCw,
  Unlock,
} from 'lucide-react';
import {
  OutputFormatOption,
  ToolDefinition,
  TransformOptions,
} from '../types/converter';
import { COMPRESS_PRESETS, RESIZE_PRESETS } from '../core/tools';

interface ToolOptionsBarProps {
  activeTool: ToolDefinition;
  options: TransformOptions;
  onChange: (patch: Partial<TransformOptions>) => void;
  onReset: () => void;
  hasQueuedFiles: boolean;
  onOpenFirstCrop: () => void;
  referenceDimensions: { width: number; height: number } | null;
}

const FORMAT_OPTIONS: Array<{ value: OutputFormatOption; label: string }> = [
  { value: 'original', label: 'Asl format' },
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPG' },
  { value: 'webp', label: 'WEBP' },
];

const BG_SWATCHES = [
  { color: '#FFFFFF', label: 'Oq' },
  { color: '#0F172A', label: 'To‘q ko‘k' },
  { color: '#000000', label: 'Qora' },
  { color: '#F1F5F9', label: 'Kulrang' },
];

export const ToolOptionsBar: React.FC<ToolOptionsBarProps> = ({
  activeTool,
  options,
  onChange,
  onReset,
  hasQueuedFiles,
  onOpenFirstCrop,
  referenceDimensions,
}) => {
  const isViolet = activeTool.accent === 'violet';
  const showQuality = options.targetFormat !== 'png';
  const showBgColor = options.targetFormat === 'jpg';
  const showCompress = activeTool.id === 'compress';
  const showResize = activeTool.id === 'resize' || options.resizeEnabled;
  const showRotate =
    activeTool.id === 'rotate' ||
    options.rotation !== 0 ||
    options.flipHorizontal ||
    options.flipVertical;
  const showCropAction = activeTool.id === 'crop';

  const hasNonDefaultEdit =
    options.resizeEnabled ||
    options.rotation !== 0 ||
    options.flipHorizontal ||
    options.flipVertical ||
    options.compressMaxWidth !== '';

  const handleWidthChange = (raw: string) => {
    if (raw === '') {
      onChange({ resizeWidth: '', resizePreset: 'custom' });
      return;
    }
    const parsed = Math.max(1, Math.min(8192, parseInt(raw, 10) || 1));
    if (options.maintainAspect && referenceDimensions && referenceDimensions.width > 0) {
      const nextH = Math.max(
        1,
        Math.round((parsed * referenceDimensions.height) / referenceDimensions.width)
      );
      onChange({ resizeWidth: parsed, resizeHeight: nextH, resizePreset: 'custom' });
    } else {
      onChange({ resizeWidth: parsed, resizePreset: 'custom' });
    }
  };

  const handleHeightChange = (raw: string) => {
    if (raw === '') {
      onChange({ resizeHeight: '', resizePreset: 'custom' });
      return;
    }
    const parsed = Math.max(1, Math.min(8192, parseInt(raw, 10) || 1));
    if (options.maintainAspect && referenceDimensions && referenceDimensions.height > 0) {
      const nextW = Math.max(
        1,
        Math.round((parsed * referenceDimensions.width) / referenceDimensions.height)
      );
      onChange({ resizeHeight: parsed, resizeWidth: nextW, resizePreset: 'custom' });
    } else {
      onChange({ resizeHeight: parsed, resizePreset: 'custom' });
    }
  };

  const handlePresetChange = (presetId: string) => {
    const preset = RESIZE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    if (preset.id === 'custom') {
      onChange({ resizePreset: 'custom' });
      return;
    }
    onChange({
      resizePreset: preset.id,
      resizeWidth: preset.width as number,
      resizeHeight: preset.height as number,
      resizeEnabled: true,
    });
  };

  const activeSegClass = isViolet
    ? 'bg-violet-600 text-white'
    : 'bg-blue-600 text-white';

  return (
    <section
      aria-label="Sozlamalar"
      className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      {/* Top strip: Active tool info + quick toggles */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center dark:border-slate-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className={isViolet ? 'font-medium text-violet-600 dark:text-violet-400' : 'font-medium text-blue-600 dark:text-blue-400'}>
              {activeTool.category === 'convert' ? 'Formatni o‘zgartirish' : 'Rasmni tahrirlash'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeTool.title}</span>
          </div>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {activeTool.description}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {!showResize && (
            <button
              type="button"
              onClick={() => onChange({ resizeEnabled: true })}
              className="h-9 cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              O‘lcham qo‘shish
            </button>
          )}
          {!showRotate && (
            <button
              type="button"
              onClick={() => onChange({ rotation: 90 })}
              className="h-9 cursor-pointer whitespace-nowrap rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Aylantirish
            </button>
          )}
          {hasNonDefaultEdit && (
            <button
              type="button"
              onClick={onReset}
              className="h-9 cursor-pointer whitespace-nowrap rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              Tiklash
            </button>
          )}
        </div>
      </div>

      {/* Main controls grid */}
      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
        {/* Output format */}
        <div className="lg:col-span-5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Chiqish formati
          </label>
          <div
            role="group"
            aria-label="Chiqish formati"
            className="mt-2 inline-flex w-full items-center gap-1 rounded-xl bg-slate-100 p-1 sm:w-auto dark:bg-slate-800"
          >
            {FORMAT_OPTIONS.map((opt) => {
              const selected = options.targetFormat === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ targetFormat: opt.value })}
                  className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 active:scale-[0.97] sm:flex-initial ${
                    selected
                      ? activeSegClass
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          {showCompress && options.targetFormat === 'original' && (
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              PNG fayllarni kuchliroq siqish uchun chiqish formatini WEBP yoki JPG ga o‘tkazishingiz mumkin.
            </p>
          )}
        </div>

        {/* Quality slider or PNG note */}
        <div className="lg:col-span-4">
          <div className="flex items-center justify-between">
            <label
              htmlFor="fc-quality-slider"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Rasm sifati
            </label>
            <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
              {showQuality ? `${options.quality}%` : 'Yo‘qotishsiz'}
            </span>
          </div>

          {showQuality ? (
            <div className="mt-3">
              <input
                id="fc-quality-slider"
                type="range"
                min={10}
                max={100}
                step={1}
                value={options.quality}
                onChange={(e) =>
                  onChange({
                    quality: Number(e.target.value),
                    compressPreset: 'custom',
                  })
                }
                className={`fc-slider w-full cursor-pointer bg-slate-200 dark:bg-slate-700 ${
                  isViolet ? 'fc-slider-violet' : ''
                }`}
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>Kichikroq hajm</span>
                <span>Yuqori aniqlik</span>
              </div>
            </div>
          ) : (
            <p className="mt-2.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              PNG yo‘qotishsiz format hisoblanadi. Sifat slayderi JPG va WEBP formatlarida amal qiladi.
            </p>
          )}
        </div>

        {/* Background fill when JPG */}
        {showBgColor && (
          <div className="lg:col-span-3">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Shaffof fon rangi (JPG)
            </label>
            <div className="mt-2.5 flex items-center gap-2">
              {BG_SWATCHES.map((swatch) => {
                const active = options.backgroundColor.toUpperCase() === swatch.color;
                return (
                  <button
                    key={swatch.color}
                    type="button"
                    title={swatch.label}
                    aria-label={`Fon rangi: ${swatch.label}`}
                    onClick={() => onChange({ backgroundColor: swatch.color })}
                    style={{ backgroundColor: swatch.color }}
                    className={`h-8 w-8 cursor-pointer rounded-lg border transition-transform active:scale-95 ${
                      active
                        ? 'border-blue-600 ring-2 ring-blue-600/30 dark:border-blue-400'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                  />
                );
              })}
              <label
                title="Boshqa rang tanlash"
                className="relative flex h-8 w-8 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-slate-300 text-xs font-medium text-slate-600 dark:border-slate-600 dark:text-slate-300"
              >
                <span aria-hidden="true">+</span>
                <input
                  type="color"
                  value={options.backgroundColor}
                  onChange={(e) => onChange({ backgroundColor: e.target.value })}
                  aria-label="Ixtiyoriy fon rangi"
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
            </div>
          </div>
        )}

        {/* Crop quick button when in crop mode */}
        {showCropAction && (
          <div className={`flex flex-col justify-end ${showBgColor ? 'md:col-span-2 lg:col-span-12 lg:items-start' : 'lg:col-span-3'}`}>
            <button
              type="button"
              disabled={!hasQueuedFiles}
              onClick={onOpenFirstCrop}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-violet-200 bg-violet-50 px-4 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300 dark:hover:bg-violet-900/50"
            >
              <Crop className="h-4 w-4" aria-hidden="true" />
              <span>Kesish oynasini ochish</span>
            </button>
          </div>
        )}
      </div>

      {/* Compress presets */}
      {showCompress && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 md:grid-cols-12 dark:border-slate-800">
          <div className="md:col-span-8">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Siqish darajasi
            </span>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {COMPRESS_PRESETS.map((preset) => {
                const selected = options.compressPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        compressPreset: preset.id,
                        quality: preset.quality,
                      })
                    }
                    className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.98] ${
                      selected
                        ? 'border-violet-600 bg-violet-50/70 text-slate-900 dark:border-violet-400 dark:bg-violet-950/35 dark:text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{preset.label}</span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {preset.quality}%
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {preset.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="fc-compress-maxw"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Maksimal kenglik (ixtiyoriy)
            </label>
            <div className="relative mt-2">
              <input
                id="fc-compress-maxw"
                type="number"
                min={64}
                max={8192}
                placeholder="Masalan: 1920"
                value={options.compressMaxWidth}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange({
                    compressMaxWidth: val === '' ? '' : Math.max(1, Math.min(8192, parseInt(val, 10) || 1)),
                  });
                }}
                className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 pr-10 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
              />
              <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-slate-400">
                px
              </span>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              Bundan katta rasmlar nisbati saqlanib kichraytiriladi.
            </p>
          </div>
        </div>
      )}

      {/* Resize controls */}
      {showResize && (
        <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              O‘lchamni o‘zgartirish
              {referenceDimensions ? (
                <span className="ml-2 font-mono font-normal tabular-nums text-slate-500 dark:text-slate-400">
                  Asl: {referenceDimensions.width} × {referenceDimensions.height} px
                </span>
              ) : null}
            </span>
            {activeTool.id !== 'resize' && (
              <button
                type="button"
                onClick={() =>
                  onChange({
                    resizeEnabled: false,
                    resizeWidth: '',
                    resizeHeight: '',
                    resizePreset: 'custom',
                  })
                }
                className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                O‘chirish
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-3">
              <label
                htmlFor="fc-resize-w"
                className="block text-[11px] text-slate-500 dark:text-slate-400"
              >
                Eni (px)
              </label>
              <input
                id="fc-resize-w"
                type="number"
                min={1}
                max={8192}
                placeholder={referenceDimensions ? String(referenceDimensions.width) : 'Avto'}
                value={options.resizeWidth}
                onChange={(e) => handleWidthChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="flex items-end justify-center sm:col-span-1">
              <button
                type="button"
                onClick={() => onChange({ maintainAspect: !options.maintainAspect })}
                aria-pressed={options.maintainAspect}
                title={options.maintainAspect ? 'Nisbat qulflangan' : 'Nisbat erkin'}
                className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors active:scale-95 ${
                  options.maintainAspect
                    ? 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-300'
                    : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {options.maintainAspect ? (
                  <Lock className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Unlock className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="fc-resize-h"
                className="block text-[11px] text-slate-500 dark:text-slate-400"
              >
                Bo‘yi (px)
              </label>
              <input
                id="fc-resize-h"
                type="number"
                min={1}
                max={8192}
                placeholder={referenceDimensions ? String(referenceDimensions.height) : 'Avto'}
                value={options.resizeHeight}
                onChange={(e) => handleHeightChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 font-mono text-sm tabular-nums text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="fc-resize-preset"
                className="block text-[11px] text-slate-500 dark:text-slate-400"
              >
                Tayyor o‘lcham
              </label>
              <select
                id="fc-resize-preset"
                value={options.resizePreset}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="mt-1 h-10 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-violet-600 focus:outline-none focus:ring-2 focus:ring-violet-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                {RESIZE_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Rotate & flip controls */}
      {showRotate && (
        <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Aylantirish va aks ettirish
              <span className="ml-2 font-mono font-semibold tabular-nums text-violet-600 dark:text-violet-400">
                {options.rotation}°
              </span>
            </span>
            {activeTool.id !== 'rotate' && (
              <button
                type="button"
                onClick={() =>
                  onChange({ rotation: 0, flipHorizontal: false, flipVertical: false })
                }
                className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                Bekor qilish
              </button>
            )}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChange({ rotation: (options.rotation - 90 + 360) % 360 })}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Chapga 90°</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({ rotation: (options.rotation + 90) % 360 })}
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>O‘ngga 90°</span>
            </button>
            <button
              type="button"
              onClick={() => onChange({ rotation: (options.rotation + 180) % 360 })}
              className="inline-flex h-10 cursor-pointer items-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              180°
            </button>

            <div className="mx-1 hidden h-6 w-px bg-slate-200 sm:block dark:bg-slate-700" />

            <button
              type="button"
              aria-pressed={options.flipHorizontal}
              onClick={() => onChange({ flipHorizontal: !options.flipHorizontal })}
              className={`inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                options.flipHorizontal
                  ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/50 dark:text-violet-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" />
              <span>Gorizontal</span>
            </button>
            <button
              type="button"
              aria-pressed={options.flipVertical}
              onClick={() => onChange({ flipVertical: !options.flipVertical })}
              className={`inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 text-xs font-medium transition-colors active:scale-[0.97] ${
                options.flipVertical
                  ? 'border-violet-600 bg-violet-50 text-violet-700 dark:border-violet-400 dark:bg-violet-950/50 dark:text-violet-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              <FlipVertical2 className="h-4 w-4" aria-hidden="true" />
              <span>Vertikal</span>
            </button>

            <div className="flex min-w-[160px] flex-1 items-center gap-3 sm:ml-2">
              <input
                type="range"
                min={0}
                max={359}
                step={1}
                value={((options.rotation % 360) + 360) % 360}
                onChange={(e) => onChange({ rotation: Number(e.target.value) })}
                aria-label="Ixtiyoriy aylantirish burchagi"
                className="fc-slider fc-slider-violet w-full cursor-pointer bg-slate-200 dark:bg-slate-700"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
