export type ImageFormat = 'png' | 'jpg' | 'webp';

export type OutputFormatOption = ImageFormat | 'original';

export type ToolCategory = 'convert' | 'edit';

export type ToolId =
  | 'png-to-jpg'
  | 'jpg-to-png'
  | 'png-to-webp'
  | 'jpg-to-webp'
  | 'webp-to-png'
  | 'webp-to-jpg'
  | 'resize'
  | 'compress'
  | 'quality'
  | 'crop'
  | 'rotate';

export type AccentTone = 'blue' | 'violet';

export interface CropRect {
  /** Normalized 0..1 coordinates relative to the original unrotated image */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TransformOptions {
  targetFormat: OutputFormatOption;
  quality: number; // 10..100
  backgroundColor: string; // Used when encoding to JPG (no alpha)
  resizeEnabled: boolean;
  resizeWidth: number | '';
  resizeHeight: number | '';
  maintainAspect: boolean;
  resizePreset: string;
  compressPreset: 'light' | 'balanced' | 'strong' | 'custom';
  compressMaxWidth: number | '';
  rotation: number; // Any degree (e.g., 0, 90, 180, 270 or fine-tuned)
  flipHorizontal: boolean;
  flipVertical: boolean;
  crop: CropRect | null;
}

export interface ToolDefinition {
  id: ToolId;
  category: ToolCategory;
  title: string;
  shortLabel: string;
  description: string;
  accent: AccentTone;
  sourceFormats: ImageFormat[];
  defaultTargetFormat: OutputFormatOption;
  /** Default option overrides applied when activating this tool */
  defaultOptions?: Partial<TransformOptions>;
  /** Format badge text (rendered as clean unboxed typographic text) */
  fromLabel?: string;
  toLabel?: string;
}

export interface ProcessedResult {
  blob: Blob;
  url: string;
  filename: string;
  format: ImageFormat;
  size: number;
  width: number;
  height: number;
  durationMs: number;
}

export type QueueItemStatus = 'queued' | 'processing' | 'done' | 'error';

export interface QueueItem {
  id: string;
  file: File;
  name: string;
  size: number;
  sourceFormat: ImageFormat;
  previewUrl: string;
  width: number | null;
  height: number | null;
  status: QueueItemStatus;
  progress: number;
  stageLabel: string;
  /** Optional per-file crop override (normalized 0..1) */
  customCrop: CropRect | null;
  /** Optional per-file rotation/flip override if adjusted in crop modal */
  customRotation: number | null;
  customFlipH: boolean | null;
  customFlipV: boolean | null;
  result: ProcessedResult | null;
  errorMessage: string | null;
  warningMessage: string | null;
}

export interface ValidationIssue {
  id: string;
  fileName: string;
  reason: string;
  type: 'format' | 'size' | 'empty' | 'limit';
}
