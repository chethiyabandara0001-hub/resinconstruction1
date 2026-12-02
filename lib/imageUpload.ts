export interface CompressImageOptions {
  maxDimension?: number;
  initialQuality?: number;
  maxBytes?: number;
}

/**
 * Checks whether an image source string is valid for rendering on the site.
 * Accepts Firestore-stored data URLs (data:image/...) as well as local/HTTPS paths.
 */
export function isValidCmsImageSrc(src: string | null | undefined): src is string {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  return (
    trimmed.startsWith('data:image/') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

/**
 * Reads an image File uploaded from device storage, resizes and compresses it
 * via HTML5 Canvas into a compact Data URL (data:image/jpeg;base64,... or data:image/webp;base64,...)
 * suitable for direct storage in Firestore documents (site_content/main) and instant real-time UI syncing.
 */
export async function readDeviceImageAsFirestoreDataUrl(
  file: File,
  options: CompressImageOptions = {}
): Promise<string> {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('Please select a valid image file from your device.');
  }

  const maxDimension = options.maxDimension ?? 1200;
  const initialQuality = options.initialQuality ?? 0.72;
  const maxBytes = options.maxBytes ?? 75_000;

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

  // For small SVG files, keep the original data URL if already under maxBytes
  if (file.type === 'image/svg+xml' && rawDataUrl.length <= maxBytes) {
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

  let targetWidth = img.naturalWidth || img.width || 1200;
  let targetHeight = img.naturalHeight || img.height || 800;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    const ratio = Math.min(maxDimension / targetWidth, maxDimension / targetHeight);
    targetWidth = Math.max(1, Math.round(targetWidth * ratio));
    targetHeight = Math.max(1, Math.round(targetHeight * ratio));
  }

  const renderAtScale = (w: number, h: number, quality: number): string => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return rawDataUrl;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp')) {
      return webp;
    }
    return canvas.toDataURL('image/jpeg', quality);
  };

  let quality = initialQuality;
  let currentW = targetWidth;
  let currentH = targetHeight;
  let result = renderAtScale(currentW, currentH, quality);

  // Progressively step down quality/resolution if needed so Firestore document stays well under 1MB
  let attempts = 0;
  while (result.length > maxBytes && attempts < 5) {
    attempts += 1;
    quality = Math.max(0.45, quality - 0.1);
    if (attempts >= 3) {
      currentW = Math.max(480, Math.round(currentW * 0.8));
      currentH = Math.max(320, Math.round(currentH * 0.8));
    }
    result = renderAtScale(currentW, currentH, quality);
  }

  return result;
}
