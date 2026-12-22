import { ImageFormat, ToolDefinition, ToolId, TransformOptions } from '../types/converter';

export const SUPPORTED_IMAGE_FORMATS: ImageFormat[] = ['png', 'jpg', 'webp'];

export const FORMAT_META: Record<
  ImageFormat,
  { label: string; mime: string; extension: string; supportsAlpha: boolean; supportsQuality: boolean }
> = {
  png: {
    label: 'PNG',
    mime: 'image/png',
    extension: 'png',
    supportsAlpha: true,
    supportsQuality: false,
  },
  jpg: {
    label: 'JPG',
    mime: 'image/jpeg',
    extension: 'jpg',
    supportsAlpha: false,
    supportsQuality: true,
  },
  webp: {
    label: 'WEBP',
    mime: 'image/webp',
    extension: 'webp',
    supportsAlpha: true,
    supportsQuality: true,
  },
};

export const MAX_FILE_SIZE_MB = 25;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const MAX_BATCH_FILES = 20;
export const MAX_CANVAS_DIMENSION = 8192;

export const DEFAULT_OPTIONS: TransformOptions = {
  targetFormat: 'webp',
  quality: 82,
  backgroundColor: '#FFFFFF',
  resizeEnabled: false,
  resizeWidth: '',
  resizeHeight: '',
  maintainAspect: true,
  resizePreset: 'custom',
  compressPreset: 'balanced',
  compressMaxWidth: '',
  rotation: 0,
  flipHorizontal: false,
  flipVertical: false,
  crop: null,
};

export const COMPRESS_PRESETS = [
  {
    id: 'light' as const,
    label: 'Yengil',
    quality: 90,
    hint: 'Yuqori aniqlik, ozroq siqish',
  },
  {
    id: 'balanced' as const,
    label: 'Muvozanatli',
    quality: 75,
    hint: 'Sifat va hajm uyg‘unligi',
  },
  {
    id: 'strong' as const,
    label: 'Kuchli',
    quality: 52,
    hint: 'Eng kichik fayl hajmi',
  },
];

export const RESIZE_PRESETS = [
  { id: 'custom', label: 'Ixtiyoriy', width: '', height: '' },
  { id: 'fhd', label: '1920 × 1080 (Full HD)', width: 1920, height: 1080 },
  { id: 'hd', label: '1280 × 720 (HD)', width: 1280, height: 720 },
  { id: 'square', label: '1080 × 1080 (Kvadrat)', width: 1080, height: 1080 },
  { id: 'web', label: '800 × 600 (Veb)', width: 800, height: 600 },
  { id: 'thumb', label: '512 × 512 (Kichik)', width: 512, height: 512 },
];

