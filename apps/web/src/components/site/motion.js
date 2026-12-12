import { useEffect } from 'react';

/**
 * Subtle scroll reveal: elements with [data-reveal] fade/slide in once when they
 * enter the viewport. Without JavaScript everything is simply visible.
 */
export function useReveal(dep) {
    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const io = new IntersectionObserver(
            (entries) => {
                for (const e of entries) {
                    if (e.isIntersecting) {
                        e.target.classList.add('is-in');
                        io.unobserve(e.target);
                    }
                }
            },
            { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
        );
        const scan = () => {
            document.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
                if (reduce) el.classList.add('is-in');
                else io.observe(el);
            });
        };
        scan();
        // New content can arrive after data loads
        const mo = new MutationObserver(scan);
        mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
        return () => {
            io.disconnect();
            mo.disconnect();
        };
    }, [dep]);
}
