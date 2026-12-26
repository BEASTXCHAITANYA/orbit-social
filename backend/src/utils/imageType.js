/**
 * Detects the image type from its leading bytes. The Content-Type sent by the
 * browser can be forged, so it is not trusted.
 * @returns {string|null} MIME type, or null when the format is not supported
 */
export function detectImageType(buffer) {
  const ascii = (start, end) => buffer.toString('latin1', start, end);
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg';
  if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') return 'image/png';
  if (ascii(0, 4) === 'GIF8') return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  return null;
}
