import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Upload } from 'lucide-react';
import { motion } from 'motion/react';
import { ToolDefinition } from '../types/converter';
import { MAX_BATCH_FILES, MAX_FILE_SIZE_MB } from '../core/tools';

interface DropZoneProps {
  activeTool: ToolDefinition;
  compact: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
  onLoadSample: () => Promise<void>;
  sampleLoading: boolean;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export const DropZone: React.FC<DropZoneProps> = ({
  activeTool,
  compact,
  onFilesSelected,
  onLoadSample,
  sampleLoading,
  fileInputRef,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);

  const isViolet = activeTool.accent === 'violet';

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current += 1;
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current -= 1;
    if (dragDepthRef.current <= 0) {
      dragDepthRef.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
      e.target.value = '';
    }
  };

  const openPicker = () => {
    fileInputRef.current?.click();
  };

  const borderClass = isDragging
    ? isViolet
      ? 'border-violet-600 bg-violet-50/70 dark:border-violet-400 dark:bg-violet-950/30'
      : 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
    : 'border-slate-300 bg-white hover:border-blue-400 dark:border-slate-700 dark:bg-slate-900/90 dark:hover:border-violet-500/70';

  const ctaClass = isViolet
    ? 'bg-violet-600 hover:bg-violet-700 focus-visible:ring-violet-600 dark:bg-violet-600 dark:hover:bg-violet-500'
    : 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-600 dark:bg-blue-600 dark:hover:bg-blue-500';

  const iconBgClass = isDragging
    ? isViolet
      ? 'bg-violet-600 text-white'
      : 'bg-blue-600 text-white'
    : isViolet
      ? 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300'
      : 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300';

  return (
    <div className="w-full">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        multiple
        onChange={handleInputChange}
        className="sr-only"
        aria-label="Rasm fayllarini tanlash"
      />

      <motion.div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          openPicker();
        }}
        role="region"
        aria-label="Fayl yuklash maydoni"
        animate={{
          scale: isDragging ? 1.01 : 1,
        }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`group relative cursor-pointer rounded-2xl border-2 border-dashed transition-colors duration-200 ${borderClass} ${
          compact ? 'px-5 py-6 sm:px-8 sm:py-7' : 'px-6 py-12 sm:px-12 sm:py-16'
        }`}
      >
        {compact ? (
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <motion.div
                animate={{ y: isDragging ? -3 : 0 }}
                transition={{ duration: 0.18 }}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:-translate-y-0.5 ${iconBgClass}`}
              >
                <Upload className="h-5 w-5" aria-hidden="true" />
              </motion.div>
              <div>
                <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {isDragging
                    ? 'Fayllarni shu yerga qo‘yib yuboring'
                    : 'Yana rasm qo‘shish uchun sudrab olib keling'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Faol vosita: {activeTool.title} · PNG, JPG, WEBP · {MAX_FILE_SIZE_MB} MB gacha
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openPicker}
              className={`inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-white transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${ctaClass}`}
            >
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
              <span>Yana tanlash</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto flex max-w-xl flex-col items-center text-center">
            <motion.div
              animate={{
                y: isDragging ? -6 : 0,
                scale: isDragging ? 1.06 : 1,
              }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:-translate-y-1 ${iconBgClass}`}
            >
              <Upload className="h-7 w-7" aria-hidden="true" />
            </motion.div>

            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {isDragging
                ? 'Fayllarni qo‘yib yuboring'
                : 'Rasmlarni shu yerga sudrab olib keling'}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              {isDragging
                ? 'Yuklangan fayllar darhol navbatga qo‘shiladi'
                : 'yoki qurilmangizdan bir nechta rasmni birdan tanlang'}
            </p>

            <div className="mt-7 flex flex-col items-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openPicker}
                className={`inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 whitespace-nowrap rounded-xl px-7 text-sm font-semibold text-white transition-all duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:text-base dark:focus-visible:ring-offset-slate-900 ${ctaClass}`}
              >
                <ImagePlus className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                <span>Fayllarni tanlash</span>
              </button>

              <button
                type="button"
                disabled={sampleLoading}
                onClick={() => void onLoadSample()}
                className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-all duration-150 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.97] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                {sampleLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                <span>Namuna bilan sinash</span>
              </button>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-500 sm:text-[13px] dark:text-slate-400">
              <span>PNG, JPG, WEBP</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Har biri {MAX_FILE_SIZE_MB} MB gacha</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{MAX_BATCH_FILES} tagacha fayl</span>
              <span aria-hidden="true">·</span>
              <span>Serverga yuklanmaydi</span>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
