export interface CompressImageOptions {
  preset?: 'hero' | 'section';
  maxDimension?: number;
  minDimension?: number;
  initialQuality?: number;
  minQuality?: number;
  maxBytes?: number;
}

/**
 * Checks whether an image source string is valid for rendering on the site.
 * Accepts Firestore-stored data URLs (data:image/...) and remote URLs,
 * and rejects legacy local mock image paths (/images/property/*, /images/srilanka/*).
 */
export function isValidCmsImageSrc(src: string | null | undefined): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  if (!trimmed) return false;
  if (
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
 * suitable for Firestore storage (site_content/main) and real-time UI syncing.
 */
export async function readDeviceImageAsFirestoreDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file from your device.');
  }

  const isHero = options.preset === 'hero';
  const maxDimension = options.maxDimension ?? (isHero ? 1920 : 1280);
  const minDimension = options.minDimension ?? (isHero ? 1600 : 960);
  const initialQuality = options.initialQuality ?? (isHero ? 0.88 : 0.82);
  const minQuality = options.minQuality ?? (isHero ? 0.78 : 0.72);
  const maxBytes = options.maxBytes ?? (isHero ? 145_000 : 55_000);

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
    return rawDataUrl;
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

  /**
   * Uses high-quality stepped downsampling when reducing very large (e.g. 4K+) photos
   * so fine coastal details, palm fronds, and architectural edges remain razor-sharp.
   */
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

  // Gently step quality down only to minQuality without destroying resolution
  let attempts = 0;
  while (result.length > maxBytes && attempts < 4) {
    attempts += 1;
    quality = Math.max(minQuality, Number((quality - 0.03).toFixed(2)));
    if (attempts >= 3 && Math.max(currentW, currentH) > minDimension) {
      const scale = Math.max(minDimension / Math.max(currentW, currentH), 0.88);
      currentW = Math.max(1, Math.round(currentW * scale));
      currentH = Math.max(1, Math.round(currentH * scale));
    }
    result = renderHighQuality(currentW, currentH, quality);
  }

  return result;
}
