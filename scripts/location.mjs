// Finds and removes the place a photo was taken. Phones save it inside every picture.
// Run `npm run strip-location` after adding photos. Videos need ffmpeg installed.
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SIZES = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8 };

/** The GPS entries in a photo's Exif block, or null. */
function gps(file) {
  const start = file.indexOf('Exif\0\0', 0, 'latin1') + 6;
  if (start < 6) return null;
  const order = file.toString('latin1', start, start + 2);
  if (order !== 'II' && order !== 'MM') return null;
  const u16 = (at) => (order === 'II' ? file.readUInt16LE(start + at) : file.readUInt16BE(start + at));
  const u32 = (at) => (order === 'II' ? file.readUInt32LE(start + at) : file.readUInt32BE(start + at));
  const list = u32(4);
  for (let i = 0; i < u16(list); i++) {
    const entry = list + 2 + i * 12;
    if (u16(entry) !== 0x8825) continue;
    const at = u32(entry + 8);
    return { start, at, count: u16(at), u16, u32 };
  }
  return null;
}

const isPhoto = (path) => /\.(jpe?g|png|webp|heic)$/i.test(path);
const isVideo = (path) => /\.(mp4|mov|m4v)$/i.test(path);

export function hasLocation(path) {
  const file = readFileSync(path);
  if (isVideo(path)) return file.includes('\xa9xyz', 0, 'latin1') || file.includes('location.ISO6709');
  return (gps(file)?.count ?? 0) > 0;
}

export const media = (folder) =>
  readdirSync(folder, { recursive: true })
    .map((name) => join(folder, name))
    .filter((path) => isPhoto(path) || isVideo(path));

function strip(path) {
  if (isVideo(path)) {
    const clean = path.replace(/\.\w+$/, '.clean.mp4');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path, '-map', '0:v', '-map', '0:a?', '-c', 'copy', '-map_metadata', '-1', '-movflags', '+faststart', clean]);
    return renameSync(clean, path);
  }
  const file = readFileSync(path);
  const { start, at, count, u16, u32 } = gps(file);
  for (let i = 0; i < count; i++) {
    const entry = at + 2 + i * 12;
    const length = (SIZES[u16(entry + 2)] ?? 1) * u32(entry + 4);
    if (length > 4) file.fill(0, start + u32(entry + 8), start + u32(entry + 8) + length);
    file.fill(0, start + entry, start + entry + 12);
  }
  file.fill(0, start + at, start + at + 2);
  writeFileSync(path, file);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const found = media('assets').filter(hasLocation);
  for (const path of found) {
    strip(path);
    console.log(hasLocation(path) ? `Could not clean ${path}` : `Cleaned ${path}`);
  }
  console.log(`${found.length} files had a location.`);
}
