import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  CropRect,
  QueueItem,
  ToolId,
  TransformOptions,
  ValidationIssue,
} from './types/converter';
import { DEFAULT_OPTIONS, toolRegistry } from './core/tools';
import {
  createSampleImageFile,
  downloadAllAsZip,
  downloadBlob,
  processImageFile,
  readImageDimensions,
  validateIncomingFiles,
} from './core/imageEngine';
import { Header } from './components/Header';
import { DropZone } from './components/DropZone';
import { ToolOptionsBar } from './components/ToolOptionsBar';
import { QueuePanel } from './components/QueuePanel';
import { ToolsCatalog } from './components/ToolsCatalog';
import { CompareModal } from './components/CompareModal';
import { CropModal } from './components/CropModal';
import { PrivacySection } from './components/PrivacySection';
import { Footer } from './components/Footer';

const QUICK_TOOL_IDS: Array<{ id: ToolId; label: string }> = [
  { id: 'png-to-jpg', label: 'PNG → JPG' },
  { id: 'jpg-to-webp', label: 'JPG → WEBP' },
  { id: 'png-to-webp', label: 'PNG → WEBP' },
  { id: 'compress', label: 'Siqish' },
  { id: 'resize', label: 'O‘lcham' },
  { id: 'crop', label: 'Kesish' },
  { id: 'rotate', label: 'Aylantirish' },
];

