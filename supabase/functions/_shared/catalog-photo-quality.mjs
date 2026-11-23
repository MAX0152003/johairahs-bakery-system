// Only allow audited retailer/manufacturer image origins; community images are comparison-only.
// Legacy Open Facts URLs are allowed as *current* only for replacement comparisons.
const publicHosts = new Set([
 'store.iloilosupermart.com','static.wixstatic.com',
 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com','assets.unileversolutions.com','www.milo.com.ph','aice.co.id','cdn.store-assets.com','media.staluciagrocers.com','ph-live-01.slatic.net',
]);
const deprecatedImageHosts = new Set([
 'images.openfoodfacts.org','static.openfoodfacts.org',
 'images.openbeautyfacts.org','static.openbeautyfacts.org',
 'images.openproductsfacts.org','static.openproductsfacts.org',
 'images.openpetfoodfacts.org','static.openpetfoodfacts.org',
]);
export function isDeprecatedCatalogImage(value) {
 try { return deprecatedImageHosts.has(new URL(value).hostname); } catch { return false }
}
export function safeCatalogImage(value, { current = false } = {}) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return '';
    const host = url.hostname;
    const imported = /^encrypted-tbn[0-9]+\.gstatic\.com$/.test(host) ||
      host === 'down-ph.img.susercontent.com' || host === 'www.google.com';
    if (!publicHosts.has(host) && !(current && (imported || deprecatedImageHosts.has(host)))) return '';
    if (host === 'store.iloilosupermart.com' && !url.pathname.startsWith('/wp-content/uploads/')) return '';
    if (host === 'static.wixstatic.com' && !url.pathname.startsWith('/media/')) return '';
    if (host === 'ddmmw-assets.s3.ap-southeast-1.amazonaws.com' && !url.pathname.startsWith('/products/')) return '';
    if (host === 'assets.unileversolutions.com' && !/^\/v1\/\d+\.(png|webp|jpg)$/i.test(url.pathname)) return '';
    if (host === 'www.milo.com.ph' && !url.pathname.startsWith('/sites/default/files/')) return '';
    if (host === 'cdn.store-assets.com' && !/^\/s\/377840\/i\/\d+\.(?:jpe?g|png|webp)$/i.test(url.pathname)) return '';
    if (host === 'media.staluciagrocers.com' && !/^\/products\/\d{8,14}-[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(url.pathname)) return '';
    if (host === 'ph-live-01.slatic.net' && !/^\/p\/[a-f0-9]{32}\.(?:jpe?g|png|webp)$/i.test(url.pathname)) return '';
    if (host === 'aice.co.id' && !/^\/cfind\/convert\/webp\/thumb\/images\/[a-z0-9_/-]+\.(?:png|jpg|jpeg)\.webp$/i.test(url.pathname)) return '';
    return url.href.length <= 700 ? url.href : '';
  } catch { return ''; }
}

const ascii = (bytes, offset, length) => String.fromCharCode(...bytes.subarray(offset, offset + length));

export function imageDimensions(bytes) {
  if (bytes.length < 24) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint32(0) === 0x89504e47 && view.getUint32(4) === 0x0d0a1a0a && ascii(bytes, 12, 4) === 'IHDR') {
    return { width: view.getUint32(16), height: view.getUint32(20) };
  }
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP' && bytes.length >= 30) {
    const chunk = ascii(bytes, 12, 4);
    if (chunk === 'VP8X') {
      const uint24 = offset => bytes[offset] + bytes[offset + 1] * 256 + bytes[offset + 2] * 65536;
      return { width: uint24(24) + 1, height: uint24(27) + 1 };
    }
    if (chunk === 'VP8L' && bytes[20] === 0x2f) {
      const dimensions = view.getUint32(21, true);
      return { width: (dimensions & 0x3fff) + 1, height: (dimensions >>> 14 & 0x3fff) + 1 };
    }
    if (chunk === 'VP8 ' && bytes[23] === 0x9d && bytes[24] === 0x01 && bytes[25] === 0x2a) {
      return { width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
  }
  if (view.getUint16(0) !== 0xffd8) return null;
  let offset = 2;
  while (offset + 8 < bytes.length && bytes[offset] === 0xff) {
    const marker = bytes[++offset];
    if (marker === 0xff) continue;
    offset++;
    if (marker === 0xda || marker === 0xd9) break;
    const length = view.getUint16(offset);
    if (length < 2) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 8) {
      return { width: view.getUint16(offset + 5), height: view.getUint16(offset + 3) };
    }
    offset += length;
  }
  return null;
}

export async function inspectCatalogImage(url, fetcher = fetch) {
  try {
    const response = await fetcher(url, {
      redirect: 'error', signal: AbortSignal.timeout(3300),
      headers: { Range: 'bytes=0-65535', Accept: 'image/jpeg,image/png,image/webp' },
    });
    if (!response.ok || !/^image\/(?:jpeg|png|webp)\b/i.test(response.headers.get('content-type') || '')) {
      await response.body?.cancel().catch(() => {});
      return response.ok || response.status === 404 || response.status === 410 ? { unavailable: true } : null;
    }
    if (!response.body) return null;
    const bytes = new Uint8Array(65536);
    const reader = response.body.getReader();
    let used = 0;
    try {
      while (used < bytes.length) {
        const chunk = await reader.read();
        if (chunk.done) break;
        const segment = chunk.value.subarray(0, bytes.length - used);
        bytes.set(segment, used);
        used += segment.length;
        const size = imageDimensions(bytes.subarray(0, used));
        if (size && size.width > 0 && size.height > 0 && size.width <= 10000 && size.height <= 10000) return size;
      }
    } finally { await reader.cancel().catch(() => {}); }
    return null;
  } catch { return null; }
}

export function isBetterCatalogPhoto(candidate, current) {
  if (!candidate?.width || !candidate?.height || Math.min(candidate.width, candidate.height) < 140 ||
      Math.max(candidate.width, candidate.height) < 320) return false;
  if (current?.unavailable) return true;
  if (!current?.width || !current?.height) return false;
  return candidate.width * candidate.height >= current.width * current.height * 1.35 &&
    Math.max(candidate.width, candidate.height) >= Math.max(current.width, current.height) * 1.1 &&
    Math.min(candidate.width, candidate.height) >= Math.min(current.width, current.height) * 0.9;
}
