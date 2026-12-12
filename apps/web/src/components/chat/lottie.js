// Loads the dotlottie web component once, on demand (pinned version, off the critical path).
const SRC = 'https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-wc@0.12.2/dist/dotlottie-wc.js';

export const isLottie = (url) => !!url && (/\.(lottie|json)($|\?)/i.test(url) || url.includes('lottie.host'));

export function loadLottie() {
    if (typeof window === 'undefined') return;
    if (window.customElements?.get('dotlottie-wc') || document.getElementById('dotlottie-wc')) return;
    const s = document.createElement('script');
    s.id = 'dotlottie-wc';
    s.type = 'module';
    s.src = SRC;
    document.head.appendChild(s);
}

/** Load after the page is idle so it never delays the first paint. */
export function loadLottieWhenIdle() {
    if (typeof window === 'undefined') return;
    const go = () => loadLottie();
    if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 3000 });
    else setTimeout(go, 1500);
}
