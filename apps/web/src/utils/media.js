const CLOUDINARY = 'res.cloudinary.com';

export const isCloudinary = (url) => typeof url === 'string' && url.includes(CLOUDINARY) && url.includes('/upload/');
export const isGif = (url) => typeof url === 'string' && /\.gif($|\?)/i.test(url);
export const isVideo = (url) => typeof url === 'string' && /\.(mp4|webm|mov)($|\?)/i.test(url);

/** Insert Cloudinary transformations right after /upload/ (once). */
export function cld(url, transform) {
    if (!isCloudinary(url)) return url || '';
    if (/\/upload\/[^/]*(f_auto|q_auto|w_\d)/.test(url)) return url;
    return url.replace('/upload/', `/upload/${transform}/`);
}

/** Optimized still image (auto format & quality, width-limited). */
export const imageUrl = (url, width = 1200) => cld(url, `f_auto,q_auto,c_limit,w_${width}`);

export const srcSet = (url, widths = [480, 800, 1200, 1600]) =>
    isCloudinary(url) ? widths.map((w) => `${imageUrl(url, w)} ${w}w`).join(', ') : undefined;

/**
 * Animated GIFs are typically 5–20 MB. Cloudinary can serve the same animation
 * as a short MP4/WebM video, usually 90%+ smaller.
 */
export function gifAsVideo(url, width = 1000) {
    if (!isCloudinary(url) || !isGif(url)) return null;
    const base = url.replace(/\.gif(\?.*)?$/i, '');
    return {
        webm: cld(base + '.webm', `q_auto,c_limit,w_${width}`),
        mp4: cld(base + '.mp4', `q_auto,c_limit,w_${width}`),
        poster: cld(base + '.jpg', `f_auto,q_auto,c_limit,w_${width},pg_1`),
    };
}

// Back-compat helper used by older code
export const optimizeImage = (url) => imageUrl(url);
