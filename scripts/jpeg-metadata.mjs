// Preserve the compressed image and color profile. Keep only orientation from EXIF.
export function removeJpegMetadata(image) {
  const segments = [image.subarray(0, 2)];
  let offset = 2;
  while (offset + 4 <= image.length && image[offset] === 0xff) {
    const marker = image[offset + 1];
    if (marker === 0xda || marker === 0xd9) break;
    const end = offset + 2 + image.readUInt16BE(offset + 2);
    if (end < offset + 4 || end > image.length) throw new Error('Invalid JPEG segment');
    const segment = image.subarray(offset, end);
    if (marker === 0xe1 && segment.subarray(4, 10).equals(Buffer.from('Exif\0\0'))) {
      const orientation = readOrientation(segment.subarray(10));
      if (orientation > 1 && orientation <= 8) {
        const exif = Buffer.from('ffe100224578696600004d4d002a00000008000101120003000000010000000000000000', 'hex');
        exif.writeUInt16BE(orientation, 28);
        segments.push(exif);
      }
    } else if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) {
      segments.push(segment);
    }
    offset = end;
  }
  segments.push(image.subarray(offset));
  return Buffer.concat(segments);
}

function readOrientation(tiff) {
  const littleEndian = tiff.toString('ascii', 0, 2) === 'II';
  const read16 = (offset) => littleEndian ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset);
  const read32 = (offset) => littleEndian ? tiff.readUInt32LE(offset) : tiff.readUInt32BE(offset);
  if (tiff.length < 8 || read16(2) !== 42) return 1;
  const directory = read32(4);
  if (directory + 2 > tiff.length) return 1;
  const entries = read16(directory);
  for (let index = 0; index < entries; index++) {
    const offset = directory + 2 + index * 12;
    if (offset + 12 > tiff.length) break;
    if (read16(offset) === 0x112 && read16(offset + 2) === 3 && read32(offset + 4) === 1) {
      return read16(offset + 8);
    }
  }
  return 1;
}
