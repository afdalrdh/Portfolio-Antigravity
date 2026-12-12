import { useCallback, useLayoutEffect, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { publicApi } from '../lib/api';
import { useData } from '../lib/data';
import Seo from '../components/site/Seo';
import Media from '../components/site/Media';
import Lightbox from '../components/site/Lightbox';
import ContactCta from '../components/site/ContactCta';
import { ArrowUpRight, Expand } from '../components/site/Icons';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;


const PREVIEW = 6;

function WebsiteCard({ item, onOpen, index }) {
    const meta = [item.workedAt, item.publishedOn].filter(Boolean).join(' · ');
    return (
        <button type="button" className="web-card" onClick={onOpen} style={{ '--i': index }}>
            <div className="web-card-media">
                <Media src={item.imageUrl} alt={item.title} width={700} sizes="(max-width: 640px) 50vw, 300px" />
            </div>
            <div className="web-card-body">
                <div>
                    <h3>{item.title}</h3>
                    {meta && <p className="work-card-meta">{meta}</p>}
                </div>
                <ArrowUpRight className="work-card-arrow" width={16} height={16} />
            </div>
        </button>
    );
}

function GalleryTile({ item, onOpen, index }) {
    return (
        <button type="button" className="tile" onClick={onOpen} aria-label={`Open ${item.title}`} style={{ '--i': index }}>
            <Media src={item.imageUrl} alt={item.title} width={700} sizes="(max-width: 640px) 50vw, 300px" />
            <span className="tile-overlay">
                <span className="tile-title">{item.title}</span>
                <Expand width={14} height={14} />
            </span>
        </button>
    );
}

function Group({ group, items, onOpen, showHead }) {
    const isWeb = group.layout === 'website';
    return (
        <section className="craft-group" aria-labelledby={`g-${group.slug}`}>
            {showHead && (
                <div className="section-head">
                    <div>
                        <h2 id={`g-${group.slug}`} className="section-title">{group.name}</h2>
                        {group.description && <p className="section-sub">{group.description}</p>}
                    </div>
                    <span className="section-count">{group.items.length}</span>
                </div>
            )}
            {isWeb ? (
                <div className="tile-grid">
                    {items.map((item, i) => <WebsiteCard key={item.id} item={item} index={i} onOpen={() => onOpen(item)} />)}
                </div>
            ) : (
                <div className="tile-grid">
                    {items.map((item, i) => <GalleryTile key={item.id} item={item} index={i} onOpen={() => onOpen(item)} />)}
                </div>
            )}
        </section>
    );
}

export default function Craft() {
    const { site } = useOutletContext();
    const { data, error } = useData('craft', publicApi.getCraft);
    const [params, setParams] = useSearchParams();
    const [openId, setOpenId] = useState(null);
    const groups = data?.categories || [];
    // The prerendered page is always the "All" tab; read ?c= only after hydration to avoid a mismatch.
    const [hydrated, setHydrated] = useState(false);
    useEffect(() => setHydrated(true), []);
    const active = (hydrated && params.get('c')) || 'all';
    const s = site?.settings || {};

    const visible = active === 'all' ? groups : groups.filter((g) => g.slug === active);
    // Flat list in display order → prev/next inside the popup
    const flat = useMemo(
        () => visible.flatMap((g) => (active === 'all' ? g.items.slice(0, PREVIEW) : g.items).map((item) => ({ item, group: g }))),
        [visible, active]
    );
    const openIndex = flat.findIndex((x) => x.item.id === openId);
    const current = openIndex >= 0 ? flat[openIndex] : null;

    const tabsRef = useRef(null);
    const [indicator, setIndicator] = useState({ x: 0, w: 0, snap: true });
    const measure = useCallback((snap) => {
        const el = tabsRef.current?.querySelector('[aria-selected="true"]');
        if (!el) return;
        setIndicator({ x: el.offsetLeft, w: el.offsetWidth, snap });
        // On narrow screens, scroll the tab row so the selected tab is fully visible
        const row = tabsRef.current;
        if (row && row.scrollWidth > row.clientWidth) {
            const left = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2;
            row.scrollTo({ left: Math.max(0, left), behavior: snap ? 'auto' : 'smooth' });
        }
    }, []);
    useIsoLayoutEffect(() => { measure(indicator.w === 0); }, [active, groups.length]); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => {
        const r = () => measure(true);
        window.addEventListener('resize', r);
        document.fonts?.ready?.then(r);
        return () => window.removeEventListener('resize', r);
    }, [measure]);

    const setTab = (slug) => {
        const next = new URLSearchParams(params);
        if (slug === 'all') next.delete('c'); else next.set('c', slug);
        setParams(next, { replace: true });
        setOpenId(null);
    };

    const close = useCallback(() => setOpenId(null), []);
    const prev = useCallback(() => openIndex > 0 && setOpenId(flat[openIndex - 1].item.id), [openIndex, flat]);
    const next = useCallback(() => openIndex < flat.length - 1 && setOpenId(flat[openIndex + 1].item.id), [openIndex, flat]);

    return (
        <>
            <Seo site={site} title="Craft" path="/craft" description={s.craftIntro} />
            <div className={`container page ${data || error ? 'page-ready' : 'page-pending'}`}>
                <header className="page-head">
                    <h1 className="page-title">Side projects & explorations</h1>
                    {s.craftIntro && <p className="page-intro">{s.craftIntro}</p>}
                </header>

                {groups.length > 1 && (
                    <div className="tabs" role="tablist" aria-label="Filter craft" ref={tabsRef}>
                        <i className={`tabs-indicator${indicator.snap ? ' is-snap' : ''}`} style={{ '--x': `${indicator.x}px`, '--w': `${indicator.w}px` }} aria-hidden="true" />
                        <button type="button" role="tab" aria-selected={active === 'all'} className={active === 'all' ? 'is-active' : ''} onClick={() => setTab('all')}>
                            All
                        </button>
                        {groups.map((g) => (
                            <button key={g.slug} type="button" role="tab" aria-selected={active === g.slug} className={active === g.slug ? 'is-active' : ''} onClick={() => setTab(g.slug)}>
                                {g.name} <span>{g.items.length}</span>
                            </button>
                        ))}
                    </div>
                )}

                {error && !data && <p className="muted">Couldn't load this page. Please refresh.</p>}
                {data && groups.length === 0 && <p className="muted">Nothing here yet.</p>}

                <div className="craft-panels" key={active}>
                {visible.map((g) => {
                    const items = active === 'all' ? g.items.slice(0, PREVIEW) : g.items;
                    return (
                        <div key={g.slug} className="craft-block">
                            <Group group={g} items={items} onOpen={(item) => setOpenId(item.id)} showHead={active === 'all' || groups.length === 1} />
                            {active === 'all' && g.items.length > PREVIEW && (
                                <button type="button" className="btn btn-secondary view-all" onClick={() => setTab(g.slug)}>
                                    View all {g.items.length} in {g.name}
                                </button>
                            )}
                        </div>
                    );
                })}
                </div>

                <div className="section page-cta">
                    <ContactCta site={site} title={s.aboutCtaTitle || "Let's work together"} text={s.aboutCtaText} />
                </div>
            </div>

            {current && (
                <Lightbox
                    item={current.item}
                    categoryName={current.group.name}
                    position={`${openIndex + 1} / ${flat.length}`}
                    onClose={close}
                    onPrev={openIndex > 0 ? prev : undefined}
                    onNext={openIndex < flat.length - 1 ? next : undefined}
                />
            )}
        </>
    );
}
