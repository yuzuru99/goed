export const MAX_PHOTO_EDGE = 1600;
export const PHOTO_QUALITY = 0.85;

export function fitWithin(width, height, maxEdge = MAX_PHOTO_EDGE) {
  const scale = Math.min(1, maxEdge / width, maxEdge / height);
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function preparePhoto(file, {
  createImageBitmap = globalThis.createImageBitmap,
  createCanvas = (width, height) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
} = {}) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height);
    const canvas = createCanvas(width, height);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('The photo could not be prepared.')), 'image/jpeg', PHOTO_QUALITY);
    });
  } finally {
    bitmap.close?.();
  }
}