export function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });

  const [activeToolId, setActiveToolId] = useState<ToolId>('png-to-webp');
  const [options, setOptions] = useState<TransformOptions>({ ...DEFAULT_OPTIONS });
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [isProcessingAll, setIsProcessingAll] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);
  const [sampleLoading, setSampleLoading] = useState(false);
  const [compareItemId, setCompareItemId] = useState<string | null>(null);
  const [cropItemId, setCropItemId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const queueRef = useRef<QueueItem[]>(queue);
  queueRef.current = queue;

  const activeTool = useMemo(() => toolRegistry.getById(activeToolId), [activeToolId]);
  const convertTools = useMemo(() => toolRegistry.getByCategory('convert'), []);
  const editTools = useMemo(() => toolRegistry.getByCategory('edit'), []);

  // Sync dark mode class and persist
  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('fileconvert-theme', next ? 'dark' : 'light');
      } catch {
        // Ignore storage quota / privacy mode errors
      }
      return next;
    });
  }, []);

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      for (const item of queueRef.current) {
        URL.revokeObjectURL(item.previewUrl);
        if (item.result?.url) URL.revokeObjectURL(item.result.url);
      }
    };
  }, []);

  const handleSelectTool = useCallback((id: ToolId, shouldScroll = false) => {
    const tool = toolRegistry.getById(id);
    setActiveToolId(id);
    setOptions((prev) => ({
      ...DEFAULT_OPTIONS,
      backgroundColor: prev.backgroundColor,
      ...(tool.defaultOptions ?? {}),
    }));
    // Mark already-done items back to queued so user knows new settings will apply cleanly
    setQueue((prev) =>
      prev.map((item) => {
        if (item.status === 'processing') return item;
        if (item.result?.url) URL.revokeObjectURL(item.result.url);
        return {
          ...item,
          status: 'queued',
          progress: 0,
          stageLabel: '',
          result: null,
          errorMessage: null,
          warningMessage: null,
        };
      })
    );
    if (shouldScroll) {
      document.getElementById('konvertor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleOptionsChange = useCallback((patch: Partial<TransformOptions>) => {
    setOptions((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleResetOptions = useCallback(() => {
    const tool = toolRegistry.getById(activeToolId);
    setOptions({
      ...DEFAULT_OPTIONS,
      ...(tool.defaultOptions ?? {}),
    });
  }, [activeToolId]);

  const handleFilesSelected = useCallback((files: FileList | File[]) => {
    const { valid, issues: newIssues } = validateIncomingFiles(files, queueRef.current.length);

    if (newIssues.length > 0) {
      setIssues((prev) => [...newIssues, ...prev].slice(0, 6));
    }

    if (valid.length === 0) return;

    const created: QueueItem[] = valid.map(({ file, format }) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      file,
      name: file.name,
      size: file.size,
      sourceFormat: format,
      previewUrl: URL.createObjectURL(file),
      width: null,
      height: null,
      status: 'queued',
      progress: 0,
      stageLabel: '',
      customCrop: null,
      customRotation: null,
      customFlipH: null,
      customFlipV: null,
      result: null,
      errorMessage: null,
      warningMessage: null,
    }));

    setQueue((prev) => [...prev, ...created]);

    // Read real image dimensions asynchronously
    for (const item of created) {
      void readImageDimensions(item.file).then((dims) => {
        if (!dims) return;
        setQueue((prev) =>
          prev.map((q) => (q.id === item.id ? { ...q, width: dims.width, height: dims.height } : q))
        );
      });
    }
  }, []);

  const handleLoadSample = useCallback(async () => {
    setSampleLoading(true);
    try {
      const sampleFile = await createSampleImageFile();
      handleFilesSelected([sampleFile]);
    } catch {
      setIssues((prev) => [
        {
          id: `${Date.now()}-sample`,
          fileName: 'namuna-toglar.png',
          reason: 'Namuna rasmni yaratishda xatolik yuz berdi.',
          type: 'empty',
        },
        ...prev,
      ]);
    } finally {
      setSampleLoading(false);
    }
  }, [handleFilesSelected]);

  const runSingleItem = useCallback(
    async (itemId: string, snapshotOptions: TransformOptions) => {
      const target = queueRef.current.find((q) => q.id === itemId);
      if (!target) return;

      if (target.result?.url) {
        URL.revokeObjectURL(target.result.url);
      }

      setQueue((prev) =>
        prev.map((q) =>
          q.id === itemId
            ? {
                ...q,
                status: 'processing',
                progress: 8,
                stageLabel: 'Boshlanmoqda',
                result: null,
                errorMessage: null,
                warningMessage: null,
              }
            : q
        )
      );

      try {
        const result = await processImageFile(
          target.file,
          target.sourceFormat,
          snapshotOptions,
          {
            crop: target.customCrop,
            rotation: target.customRotation,
            flipHorizontal: target.customFlipH,
            flipVertical: target.customFlipV,
          },
          ({ percent, stageLabel }) => {
            setQueue((prev) =>
              prev.map((q) => (q.id === itemId ? { ...q, progress: percent, stageLabel } : q))
            );
          }
        );

        let warningMessage: string | null = null;
        if (result.format === 'png' && result.size > target.size && target.sourceFormat === 'png') {
          warningMessage =
            'PNG yo‘qotishsiz qayta kodlangani uchun hajm ozroq oshdi. Kichikroq hajm uchun WEBP yoki JPG tanlang.';
        } else if (
          result.format === 'png' &&
          activeToolId === 'compress' &&
          result.size >= target.size
        ) {
          warningMessage = 'Kuchliroq siqish uchun chiqish formatini WEBP ga o‘zgartirib ko‘ring.';
        }

        setQueue((prev) => {
          const exists = prev.some((q) => q.id === itemId);
          if (!exists) {
            URL.revokeObjectURL(result.url);
            return prev;
          }
          return prev.map((q) =>
            q.id === itemId
              ? {
                  ...q,
                  status: 'done',
                  progress: 100,
                  stageLabel: 'Tayyor',
                  result,
                  warningMessage,
                  width: q.width ?? result.width,
                  height: q.height ?? result.height,
                }
              : q
          );
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Faylni qayta ishlashda xatolik yuz berdi.';
        setQueue((prev) =>
          prev.map((q) =>
            q.id === itemId
              ? {
                  ...q,
                  status: 'error',
                  progress: 0,
                  stageLabel: '',
                  errorMessage: message,
                }
              : q
          )
        );
      }
    },
    [activeToolId]
  );

  const handleProcessAll = useCallback(async () => {
    if (isProcessingAll) return;
    const current = queueRef.current;
    if (current.length === 0) return;

    const snapshotOptions = { ...options };
    const pending = current.filter((item) => item.status === 'queued' || item.status === 'error');
    const targets = pending.length > 0 ? pending : current;

    setIsProcessingAll(true);
    try {
      for (const item of targets) {
        if (!queueRef.current.some((q) => q.id === item.id)) continue;
        await runSingleItem(item.id, snapshotOptions);
      }
    } finally {
      setIsProcessingAll(false);
    }
  }, [isProcessingAll, options, runSingleItem]);

  const handleProcessOne = useCallback(
    async (id: string) => {
      await runSingleItem(id, { ...options });
    },
    [options, runSingleItem]
  );

  const handleDownloadOne = useCallback((item: QueueItem) => {
    if (!item.result) return;
    downloadBlob(item.result.blob, item.result.filename);
  }, []);

  const handleDownloadZip = useCallback(async () => {
    if (isZipping) return;
    setIsZipping(true);
    setZipProgress(0);
    try {
      await downloadAllAsZip(queueRef.current, (pct) => setZipProgress(pct));
    } finally {
      setIsZipping(false);
      setZipProgress(0);
    }
  }, [isZipping]);

  const handleRemoveOne = useCallback((id: string) => {
    setQueue((prev) => {
      const target = prev.find((q) => q.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        if (target.result?.url) URL.revokeObjectURL(target.result.url);
      }
      return prev.filter((q) => q.id !== id);
    });
    setCompareItemId((prev) => (prev === id ? null : prev));
    setCropItemId((prev) => (prev === id ? null : prev));
  }, []);

  const handleClearAll = useCallback(() => {
    for (const item of queueRef.current) {
      URL.revokeObjectURL(item.previewUrl);
      if (item.result?.url) URL.revokeObjectURL(item.result.url);
    }
    setQueue([]);
    setCompareItemId(null);
    setCropItemId(null);
  }, []);

  const handleApplyCrop = useCallback(
    (itemId: string, crop: CropRect | null, rotation: number, flipH: boolean, flipV: boolean) => {
      setQueue((prev) =>
        prev.map((item) => {
          if (item.id !== itemId) return item;
          if (item.result?.url) URL.revokeObjectURL(item.result.url);
          return {
            ...item,
            customCrop: crop,
            customRotation: rotation,
            customFlipH: flipH,
            customFlipV: flipV,
            status: 'queued',
            progress: 0,
            stageLabel: '',
            result: null,
            errorMessage: null,
            warningMessage: null,
          };
        })
      );
      setCropItemId(null);
    },
    []
  );

  const compareItem = useMemo(
    () => queue.find((q) => q.id === compareItemId) ?? null,
    [queue, compareItemId]
  );

  const cropItem = useMemo(
    () => queue.find((q) => q.id === cropItemId) ?? null,
    [queue, cropItemId]
  );

  const referenceDimensions = useMemo(() => {
    const firstWithDims = queue.find((q) => q.width && q.height);
    if (!firstWithDims || !firstWithDims.width || !firstWithDims.height) return null;
    return { width: firstWithDims.width, height: firstWithDims.height };
  }, [queue]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-[#0B0F19] dark:text-slate-100">
        <Header isDark={isDark} onToggleTheme={toggleTheme} />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-8 sm:px-6 sm:pt-14 lg:px-8">
          {/* Hero + Focal Upload Workspace */}
          <section id="konvertor" className="scroll-mt-24">
            <div className="mx-auto max-w-3xl text-center">
              <h1 className="font-display text-[clamp(2rem,4vw,3.15rem)] leading-[1.12] font-extrabold tracking-tight text-balance text-slate-900 dark:text-white">
                Rasmlarni{' '}
                <span className="bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:to-violet-400">
                  bir zumda
                </span>{' '}
                konvertatsiya qiling va siqing
              </h1>
              <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                PNG, JPG va WEBP fayllarni o‘zgartiring, hajmini kamaytiring, kesing va aylantiring —
                barchasi xavfsiz, to‘g‘ridan-to‘g‘ri brauzeringiz ichida.
              </p>
            </div>

            {/* Quick tool selector bar */}
            <div className="mx-auto mt-7 flex max-w-4xl items-center justify-start gap-1.5 overflow-x-auto pb-1 sm:justify-center">
              {QUICK_TOOL_IDS.map((qt) => {
                const selected = activeToolId === qt.id;
                const toolMeta = toolRegistry.getById(qt.id);
                const isViolet = toolMeta.accent === 'violet';
                return (
                  <button
                    key={qt.id}
                    type="button"
                    onClick={() => handleSelectTool(qt.id, false)}
                    className={`h-9 shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-all duration-150 active:scale-[0.97] ${
                      selected
                        ? isViolet
                          ? 'bg-violet-600 text-white'
                          : 'bg-blue-600 text-white'
                        : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-950 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-800 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {qt.label}
                  </button>
                );
              })}
            </div>

            {/* Central workspace stack */}
            <div className="mx-auto mt-5 max-w-4xl space-y-5">
              <DropZone
                activeTool={activeTool}
                compact={queue.length > 0}
                onFilesSelected={handleFilesSelected}
                onLoadSample={handleLoadSample}
                sampleLoading={sampleLoading}
                fileInputRef={fileInputRef}
              />

              {/* Validation alerts */}
              <AnimatePresence>
                {issues.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50/80 p-4 dark:border-red-900/60 dark:bg-red-950/35"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-red-800 dark:text-red-200">
                            Ayrim fayllar qo‘shilmadi
                          </p>
                          <ul className="space-y-0.5 text-xs text-red-700 dark:text-red-300">
                            {issues.map((issue) => (
                              <li key={issue.id}>
                                <span className="font-medium">{issue.fileName}:</span> {issue.reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIssues([])}
                        aria-label="Ogohlantirishni yopish"
                        className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-red-600 transition-colors hover:bg-red-100 dark:text-red-300 dark:hover:bg-red-900/50"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Contextual tool options */}
              <ToolOptionsBar
                activeTool={activeTool}
                options={options}
                onChange={handleOptionsChange}
                onReset={handleResetOptions}
                hasQueuedFiles={queue.length > 0}
                onOpenFirstCrop={() => {
                  if (queue.length > 0) setCropItemId(queue[0].id);
                }}
                referenceDimensions={referenceDimensions}
              />

              {/* Processing queue */}
              <QueuePanel
                items={queue}
                activeTool={activeTool}
                options={options}
                isProcessingAll={isProcessingAll}
                isZipping={isZipping}
                zipProgress={zipProgress}
                onProcessAll={() => void handleProcessAll()}
                onProcessOne={(id) => void handleProcessOne(id)}
                onDownloadOne={handleDownloadOne}
                onDownloadZip={() => void handleDownloadZip()}
                onRemoveOne={handleRemoveOne}
                onClearAll={handleClearAll}
                onOpenCrop={(item) => setCropItemId(item.id)}
                onOpenCompare={(item) => setCompareItemId(item.id)}
              />
            </div>
          </section>

          {/* Full tools catalog */}
          <div className="mt-20 sm:mt-24">
            <ToolsCatalog
              convertTools={convertTools}
              editTools={editTools}
              activeToolId={activeToolId}
              onSelectTool={(id) => handleSelectTool(id, true)}
            />
          </div>

          {/* Privacy & limits section */}
          <div className="mt-20 sm:mt-24">
            <PrivacySection />
          </div>
        </main>

        <Footer />

        {/* Interactive Compare Modal */}
        <CompareModal
          item={compareItem}
          onClose={() => setCompareItemId(null)}
          onDownload={handleDownloadOne}
        />

        {/* Interactive Crop & Rotate Modal */}
        <CropModal
          item={cropItem}
          defaultRotation={options.rotation}
          defaultFlipH={options.flipHorizontal}
          defaultFlipV={options.flipVertical}
          onClose={() => setCropItemId(null)}
          onApply={handleApplyCrop}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
