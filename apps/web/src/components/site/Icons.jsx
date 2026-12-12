// Small inline icon set (no icon library → no extra JS on the public site).
const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const ArrowUpRight = (p) => <svg {...base} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>;
export const ArrowLeft = (p) => <svg {...base} {...p}><path d="M19 12H5M12 19l-7-7 7-7" /></svg>;
export const ArrowRight = (p) => <svg {...base} {...p}><path d="M5 12h14M12 5l7 7-7 7" /></svg>;
export const ChevronDown = (p) => <svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>;
export const ChevronLeft = (p) => <svg {...base} {...p}><path d="m15 18-6-6 6-6" /></svg>;
export const ChevronRight = (p) => <svg {...base} {...p}><path d="m9 18 6-6-6-6" /></svg>;
export const Close = (p) => <svg {...base} {...p}><path d="M18 6 6 18M6 6l12 12" /></svg>;
export const Sun = (p) => <svg {...base} {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>;
export const Moon = (p) => <svg {...base} {...p}><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg>;
export const Menu = (p) => <svg {...base} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
export const Send = (p) => <svg {...base} {...p}><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></svg>;
export const Sparkle = (p) => <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>;
export const Mail = (p) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
export const FileText = (p) => <svg {...base} {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>;
export const Globe = (p) => <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
export const Expand = (p) => <svg {...base} {...p}><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" /></svg>;
export const WhatsApp = (p) => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>
        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.18-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.24-8.23a8.23 8.23 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.24 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
);

const brand = {
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" /></>,
    linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></>,
    dribbble: <><circle cx="12" cy="12" r="9" /><path d="M8.6 3.7c3.9 5.3 5.4 8.6 7.2 16M19.3 6.2c-3.3 3.8-7.9 4.9-15 5M21 13.2c-3.1-.8-5.8-.7-7.8 0-2.3.8-4.4 2.5-6.6 5.5" /></>,
    behance: <><path d="M3 7h5a2.5 2.5 0 0 1 0 5H3zM3 12h5.5a2.75 2.75 0 0 1 0 5.5H3z" /><path d="M14.5 14.5h6.5a3.25 3.25 0 1 0-1 2.6M15.5 7.5h4" /></>,
    github: <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />,
    x: <path d="M4 4l16 16M20 4 4 20" />,
    threads: <path d="M16.5 11.2c-.2-2.6-1.8-4-4.3-4-2.3 0-3.7 1.4-3.9 3.1M9 16.5c.6.9 1.7 1.5 3.3 1.5 2.6 0 4.5-1.5 4.5-4.2 0-2-1.4-3.2-3.8-3.2-2.3 0-3.6 1-3.6 2.4 0 1.2 1 2 2.6 2 2 0 3.3-1.4 3.3-4.3C15.3 6.3 13.6 4 10.9 4 7 4 4.5 6.9 4.5 12s2.5 8 7.4 8c3.2 0 5.5-1.3 6.8-3.6" />,
    youtube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.5 5 2.5-5 2.5z" /></>,
    tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.2 4.2 5 4.5" />,
    medium: <><circle cx="7" cy="12" r="4.5" /><ellipse cx="15.5" cy="12" rx="2" ry="4.3" /><path d="M20.5 8v8" /></>,
};

/** Normalise names like "FaInstagram", "SiDribbble", "LinkedIn", "Resume". */
export function socialKey(name = '', url = '') {
    const n = String(name).replace(/^(Fa6|Fa|Si|Fi|Ri|Bs|Ai|Tb|Lu|Io5|Io|Md|Pi|Reg)+/g, '').toLowerCase();
    const u = String(url).toLowerCase();
    if (n.includes('insta') || u.includes('instagram.com')) return 'instagram';
    if (n.includes('linkedin') || u.includes('linkedin.com')) return 'linkedin';
    if (n.includes('dribbble') || u.includes('dribbble.com')) return 'dribbble';
    if (n.includes('behance') || u.includes('behance.net')) return 'behance';
    if (n.includes('github') || u.includes('github.com')) return 'github';
    if (n.includes('thread') || u.includes('threads.net')) return 'threads';
    if (n.includes('youtube') || u.includes('youtube.com')) return 'youtube';
    if (n.includes('tiktok') || u.includes('tiktok.com')) return 'tiktok';
    if (n.includes('medium') || u.includes('medium.com')) return 'medium';
    if (n === 'x' || n.includes('twitter') || u.includes('x.com') || u.includes('twitter.com')) return 'x';
    if (n.includes('file') || n.includes('resume') || n.includes('cv') || u.includes('drive.google.com') || u.endsWith('.pdf')) return 'resume';
    if (n.includes('mail') || u.startsWith('mailto:')) return 'email';
    return 'link';
}

export const socialLabel = (key, name) =>
    ({ instagram: 'Instagram', linkedin: 'LinkedIn', dribbble: 'Dribbble', behance: 'Behance', github: 'GitHub', x: 'X', threads: 'Threads', youtube: 'YouTube', tiktok: 'TikTok', medium: 'Medium', resume: 'Resume', email: 'Email' }[key] ||
    String(name || 'Link').replace(/^(Fa|Si|Fi)/, ''));

export function SocialIcon({ name, url, size = 18 }) {
    const key = socialKey(name, url);
    if (key === 'resume') return <FileText width={size} height={size} />;
    if (key === 'email') return <Mail width={size} height={size} />;
    if (!brand[key]) return <Globe width={size} height={size} />;
    return <svg {...base} width={size} height={size}>{brand[key]}</svg>;
}
