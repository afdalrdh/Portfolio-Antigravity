import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useSearchParams } from 'react-router-dom';
import { publicApi } from '../../lib/api';
import { useData } from '../../lib/data';
import { isLottie, loadLottieWhenIdle } from '../chat/lottie';
import { Close, Menu, Moon, Sparkle, Sun, SocialIcon, socialKey, socialLabel } from './Icons';
import { useReveal } from './motion';
import Intro from './Intro';
import RouteProgress from './RouteProgress';
import { prefetchRoute, prefetchMainPages } from '../../lib/prefetch';

const ChatPanel = lazy(() => import('../chat/ChatPanel'));
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function useSite() {
    return useData('site', publicApi.getSite).data;
}

/** Resume link: explicit setting first, else a "file/resume" social link. */
export function resumeUrl(site) {
    if (site?.settings?.resumeUrl) return site.settings.resumeUrl;
    const l = (site?.socialLinks || []).find((x) => socialKey(x.name, x.url) === 'resume');
    return l?.url || '';
}

/** Light/dark theme, shared by the header button and the mobile menu switch. */
const themeListeners = new Set();
function useTheme() {
    const [theme, setTheme] = useState('light');
    useEffect(() => {
        setTheme(document.documentElement.getAttribute('data-theme') || 'light');
        themeListeners.add(setTheme);
        return () => themeListeners.delete(setTheme);
    }, []);
    const toggle = () => {
        const next = (document.documentElement.getAttribute('data-theme') || 'light') === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch { /* private mode */ }
        themeListeners.forEach((fn) => fn(next));
    };
    return [theme, toggle];
}

function ThemeToggle() {
    const [theme, toggle] = useTheme();
    return (
        <button type="button" className="nav-icon nav-theme" onClick={toggle} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
            <span className="nav-icon-swap" key={theme}>{theme === 'light' ? <Moon width={16} height={16} /> : <Sun width={16} height={16} />}</span>
        </button>
    );
}

function MobileThemeRow({ tabIndex }) {
    const [theme, toggle] = useTheme();
    const dark = theme === 'dark';
    return (
        <button type="button" className="mobile-theme" role="switch" aria-checked={dark} onClick={toggle} tabIndex={tabIndex}>
            <span className="mobile-theme-label">{dark ? <Moon width={16} height={16} /> : <Sun width={16} height={16} />} Dark mode</span>
            <span className={`switch${dark ? ' is-on' : ''}`} aria-hidden="true"><i /></span>
        </button>
    );
}

const LINKS = [
    { to: '/', label: 'Home', end: true },
    { to: '/about', label: 'About' },
    { to: '/craft', label: 'Craft' },
];

/**
 * Pill navigation. A "blob" slides behind the hovered link and rests on the
 * current page — the same idea as sbwebdesign.ch, tuned to this design system.
 */
function Header({ onOpenChat, chatEnabled }) {
    const location = useLocation();
    const navRef = useRef(null);
    const [blob, setBlob] = useState({ x: 0, w: 0, on: false, snap: true });
    const [hovered, setHovered] = useState(null);
    const [open, setOpen] = useState(false);
    const [away, setAway] = useState(false);

    const activeIndex = LINKS.findIndex((l) => (l.end ? location.pathname === l.to : location.pathname.startsWith(l.to)));

    const moveTo = useCallback((el, snap = false) => {
        const nav = navRef.current;
        if (!nav || !el) return setBlob((b) => ({ ...b, on: false }));
        const a = el.getBoundingClientRect();
        const n = nav.getBoundingClientRect();
        setBlob({ x: a.left - n.left, w: a.width, on: true, snap });
    }, []);

    const restOnActive = useCallback((snap = false) => {
        const el = navRef.current?.querySelector('[data-active="true"]');
        if (el) moveTo(el, snap);
        else setBlob((b) => ({ ...b, on: false }));
    }, [moveTo]);

    useIsoLayoutEffect(() => {
        if (hovered === null) restOnActive(blob.w === 0);
    }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        const onResize = () => restOnActive(true);
        window.addEventListener('resize', onResize);
        document.fonts?.ready?.then(() => restOnActive(true));
        return () => window.removeEventListener('resize', onResize);
    }, [restOnActive]);

    // Hide the header while scrolling down, show it again when scrolling up
    useEffect(() => {
        let last = window.scrollY;
        const onScroll = () => {
            const y = window.scrollY;
            if (Math.abs(y - last) < 6) return;
            setAway(y > last && y > 120);
            last = y;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => setOpen(false), [location.pathname]);
    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        document.documentElement.classList.toggle('menu-open', open);
        return () => { document.body.style.overflow = ''; document.documentElement.classList.remove('menu-open'); };
    }, [open]);

    const litIndex = hovered ?? activeIndex;

    return (
        <header className={`site-header${away && !open ? ' is-away' : ''}`}>
            <div className="header-pill">
                <Link to="/" className="logo" aria-label="afdalrdh — home">
                    afdal<span>rdh.</span>
                </Link>
                <nav
                    ref={navRef}
                    className="nav"
                    aria-label="Main"
                    onMouseLeave={() => { setHovered(null); restOnActive(); }}
                >
                    <i className={`nav-blob${blob.on ? ' is-on' : ''}${blob.snap ? ' is-snap' : ''}`} style={{ '--x': `${blob.x}px`, '--w': `${blob.w}px` }} aria-hidden="true" />
                    {LINKS.map((l, i) => (
                        <NavLink
                            key={l.to}
                            to={l.to}
                            end={l.end}
                            data-active={i === activeIndex}
                            className={`nav-link${litIndex === i ? ' is-lit' : ''}`}
                            onMouseEnter={(e) => { setHovered(i); moveTo(e.currentTarget); prefetchRoute(l.to); }}
                            onFocus={(e) => { moveTo(e.currentTarget); prefetchRoute(l.to); }}
                            onTouchStart={() => prefetchRoute(l.to)}
                        >
                            {l.label}
                        </NavLink>
                    ))}
                    {chatEnabled && (
                        <button
                            type="button"
                            className={`nav-link nav-ai${litIndex === LINKS.length ? ' is-lit' : ''}`}
                            onMouseEnter={(e) => { setHovered(LINKS.length); moveTo(e.currentTarget); }}
                            onClick={onOpenChat}
                        >
                            AI Chat <span className="nav-ai-emoji" aria-hidden="true">✨</span>
                        </button>
                    )}
                </nav>
                <ThemeToggle />
                <button type="button" className="nav-icon nav-menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label="Menu">
                    {open ? <Close width={18} height={18} /> : <Menu width={18} height={18} />}
                </button>
            </div>

            <div className={`mobile-scrim${open ? ' is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
            <div id="mobile-nav" className={`mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
                <nav aria-label="Mobile">
                    {LINKS.map((l, i) => (
                        <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `mobile-link${isActive ? ' is-active' : ''}`} style={{ '--i': i }} tabIndex={open ? 0 : -1}>
                            {l.label}
                        </NavLink>
                    ))}
                    {chatEnabled && (
                        <button type="button" className="mobile-link" style={{ '--i': LINKS.length }} tabIndex={open ? 0 : -1} onClick={() => { setOpen(false); onOpenChat(); }}>
                            AI Chat <span aria-hidden="true">✨</span>
                        </button>
                    )}
                </nav>
                <MobileThemeRow tabIndex={open ? 0 : -1} />
            </div>
        </header>
    );
}

