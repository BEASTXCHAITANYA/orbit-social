const MAX_EDGE = 1280;
const MAX_BYTES = 2 * 1024 * 1024; // must match the backend limit

/**
 * Shrinks a photo in the browser before upload: a 5 MB phone picture becomes
 * roughly 200 KB, which keeps posting and the feed fast.
 * @returns {Promise<{file: File, width: number, height: number}>}
 */
export async function prepareImage(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('This image format is not supported. Try a JPEG or PNG.');
  }

  // Redrawing a GIF would drop its animation, so it is sent unchanged.
  if (file.type === 'image/gif') {
    if (file.size > MAX_BYTES) throw new Error('GIFs must be smaller than 2 MB.');
    return { file, width: bitmap.width, height: bitmap.height };
  }

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  // JPEG has no transparency; without this, clear areas would turn black.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', 0.82);
  });
  if (!blob || blob.size > MAX_BYTES) throw new Error('This image is too large to upload.');
  return {
    file: new File([blob], 'photo.jpg', { type: 'image/jpeg' }),
    width: canvas.width,
    height: canvas.height,
  };
}
