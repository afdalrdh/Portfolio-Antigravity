import { publicApi } from './api';
import { prefetch } from './data';

/** Data each public route needs, keyed the same way the pages call useData(). */
export function prefetchRoute(path = '') {
    const p = path.split('?')[0].replace(/\/$/, '') || '/';
    if (p === '/') return prefetch('home', publicApi.getHome);
    if (p === '/about') return prefetch('about', publicApi.getAbout);
    if (p === '/craft') return prefetch('craft', publicApi.getCraft);
    const m = p.match(/^\/project\/([^/]+)$/);
    if (m) return prefetch(`project:${m[1]}`, () => publicApi.getProject(m[1]));
}

/** Warm the main pages once the browser is idle after the first load. */
export function prefetchMainPages() {
    const run = () => ['/', '/about', '/craft'].forEach(prefetchRoute);
    if (typeof window === 'undefined') return;
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 });
    else setTimeout(run, 1500);
}
