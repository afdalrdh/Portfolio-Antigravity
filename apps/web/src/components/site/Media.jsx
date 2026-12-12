import { useEffect, useRef, useState } from 'react';
import { gifAsVideo, imageUrl, isVideo, srcSet } from '../../utils/media';

/**
 * Responsive Cloudinary media with a soft fade-in once loaded.
 * Animated GIFs are swapped for a muted, looping video (far lighter) that only
 * plays while it is on screen.
 */
export default function Media({ src, alt = '', width = 1200, sizes = '100vw', priority = false, className = '', aspect, fit, onLoaded }) {
    const ref = useRef(null);
    const [loaded, setLoaded] = useState(false);
    const video = gifAsVideo(src, width);

    useEffect(() => setLoaded(false), [src]);

    // Images that finished loading before hydration never fire onLoad
    useEffect(() => {
        const el = ref.current;
        if (el && el.tagName === 'IMG' && el.complete && el.naturalWidth) {
            setLoaded(true);
            onLoaded?.();
        }
    }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        const el = ref.current;
        if (!video || !el || typeof IntersectionObserver === 'undefined') return;
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) el.play?.().catch(() => {});
            else el.pause?.();
        }, { rootMargin: '200px' });
        io.observe(el);
        return () => io.disconnect();
    }, [src]); // eslint-disable-line react-hooks/exhaustive-deps

    const done = () => { setLoaded(true); onLoaded?.(); };
    const style = { ...(aspect ? { aspectRatio: aspect } : {}), ...(fit ? { objectFit: fit } : {}) };
    const cls = `media${loaded ? ' is-loaded' : ''} ${className}`;
    if (!src) return <div className={`media media--empty ${className}`} style={style} aria-hidden="true" />;

    if (video) {
        return (
            <video
                ref={ref}
                className={`${cls} is-loaded`}
                style={style}
                poster={video.poster}
                muted
                loop
                playsInline
                autoPlay={priority}
                preload={priority ? 'auto' : 'none'}
                onLoadedData={done}
                aria-label={alt}
            >
                <source src={video.webm} type="video/webm" />
                <source src={video.mp4} type="video/mp4" />
            </video>
        );
    }

    if (isVideo(src)) {
        return <video ref={ref} className={`${cls} is-loaded`} style={style} src={src} muted loop playsInline preload="metadata" onLoadedData={done} aria-label={alt} />;
    }

    return (
        <img
            ref={ref}
            className={cls}
            style={style}
            src={imageUrl(src, width)}
            srcSet={srcSet(src)}
            sizes={sizes}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchpriority={priority ? 'high' : undefined}
            onLoad={done}
            onError={done}
        />
    );
}
