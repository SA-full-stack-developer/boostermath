export const IMAGE_TYPES: readonly string[] = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_SIDE = 240;

type Render = (file: Blob, side: number) => Promise<string>;
export type ShrinkError = 'type' | 'size' | 'unreadable';

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

const render: Render = async (file, side) => {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(
    Math.max(1, Math.round(bitmap.width * scale)),
    Math.max(1, Math.round(bitmap.height * scale)),
  );
  const context = canvas.getContext('2d');
  if (!context) throw new Error('No 2D context');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return readAsDataUrl(await canvas.convertToBlob({ type: 'image/webp', quality: 0.85 }));
};

export const shrinkImage = async (
  file: File,
  draw = render,
): Promise<{ image: string } | { error: ShrinkError }> => {
  if (!IMAGE_TYPES.includes(file.type)) return { error: 'type' };
  if (file.size > MAX_IMAGE_BYTES) return { error: 'size' };
  try {
    const image = await draw(file, IMAGE_SIDE);
    return image.startsWith('data:image/') ? { image } : { error: 'unreadable' };
  } catch {
    return { error: 'unreadable' };
  }
};
