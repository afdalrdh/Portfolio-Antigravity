import { useEffect, useRef } from 'react';
import { isDataReady } from '../../lib/data';

const KEY = 'afdalrdh-intro-seen';
let started = false; // survives React StrictMode's double effect run in development

/**
 * First-visit intro (once per browser session): the wordmark rises letter by
 * letter while an accent fill and a 0–100 counter track page loading.
 * The static markup lives in index.html so it covers the page before React loads;
 * this component animates it and then removes it.
 */
export default function Intro({ text = 'afdalrdh.', enabled = true }) {
    const textRef = useRef(text);
    textRef.current = text;

    useEffect(() => {
        const el = document.getElementById('intro');
        const html = document.documentElement;
        if (!el || started) return;
        started = true;

        let seen = false;
        try { seen = sessionStorage.getItem(KEY) === '1'; } catch { /* ignore */ }
        if (!enabled || seen || !html.classList.contains('intro-on')) {
            el.remove();
            html.classList.remove('intro-on');
            return;
        }
        try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }

        const setWord = (word) => {
            el.querySelectorAll('.intro-word').forEach((w) => {
                if (w.textContent !== word) w.innerHTML = [...word].map((ch, i) => `<span style="--d:${i}">${ch}</span>`).join('');
            });
        };
        setWord(textRef.current || 'afdalrdh.');

        const fill = el.querySelector('.intro-fill');
        const count = el.querySelector('.intro-count b');
        let start = performance.now();
        const MIN = 2000; // long enough to watch the wordmark fill up
        const MAX = 6000; // never hold visitors longer than this
        let loaded = document.readyState === 'complete';
        const onLoad = () => { loaded = true; };
        window.addEventListener('load', onLoad, { once: true });
        let fontsReady = !document.fonts;
        document.fonts?.ready?.then(() => { fontsReady = true; });

        // Show the wordmark only once its own font has loaded, so it never flashes in a fallback font
        let begun = false;
        const begin = () => {
            if (begun) return;
            begun = true;
            start = performance.now();
            el.classList.add('is-ready');
            // after the letters have risen in, let them bob gently while we wait
            setTimeout(() => { if (!el.classList.contains('is-leaving')) el.classList.add('is-waving'); }, 1300);
            requestAnimationFrame(tick);
        };
        const fontReq = document.fonts?.load ? document.fonts.load('800 100px "Bricolage Grotesque Variable"') : Promise.resolve();
        fontReq.then(begin, begin);
        setTimeout(begin, 1500); // don't wait forever on a slow font

        let shown = 0;
        const tick = (now) => {
            const t = Math.min(1, (now - start) / MIN);
            // Count to 100 only once the page, fonts and its content are ready
            const ready = (loaded && fontsReady && isDataReady()) || now - start > MAX;
            const target = ready && t >= 1 ? 100 : 92;
            const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease-in-out
            shown = Math.max(shown, Math.min(target, Math.round(eased * 100)));
            // The letters sit between ~10% and ~85% of the line box, so map 0–100% onto that band
            if (fill) fill.style.setProperty('--p', `${85 - shown * 0.75}%`);
            if (count) count.textContent = String(shown);
            if (shown >= 100) {
                setTimeout(() => {
                    el.classList.remove('is-waving');
                    el.classList.add('is-leaving');
                    html.classList.remove('intro-on');
                    setTimeout(() => el.remove(), 1350);
                }, 250);
                return;
            }
            requestAnimationFrame(tick);
        };
        // No cleanup: the intro always finishes once started.
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return null;
}