export const CORE_TOOLS: ToolDefinition[] = [
  {
    id: 'png-to-jpg',
    category: 'convert',
    title: 'PNG → JPG',
    shortLabel: 'PNG dan JPG ga',
    description: 'Shaffof fonni oq yoki tanlangan rangga almashtirib, ixcham JPG formatiga o‘tkazing.',
    accent: 'blue',
    sourceFormats: ['png'],
    defaultTargetFormat: 'jpg',
    fromLabel: 'PNG',
    toLabel: 'JPG',
    defaultOptions: { targetFormat: 'jpg', quality: 88, backgroundColor: '#FFFFFF' },
  },
  {
    id: 'jpg-to-png',
    category: 'convert',
    title: 'JPG → PNG',
    shortLabel: 'JPG dan PNG ga',
    description: 'JPG rasmlarni yo‘qotishsiz siqiladigan va tahrirlashga qulay PNG formatiga aylantiring.',
    accent: 'blue',
    sourceFormats: ['jpg'],
    defaultTargetFormat: 'png',
    fromLabel: 'JPG',
    toLabel: 'PNG',
    defaultOptions: { targetFormat: 'png' },
  },
  {
    id: 'png-to-webp',
    category: 'convert',
    title: 'PNG → WEBP',
    shortLabel: 'PNG dan WEBP ga',
    description: 'Shaffoflikni saqlagan holda saytlar uchun ancha yengil WEBP tasvir yarating.',
    accent: 'blue',
    sourceFormats: ['png'],
    defaultTargetFormat: 'webp',
    fromLabel: 'PNG',
    toLabel: 'WEBP',
    defaultOptions: { targetFormat: 'webp', quality: 84 },
  },
  {
    id: 'jpg-to-webp',
    category: 'convert',
    title: 'JPG → WEBP',
    shortLabel: 'JPG dan WEBP ga',
    description: 'Ko‘rinish sifatini deyarli o‘zgartirmasdan JPG fayllarni zamonaviy WEBP ga siqing.',
    accent: 'blue',
    sourceFormats: ['jpg'],
    defaultTargetFormat: 'webp',
    fromLabel: 'JPG',
    toLabel: 'WEBP',
    defaultOptions: { targetFormat: 'webp', quality: 82 },
  },
  {
    id: 'webp-to-png',
    category: 'convert',
    title: 'WEBP → PNG',
    shortLabel: 'WEBP dan PNG ga',
    description: 'WEBP rasmlarni barcha dastur va qurilmalarda ochiladigan PNG formatiga o‘tkazing.',
    accent: 'blue',
    sourceFormats: ['webp'],
    defaultTargetFormat: 'png',
    fromLabel: 'WEBP',
    toLabel: 'PNG',
    defaultOptions: { targetFormat: 'png' },
  },
  {
    id: 'webp-to-jpg',
    category: 'convert',
    title: 'WEBP → JPG',
    shortLabel: 'WEBP dan JPG ga',
    description: 'WEBP tasvirlarni chop etish va ulashish uchun universal JPG formatiga aylantiring.',
    accent: 'blue',
    sourceFormats: ['webp'],
    defaultTargetFormat: 'jpg',
    fromLabel: 'WEBP',
    toLabel: 'JPG',
    defaultOptions: { targetFormat: 'jpg', quality: 88, backgroundColor: '#FFFFFF' },
  },
  {
    id: 'resize',
    category: 'edit',
    title: 'Rasm hajmini o‘zgartirish',
    shortLabel: 'O‘lchamni o‘zgartirish',
    description: 'Eni va bo‘yini pikselda aniq belgilang, nisbatni saqlang yoki tayyor shablon tanlang.',
    accent: 'violet',
    sourceFormats: ['png', 'jpg', 'webp'],
    defaultTargetFormat: 'original',
    defaultOptions: { targetFormat: 'original', resizeEnabled: true, maintainAspect: true },
  },
  {
    id: 'compress',
    category: 'edit',
    title: 'Rasmni siqish',
    shortLabel: 'Siqish',
    description: 'Yengil, muvozanatli yoki kuchli daraja bilan fayl hajmini sezilarli kamaytiring.',
    accent: 'violet',
    sourceFormats: ['png', 'jpg', 'webp'],
    defaultTargetFormat: 'original',
    defaultOptions: { targetFormat: 'original', compressPreset: 'balanced', quality: 72 },
  },
  {
    id: 'quality',
    category: 'edit',
    title: 'Rasm sifatini sozlash',
    shortLabel: 'Sifatni sozlash',
    description: '10% dan 100% gacha aniq slayder yordamida sifat va hajm o‘rtasidagi muvozanatni tanlang.',
    accent: 'violet',
    sourceFormats: ['png', 'jpg', 'webp'],
    defaultTargetFormat: 'original',
    defaultOptions: { targetFormat: 'original', quality: 80 },
  },
  {
    id: 'crop',
    category: 'edit',
    title: 'Rasmni kesish',
    shortLabel: 'Kesish',
    description: 'Kerakli sohani sichqoncha bilan belgilang yoki 1:1, 4:3, 16:9 nisbatlarda qirqing.',
    accent: 'violet',
    sourceFormats: ['png', 'jpg', 'webp'],
    defaultTargetFormat: 'original',
    defaultOptions: { targetFormat: 'original' },
  },
  {
    id: 'rotate',
    category: 'edit',
    title: 'Rasmni aylantirish',
    shortLabel: 'Aylantirish',
    description: 'Tasvirni 90°, 180°, ixtiyoriy burchakka buring yoki gorizontal va vertikal aks ettiring.',
    accent: 'violet',
    sourceFormats: ['png', 'jpg', 'webp'],
    defaultTargetFormat: 'original',
    defaultOptions: { targetFormat: 'original', rotation: 90 },
  },
];

/**
 * Extensible registry so additional client-side or worker-based formats
 * (e.g., AVIF, PDF, SVG) can be plugged in cleanly in the future without
 * changing UI orchestration.
 */
class ToolRegistry {
  private tools: Map<ToolId, ToolDefinition>;

  constructor(initialTools: ToolDefinition[]) {
    this.tools = new Map(initialTools.map((tool) => [tool.id, tool]));
  }

  getAll(): ToolDefinition[] {
    return Array.from(this.tools.values());
  }

  getByCategory(category: ToolDefinition['category']): ToolDefinition[] {
    return this.getAll().filter((tool) => tool.category === category);
  }

  getById(id: ToolId): ToolDefinition {
    return this.tools.get(id) ?? CORE_TOOLS[0];
  }

  register(tool: ToolDefinition): void {
    this.tools.set(tool.id, tool);
  }
}

export const toolRegistry = new ToolRegistry(CORE_TOOLS);
