import JSZip from 'jszip';
import {
  CropRect,
  ImageFormat,
  ProcessedResult,
  QueueItem,
  TransformOptions,
  ValidationIssue,
} from '../types/converter';
import {
  FORMAT_META,
  MAX_BATCH_FILES,
  MAX_CANVAS_DIMENSION,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} from './tools';

export function detectImageFormat(file: File): ImageFormat | null {
  const mime = (file.type || '').toLowerCase();
  if (mime === 'image/png') return 'png';
  if (mime === 'image/jpeg' || mime === 'image/jpg') return 'jpg';
  if (mime === 'image/webp') return 'webp';

  const ext = getFileExtension(file.name);
  if (ext === 'png') return 'png';
  if (ext === 'jpg' || ext === 'jpeg') return 'jpg';
  if (ext === 'webp') return 'webp';
  return null;
}

export function getFileExtension(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === filename.length - 1) return '';
  return filename.slice(lastDot + 1).toLowerCase();
}

export function validateIncomingFiles(
  files: FileList | File[],
  existingCount: number
): { valid: Array<{ file: File; format: ImageFormat }>; issues: ValidationIssue[] } {
  const list = Array.from(files);
  const valid: Array<{ file: File; format: ImageFormat }> = [];
  const issues: ValidationIssue[] = [];

  for (const file of list) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    if (file.size === 0) {
      issues.push({
        id,
        fileName: file.name || 'Nomsiz fayl',
        reason: 'Fayl bo‘sh (0 B). Yaroqli rasm tanlang.',
        type: 'empty',
      });
      continue;
    }

    const format = detectImageFormat(file);
    if (!format) {
      const ext = getFileExtension(file.name);
      const extText = ext ? `.${ext.toUpperCase()}` : 'noma’lum';
      issues.push({
        id,
        fileName: file.name,
        reason: `${extText} formati hozircha qo‘llab-quvvatlanmaydi. Faqat PNG, JPG va WEBP rasmlarni yuklash mumkin.`,
        type: 'format',
      });
      continue;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      issues.push({
        id,
        fileName: file.name,
        reason: `Fayl hajmi ${formatBytes(file.size)} — ruxsat etilgan chegara ${MAX_FILE_SIZE_MB} MB.`,
        type: 'size',
      });
      continue;
    }

    if (existingCount + valid.length >= MAX_BATCH_FILES) {
      issues.push({
        id,
        fileName: file.name,
        reason: `Bir vaqtning o‘zida ko‘pi bilan ${MAX_BATCH_FILES} ta fayl qo‘shish mumkin.`,
        type: 'limit',
      });
      continue;
    }

    valid.push({ file, format });
  }

  return { valid, issues };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        reject(new Error('Rasm o‘lchamlarini aniqlab bo‘lmadi.'));
        return;
      }
      resolve(img);
    };
    img.onerror = () => {
      reject(new Error('Rasmni o‘qib bo‘lmadi. Fayl shikastlangan bo‘lishi mumkin.'));
    };
    img.src = src;
  });
}

export async function readImageDimensions(
  file: File
): Promise<{ width: number; height: number } | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(url);
    return { width: img.naturalWidth, height: img.naturalHeight };
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

export function sanitizeBaseName(filename: string): string {
  const lastDot = filename.lastIndexOf('.');
  const raw = lastDot > 0 ? filename.slice(0, lastDot) : filename;
  const cleaned = raw
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return cleaned || 'rasm';
}

export function buildOutputFilename(
  originalName: string,
  targetFormat: ImageFormat,
  suffix?: string
): string {
  const base = sanitizeBaseName(originalName);
  const ext = FORMAT_META[targetFormat].extension;
  return suffix ? `${base}-${suffix}.${ext}` : `${base}.${ext}`;
}

export interface ProcessProgress {
  percent: number;
  stageLabel: string;
}

export interface ProcessOverrides {
  crop?: CropRect | null;
  rotation?: number | null;
  flipHorizontal?: boolean | null;
  flipVertical?: boolean | null;
}

