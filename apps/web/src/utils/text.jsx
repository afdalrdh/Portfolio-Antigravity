/** Split plain text into paragraphs (blank-line separated). */
export const paragraphs = (text) => (text == null ? '' : String(text)).split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/** Render-safe headline: only <strong>, <b>, <em>, <br> survive from admin HTML. */
export function safeHeadline(html = '') {
    return String(html)
        .replace(/<(?!\/?(strong|b|em|br)\b)[^>]*>/gi, '')
        .replace(/<(strong|b|em)\b[^>]*>/gi, '<$1>')
        .replace(/javascript:/gi, '');
}

/** "Jan 2024" → "2024"; keeps "Present". */
export const year = (s) => (s ? (String(s).match(/\d{4}/)?.[0] || String(s)).trim() : '');

export function yearRange(start, end) {
    const a = year(start);
    const b = end ? (/present|now|sekarang/i.test(end) ? 'Present' : year(end)) : '';
    if (!a) return b;
    if (!b || a === b) return a;
    return `${a} — ${b}`;
}

/** Linkify plain text safely as React nodes (emails & URLs). */
export function linkify(text = '') {
    const parts = String(text).split(/((?:https?:\/\/|www\.)[^\s]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
    return parts.map((p, i) => {
        if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(p)) return <a key={i} href={`mailto:${p}`}>{p}</a>;
        if (/^(https?:\/\/|www\.)/.test(p)) {
            const clean = p.replace(/[.,!?)]+$/, '');
            return <span key={i}><a href={clean.startsWith('http') ? clean : `https://${clean}`} target="_blank" rel="noopener noreferrer">{clean}</a>{p.slice(clean.length)}</span>;
        }
        return p;
    });
}