export function SocialRow({ site, size = 18, before = null, tips = false }) {
    const links = site?.socialLinks || [];
    if (!links.length && !before) return null;
    return (
        <div className={`social-row${tips ? ' has-tips' : ''}`}>
            {before}
            {links.map((l) => {
                const key = socialKey(l.name, l.url);
                const label = socialLabel(key, l.name);
                return (
                    <a key={l.id || l.url} href={l.url} target="_blank" rel="noopener noreferrer" aria-label={label} {...(tips ? { 'data-tip': label } : { title: label })} className="social-link">
                        <SocialIcon name={l.name} url={l.url} size={size} />
                    </a>
                );
            })}
        </div>
    );
}

function Footer({ site }) {
    const s = site?.settings || {};
    const email = site?.contact?.email;
    return (
        <footer className="site-footer">
            <div className="container footer-inner">
                <p className="footer-note">© {new Date().getFullYear()} {s.siteName || 'Afdal Ramdan'}. {s.footerNote}</p>
                <div className="footer-links">
                    {email && <a href={`mailto:${email}`} className="footer-email">{email}</a>}
                    <SocialRow site={site} size={16} />
                </div>
            </div>
        </footer>
    );
}

function ChatLauncher({ onOpen, settings }) {
    const avatar = settings?.assistantAvatarUrl;
    const lottie = isLottie(avatar);
    useEffect(() => { if (lottie) loadLottieWhenIdle(); }, [lottie]);
    if (!settings?.isEnabled) return null;
    return (
        <button type="button" className="chat-launcher" onClick={onOpen} aria-label={`Open ${settings.assistantName || 'Bodal AI'} chat`}>
            <span className="chat-launcher-avatar">
                {lottie ? (
                    <dotlottie-wc src={avatar} autoplay loop style={{ width: '100%', height: '100%' }} />
                ) : avatar ? (
                    <img src={avatar} alt="" width="34" height="34" />
                ) : (
                    <Sparkle width={14} height={14} />
                )}
            </span>
            <span>Ask {settings.assistantName || 'Bodal AI'}</span>
        </button>
    );
}

export default function Layout() {
    const site = useSite();
    const location = useLocation();
    const [params, setParams] = useSearchParams();
    const chatSettings = useData('chat-settings', publicApi.getAiChatSettings).data;
    const [chatOpen, setChatOpen] = useState(false);
    const [chatLoaded, setChatLoaded] = useState(false);
    useReveal(location.pathname);

    // /?chat=open (old /ai-chat links) opens the assistant
    useEffect(() => {
        if (params.get('chat') === 'open') {
            setChatLoaded(true);
            setChatOpen(true);
            params.delete('chat');
            setParams(params, { replace: true });
        }
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => { prefetchMainPages(); }, []);

    useEffect(() => {
        if (!location.hash) window.scrollTo(0, 0);
    }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

    const openChat = useCallback(() => {
        setChatLoaded(true);
        setChatOpen(true);
    }, []);

    return (
        <>
            <Intro text={site?.settings?.intro?.text} enabled={site?.settings?.intro?.enabled !== false} />
            <RouteProgress />
            <a href="#main" className="skip-link">Skip to content</a>
            <Header onOpenChat={openChat} chatEnabled={chatSettings?.isEnabled !== false} />
            <main id="main" className="site-main">
                <div className="page-transition" key={location.pathname}>
                    <Outlet context={{ site, openChat }} />
                </div>
            </main>
            <Footer site={site} />
            {!chatOpen && <ChatLauncher onOpen={openChat} settings={chatSettings} />}
            {chatLoaded && (
                <Suspense fallback={null}>
                    <ChatPanel open={chatOpen} onClose={() => setChatOpen(false)} settings={chatSettings} site={site} />
                </Suspense>
            )}
        </>
    );
}