export async function processImageFile(
  file: File,
  sourceFormat: ImageFormat,
  options: TransformOptions,
  overrides: ProcessOverrides,
  onProgress?: (progress: ProcessProgress) => void
): Promise<ProcessedResult> {
  const startedAt = performance.now();
  const targetFormat: ImageFormat =
    options.targetFormat === 'original' ? sourceFormat : options.targetFormat;
  const formatMeta = FORMAT_META[targetFormat];

  onProgress?.({ percent: 12, stageLabel: 'Fayl o‘qilmoqda' });
  await nextFrame();

  const tempUrl = URL.createObjectURL(file);
  let img: HTMLImageElement;
  try {
    img = await loadImageElement(tempUrl);
    onProgress?.({ percent: 34, stageLabel: 'Tasvir dekodlandi' });
    await nextFrame();
  } catch (err) {
    URL.revokeObjectURL(tempUrl);
    throw err;
  }

  try {
    const natW = img.naturalWidth;
    const natH = img.naturalHeight;

    // 1. Source crop rectangle in natural pixels
    const activeCrop = overrides.crop ?? options.crop;
    const sx = activeCrop ? Math.max(0, Math.min(natW - 1, Math.round(activeCrop.x * natW))) : 0;
    const sy = activeCrop ? Math.max(0, Math.min(natH - 1, Math.round(activeCrop.y * natH))) : 0;
    const sw = activeCrop
      ? Math.max(1, Math.min(natW - sx, Math.round(activeCrop.width * natW)))
      : natW;
    const sh = activeCrop
      ? Math.max(1, Math.min(natH - sy, Math.round(activeCrop.height * natH)))
      : natH;

    // 2. Rotation & flip bounding box
    const rotationDeg = overrides.rotation ?? options.rotation ?? 0;
    const flipH = overrides.flipHorizontal ?? options.flipHorizontal ?? false;
    const flipV = overrides.flipVertical ?? options.flipVertical ?? false;
    const normalizedDeg = ((rotationDeg % 360) + 360) % 360;
    const rad = (normalizedDeg * Math.PI) / 180;

    let rotatedW: number;
    let rotatedH: number;
    if (normalizedDeg === 0 || normalizedDeg === 180) {
      rotatedW = sw;
      rotatedH = sh;
    } else if (normalizedDeg === 90 || normalizedDeg === 270) {
      rotatedW = sh;
      rotatedH = sw;
    } else {
      rotatedW = Math.max(1, Math.round(Math.abs(sw * Math.cos(rad)) + Math.abs(sh * Math.sin(rad))));
      rotatedH = Math.max(1, Math.round(Math.abs(sw * Math.sin(rad)) + Math.abs(sh * Math.cos(rad))));
    }

    // 3. Target output dimensions (resize or compress max-width)
    let outW = rotatedW;
    let outH = rotatedH;

    if (options.resizeEnabled) {
      const reqW = typeof options.resizeWidth === 'number' && options.resizeWidth > 0 ? options.resizeWidth : null;
      const reqH = typeof options.resizeHeight === 'number' && options.resizeHeight > 0 ? options.resizeHeight : null;

      if (options.maintainAspect) {
        if (reqW && reqH) {
          const ratio = Math.min(reqW / rotatedW, reqH / rotatedH);
          outW = Math.max(1, Math.round(rotatedW * ratio));
          outH = Math.max(1, Math.round(rotatedH * ratio));
        } else if (reqW) {
          outW = reqW;
          outH = Math.max(1, Math.round((rotatedH * reqW) / rotatedW));
        } else if (reqH) {
          outH = reqH;
          outW = Math.max(1, Math.round((rotatedW * reqH) / rotatedH));
        }
      } else {
        if (reqW) outW = reqW;
        if (reqH) outH = reqH;
      }
    } else if (
      typeof options.compressMaxWidth === 'number' &&
      options.compressMaxWidth > 0 &&
      rotatedW > options.compressMaxWidth
    ) {
      const ratio = options.compressMaxWidth / rotatedW;
      outW = options.compressMaxWidth;
      outH = Math.max(1, Math.round(rotatedH * ratio));
    }

    // Safety cap to prevent browser memory exhaustion
    if (outW > MAX_CANVAS_DIMENSION || outH > MAX_CANVAS_DIMENSION) {
      const clampRatio = Math.min(MAX_CANVAS_DIMENSION / outW, MAX_CANVAS_DIMENSION / outH);
      outW = Math.max(1, Math.round(outW * clampRatio));
      outH = Math.max(1, Math.round(outH * clampRatio));
    }

    onProgress?.({ percent: 60, stageLabel: 'Qayta ishlanmoqda' });
    await nextFrame();

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d', { alpha: formatMeta.supportsAlpha });
    if (!ctx) {
      throw new Error('Brauzer tasvirni qayta ishlash kontekstini ocha olmadi.');
    }

    if (!formatMeta.supportsAlpha) {
      ctx.fillStyle = options.backgroundColor || '#FFFFFF';
      ctx.fillRect(0, 0, outW, outH);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const scaleX = outW / rotatedW;
    const scaleY = outH / rotatedH;

    ctx.save();
    ctx.translate(outW / 2, outH / 2);
    ctx.scale(scaleX * (flipH ? -1 : 1), scaleY * (flipV ? -1 : 1));
    ctx.rotate(rad);
    ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
    ctx.restore();

    onProgress?.({ percent: 84, stageLabel: `${formatMeta.label} tayyorlanmoqda` });
    await nextFrame();

    const qualityFraction = formatMeta.supportsQuality
      ? Math.max(0.1, Math.min(1, options.quality / 100))
      : undefined;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (resultBlob) => {
          if (!resultBlob || resultBlob.size === 0) {
            reject(new Error(`${formatMeta.label} faylini yaratib bo‘lmadi.`));
            return;
          }
          resolve(resultBlob);
        },
        formatMeta.mime,
        qualityFraction
      );
    });

    // Release canvas bitmap memory explicitly
    canvas.width = 0;
    canvas.height = 0;

    onProgress?.({ percent: 100, stageLabel: 'Tayyor' });

    const suffixParts: string[] = [];
    if (options.resizeEnabled && (outW !== natW || outH !== natH)) {
      suffixParts.push(`${outW}x${outH}`);
    } else if (activeCrop) {
      suffixParts.push('kesilgan');
    } else if (targetFormat === sourceFormat && options.quality < 95 && formatMeta.supportsQuality) {
      suffixParts.push('siqilgan');
    }

    const resultUrl = URL.createObjectURL(blob);
    const filename = buildOutputFilename(
      file.name,
      targetFormat,
      suffixParts.length > 0 ? suffixParts.join('-') : undefined
    );

    return {
      blob,
      url: resultUrl,
      filename,
      format: targetFormat,
      size: blob.size,
      width: outW,
      height: outH,
      durationMs: Math.max(1, Math.round(performance.now() - startedAt)),
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 1 : 2)} MB`;
}

export function calculateSavings(
  originalBytes: number,
  newBytes: number
): { percent: number; deltaBytes: number; isSmaller: boolean; isSame: boolean } {
  if (originalBytes <= 0) {
    return { percent: 0, deltaBytes: 0, isSmaller: false, isSame: true };
  }
  const deltaBytes = originalBytes - newBytes;
  const percent = (Math.abs(deltaBytes) / originalBytes) * 100;
  return {
    percent: Number(percent.toFixed(1)),
    deltaBytes,
    isSmaller: deltaBytes > 0,
    isSame: deltaBytes === 0,
  };
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAllAsZip(
  items: QueueItem[],
  onProgress?: (percent: number) => void
): Promise<void> {
  const doneItems = items.filter((item) => item.status === 'done' && item.result);
  if (doneItems.length === 0) return;

  const zip = new JSZip();
  const usedNames = new Map<string, number>();

  for (const item of doneItems) {
    if (!item.result) continue;
    let name = item.result.filename;
    const count = usedNames.get(name.toLowerCase()) ?? 0;
    if (count > 0) {
      const dotIdx = name.lastIndexOf('.');
      const stem = dotIdx > 0 ? name.slice(0, dotIdx) : name;
      const ext = dotIdx > 0 ? name.slice(dotIdx) : '';
      name = `${stem} (${count + 1})${ext}`;
    }
    usedNames.set(item.result.filename.toLowerCase(), count + 1);
    zip.file(name, item.result.blob, { compression: 'STORE' });
  }

  const zipBlob = await zip.generateAsync(
    { type: 'blob', compression: 'STORE' },
    (meta) => onProgress?.(Math.round(meta.percent))
  );

  downloadBlob(zipBlob, `FileConvert-natijalar-${doneItems.length}.zip`);
}

/**
 * Generates a real, high-resolution geometric PNG File locally via canvas
 * so visitors can test real conversion, compression, and cropping immediately.
 */
export async function createSampleImageFile(): Promise<File> {
  const width = 1600;
  const height = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Namuna tasvir yaratib bo‘lmadi.');
  }

  // Sky gradient
  const sky = ctx.createLinearGradient(0, 0, width, height);
  sky.addColorStop(0, '#0f172a');
  sky.addColorStop(0.45, '#1d4ed8');
  sky.addColorStop(0.85, '#6d28d9');
  sky.addColorStop(1, '#c4b5fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Soft luminous orb
  const sun = ctx.createRadialGradient(1120, 310, 20, 1120, 310, 340);
  sun.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  sun.addColorStop(0.3, 'rgba(224, 231, 255, 0.55)');
  sun.addColorStop(1, 'rgba(124, 58, 237, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, width, height);

  // Distant mountain ridges
  const drawRidge = (points: Array<[number, number]>, color: string) => {
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (const [x, y] of points) {
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  drawRidge(
    [
      [0, 620],
      [280, 470],
      [540, 560],
      [860, 380],
      [1180, 520],
      [1420, 430],
      [1600, 500],
    ],
    'rgba(30, 41, 59, 0.55)'
  );

  drawRidge(
    [
      [0, 720],
      [220, 590],
      [480, 670],
      [760, 520],
      [1040, 650],
      [1340, 540],
      [1600, 620],
    ],
    'rgba(15, 23, 42, 0.8)'
  );

  drawRidge(
    [
      [0, 840],
      [340, 720],
      [680, 810],
      [980, 690],
      [1320, 790],
      [1600, 740],
    ],
    '#0b0f19'
  );

  // Crisp subtle geometric architecture arcs
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  for (let r = 120; r <= 360; r += 60) {
    ctx.beginPath();
    ctx.arc(420, 320, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Subtle fine noise so PNG size is realistic and demonstrates real compression savings
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  let seed = 42;
  for (let i = 0; i < data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = ((seed & 0xff) / 255 - 0.5) * 14;
    data[i] = Math.max(0, Math.min(255, data[i] + grain));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + grain));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + grain));
  }
  ctx.putImageData(imageData, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Namuna PNG yaratib bo‘lmadi.'))),
      'image/png'
    );
  });

  canvas.width = 0;
  canvas.height = 0;

  return new File([blob], 'namuna-toglar.png', { type: 'image/png', lastModified: Date.now() });
}
