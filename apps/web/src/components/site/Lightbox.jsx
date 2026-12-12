import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Media from './Media';
import { ArrowUpRight, ChevronLeft, ChevronRight, Close } from './Icons';
import { paragraphs } from '../../utils/text';
import { cld, isCloudinary } from '../../utils/media';

/** Tiny blurred preview shown while the full image loads. */
const blurUrl = (src) => (isCloudinary(src) ? cld(String(src).replace(/\.gif$/i, '.jpg'), 'f_auto,q_30,w_48,e_blur:400') : '');

/** Popup for a Craft item: images (carousel), title, date/platform, description, link. */
export default function Lightbox({ item, categoryName, onClose, onPrev, onNext, position }) {
    const [index, setIndex] = useState(0);
    const [loaded, setLoaded] = useState(false);
    const [closing, setClosing] = useState(false);
    const closeRef = useRef(null);
    const images = [item.imageUrl, ...(item.images || [])].filter(Boolean);
    const current = images[index];

    useEffect(() => setIndex(0), [item.id]);
    useEffect(() => setLoaded(false), [current]);

    const close = () => {
        setClosing(true);
        setTimeout(onClose, 180);
    };

    useEffect(() => {
        const prevFocus = document.activeElement;
        closeRef.current?.focus({ preventScroll: true });
        const onKey = (e) => {
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowRight') onNext?.();
            if (e.key === 'ArrowLeft') onPrev?.();
        };
        document.addEventListener('keydown', onKey);
        const overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = overflow;
            prevFocus?.focus?.({ preventScroll: true });
        };
    }, [onNext, onPrev]); // eslint-disable-line react-hooks/exhaustive-deps

    const meta = [categoryName, item.workedAt, item.publishedOn].filter(Boolean).join(' · ');
    const tags = String(item.category || '').split(',').map((t) => t.trim()).filter(Boolean);
    const blur = blurUrl(current);

    return createPortal(
        <div className={`lightbox${closing ? ' is-closing' : ''}`} role="dialog" aria-modal="true" aria-labelledby="lb-title" onClick={close}>
            <div className="lightbox-inner" onClick={(e) => e.stopPropagation()}>
                <div className="lightbox-bar">
                    <span className="lightbox-pos">{position}</span>
                    <div className="lightbox-bar-actions">
                        {onPrev && <button type="button" className="icon-btn" onClick={onPrev} aria-label="Previous"><ChevronLeft /></button>}
                        {onNext && <button type="button" className="icon-btn" onClick={onNext} aria-label="Next"><ChevronRight /></button>}
                        <button ref={closeRef} type="button" className="icon-btn" onClick={close} aria-label="Close"><Close /></button>
                    </div>
                </div>

                <div className={`lightbox-media${loaded ? ' is-loaded' : ''}`}>
                    {blur && <img className="lightbox-blur" src={blur} alt="" aria-hidden="true" />}
                    {!loaded && <span className="lightbox-spinner" aria-label="Loading" />}
                    <Media key={current} src={current} alt={item.title} width={1800} sizes="(max-width: 1000px) 100vw, 960px" priority fit="contain" onLoaded={() => setLoaded(true)} />
                    {images.length > 1 && (
                        <div className="lightbox-dots" role="tablist" aria-label="Images">
                            {images.map((src, i) => (
                                <button key={src + i} type="button" role="tab" aria-selected={i === index} aria-label={`Image ${i + 1}`} className={i === index ? 'is-active' : ''} onClick={() => setIndex(i)} />
                            ))}
                        </div>
                    )}
                </div>

                <div className="lightbox-info" key={item.id}>
                    <div className="lightbox-text">
                        {meta && <p className="eyebrow">{meta}</p>}
                        <h2 id="lb-title">{item.title}</h2>
                        {paragraphs(item.description).map((p, i) => <p key={i} className="muted">{p}</p>)}
                        {tags.length > 0 && (
                            <ul className="chips chips--sm">{tags.map((t) => <li key={t} className="chip">{t}</li>)}</ul>
                        )}
                    </div>
                    {item.url && (
                        <a className="btn btn-primary" href={item.url} target="_blank" rel="noopener noreferrer">
                            Visit {item.publishedOn ? `on ${item.publishedOn}` : 'site'} <ArrowUpRight width={16} height={16} />
                        </a>
                    )}
                </div>
            </div>
        </div>,
        document.body
    );
}
