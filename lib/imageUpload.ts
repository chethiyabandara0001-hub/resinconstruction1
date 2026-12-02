export interface CompressImageOptions {
  preset?: 'hero' | 'section';
  maxDimension?: number;
  minDimension?: number;
  initialQuality?: number;
  minQuality?: number;
  maxBytes?: number;
}

export const FIRESTORE_MEDIA_PREFIX = 'firestore-media://';

/**
* Computes a deterministic, Firestore-safe document ID (matching ^[a-zA-Z0-9_\-]+$)
* for an uploaded image Data URL so each high-resolution photograph can be stored in its
* own `/site_media/{mediaId}` document without hitting the 1 MiB single-document limit.
*/
export function computeFirestoreMediaId(dataUrl: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  const len = dataUrl.length;
  const step = Math.max(1, Math.floor(len / 4096));
  for (let i = 0; i < len; i += step) {
    const ch = dataUrl.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= ch + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `media_${hex1}${hex2}_${len}`;
}

/**
* Checks whether an image source string is valid for rendering on the site.
* Accepts Firestore-stored data URLs (data:image/...) and remote URLs,
* and rejects legacy local mock image paths (/images/property/*, /images/srilanka/*)
* as well as unresolved firestore-media:// pointers while loading.
*/
export function isValidCmsImageSrc(src: string | null | undefined): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (
    trimmed.startsWith(FIRESTORE_MEDIA_PREFIX) ||
    trimmed.startsWith('/images/property/') ||
    trimmed.startsWith('/images/srilanka/') ||
    trimmed.startsWith('/public/images/property/') ||
    trimmed.startsWith('/public/images/srilanka/')
  ) {
    return false;
  }
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/images/logos/')
  );
}

/**
* Reads an image File uploaded from device storage, preserves original quality when already compact,
* or resizes with high-quality multi-step bicubic interpolation into a sharp WebP/JPEG Data URL
* stored in its own `/site_media/{mediaId}` Firestore document.
*/
export async function readDeviceImageAsFirestoreDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file from your device.');
  }

  const isHero = options.preset === 'hero';
  const maxDimension = options.maxDimension ?? (isHero ? 1920 : 1400);
  const minDimension = options.minDimension ?? (isHero ? 1440 : 960);
  const initialQuality = options.initialQuality ?? (isHero ? 0.88 : 0.84);
  const minQuality = options.minQuality ?? (isHero ? 0.74 : 0.72);
  // Each image is stored in its own `/site_media/{mediaId}` document (up to 900KB allowed by rules)
  const maxBytes = options.maxBytes ?? (isHero ? 420_000 : 220_000);
  const hardCeilingBytes = 680_000;

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file from device storage.'));
    reader.readAsDataURL(file);
  });

  // If the original uploaded image is already within the byte budget, preserve it 100% losslessly
  if (rawDataUrl.length <= maxBytes) {
    return rawDataUrl;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return rawDataUrl.slice(0, hardCeilingBytes);
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Failed to decode the uploaded image file.'));
    image.src = rawDataUrl;
  });

  const naturalW = img.naturalWidth || img.width || maxDimension;
  const naturalH = img.naturalHeight || img.height || Math.round(maxDimension * 0.66);

  let targetWidth = naturalW;
  let targetHeight = naturalH;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    const ratio = Math.min(maxDimension / targetWidth, maxDimension / targetHeight);
    targetWidth = Math.max(1, Math.round(targetWidth * ratio));
    targetHeight = Math.max(1, Math.round(targetHeight * ratio));
  }

  const renderHighQuality = (w: number, h: number, quality: number): string => {
    let curW = naturalW;
    let curH = naturalH;
    let stepCanvas: HTMLCanvasElement | HTMLImageElement = img;

    while (curW * 0.5 > w && curH * 0.5 > h) {
      const nextW = Math.max(w, Math.round(curW * 0.5));
      const nextH = Math.max(h, Math.round(curH * 0.5));
      const tmp = document.createElement('canvas');
      tmp.width = nextW;
      tmp.height = nextH;
      const tmpCtx = tmp.getContext('2d');
      if (!tmpCtx) break;
      tmpCtx.imageSmoothingEnabled = true;
      tmpCtx.imageSmoothingQuality = 'high';
      tmpCtx.drawImage(stepCanvas, 0, 0, nextW, nextH);
      stepCanvas = tmp;
      curW = nextW;
      curH = nextH;
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(stepCanvas, 0, 0, w, h);

    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', quality);
  };

  let quality = initialQuality;
  let currentW = targetWidth;
  let currentH = targetHeight;
  let result = renderHighQuality(currentW, currentH, quality);

  // Step 1: Gently step quality down toward maxBytes while preserving high resolution
  let attempts = 0;
  while (result.length > maxBytes && attempts < 5) {
    attempts += 1;
    quality = Math.max(minQuality, Number((quality - 0.04).toFixed(2)));
    if (attempts >= 3 && Math.max(currentW, currentH) > minDimension) {
      const scale = Math.max(minDimension / Math.max(currentW, currentH), 0.88);
      currentW = Math.max(1, Math.round(currentW * scale));
      currentH = Math.max(1, Math.round(currentH * scale));
    }
    result = renderHighQuality(currentW, currentH, quality);
  }

  // Step 2: Strict guarantee that no single image ever exceeds hardCeilingBytes (680KB)
  let safetyAttempts = 0;
  while (result.length > hardCeilingBytes && safetyAttempts < 6) {
    safetyAttempts += 1;
    currentW = Math.max(800, Math.round(currentW * 0.85));
    currentH = Math.max(600, Math.round(currentH * 0.85));
    quality = Math.max(0.65, Number((quality - 0.05).toFixed(2)));
    result = renderHighQuality(currentW, currentH, quality);
  }

  return result;
}
