import { localizeInterface } from '../data/interfaceKannada';
import type { Language } from '../types';

/** Image rules and processing for citizen photos. */

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const ACCEPT_ATTR = ALLOWED_IMAGE_TYPES.join(',');
export const MAX_FILE_MB = 10;
export const MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024;
/** The longest side must be at least this many pixels, otherwise the problem is unlikely to be visible. */
export const MIN_SIDE_PX = 320;
/** Stored photos are scaled so their longest side is at most this. */
const MAX_SIDE_PX = 1280;
const JPEG_QUALITY = 0.8;

/** A processed photo held in the report draft until it is submitted. */
export interface ReportPhoto {
  blob: Blob;
  width: number;
  height: number;
  /** Original file name, for display only. */
  name: string;
}

/** Error whose message is safe and helpful to show to a citizen as is. */
export class ImageError extends Error {}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : '';
}

function detectType(file: File): string {
  if (file.type) return file.type.toLowerCase();
  const ext = extensionOf(file.name);
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'png') return 'image/png';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'heic') return 'image/heic';
  if (ext === 'heif') return 'image/heif';
  return '';
}

/** Checks type and size before any work is done. Returns a helpful message, or null if the file is acceptable. */
export function validateImageFile(file: File, language: Language = 'en'): string | null {
  if (file.size === 0) return 'That file is empty. Please choose a different photo or take a new one.';
  const type = detectType(file);
  if (type === 'image/heic' || type === 'image/heif') {
    return 'HEIC photos are not supported. Please choose a JPG, PNG or WebP photo, or take a new photo with the camera button.';
  }
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(type)) {
    const ext = extensionOf(file.name);
    const what = type.startsWith('image/') ? `${type.slice(6).toUpperCase()} images` : ext ? `.${ext} files` : 'That kind of file';
    return localizeInterface('{format} cannot be used here. Please choose a JPG, PNG or WebP photo.', language, { format: what });
  }
  if (file.size > MAX_FILE_BYTES) {
    return localizeInterface('That photo is {size}, which is over the {max} MB limit. Please choose a smaller photo or take a new one.', language, {
      size: formatBytes(file.size),
      max: MAX_FILE_MB,
    });
  }
  return null;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new ImageError('We could not open that photo. It may be damaged. Please try another one.'));
    };
    img.src = url;
  });
}

/** Validates, then scales the photo down to a JPEG blob. Throws `ImageError` with a user-friendly message. */
export async function processImage(file: File, language: Language = 'en'): Promise<ReportPhoto> {
  const problem = validateImageFile(file, language);
  if (problem) throw new ImageError(problem);

  const img = await loadImage(file);
  const longest = Math.max(img.naturalWidth, img.naturalHeight);
  if (longest < MIN_SIDE_PX) {
    throw new ImageError(
      localizeInterface(
        'That photo is very small ({width} by {height} pixels). Please choose a clearer photo, at least {min} pixels wide.',
        language,
        {
          width: img.naturalWidth,
          height: img.naturalHeight,
          min: MIN_SIDE_PX,
        },
      ),
    );
  }

  const scale = Math.min(1, MAX_SIDE_PX / longest);
  const width = Math.max(1, Math.round(img.naturalWidth * scale));
  const height = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ImageError('Your browser could not prepare the photo. Please try again or use a different browser.');
  ctx.fillStyle = '#fff'; // transparent PNGs become white, not black
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY));
  if (!blob) throw new ImageError('Your browser could not prepare the photo. Please try again.');
  return { blob, width, height, name: file.name || 'photo.jpg' };
}

/** Used only as a fallback when IndexedDB is unavailable. */
export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body = ''] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(head)?.[1] ?? 'image/jpeg';
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}
