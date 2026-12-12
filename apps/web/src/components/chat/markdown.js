// Minimal, XSS-safe markdown for chat answers: escape first, then add a few tags.
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const safeHref = (url) => (/^(https?:\/\/|mailto:|\/)/i.test(url) ? url : '#');

function inline(text) {
    return text
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, url) => `<a href="${safeHref(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`)
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (m, pre, url) => {
            const clean = url.replace(/[.,!?;:]+$/, '');
            return `${pre}<a href="${clean}" target="_blank" rel="noopener noreferrer">${clean}</a>${url.slice(clean.length)}`;
        })
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function renderMarkdown(src = '') {
    const lines = escape(src.replace(/<think>[\s\S]*?<\/think>/g, '').trim()).split('\n');
    const out = [];
    let list = null;
    let para = [];
    const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join('<br/>'))}</p>`); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.type}>`); list = null; } };

    for (const raw of lines) {
        const line = raw.trimEnd();
        const ul = line.match(/^\s*[-*•]\s+(.*)$/);
        const ol = line.match(/^\s*\d+[.)]\s+(.*)$/);
        if (ul || ol) {
            flushPara();
            const type = ul ? 'ul' : 'ol';
            if (!list || list.type !== type) { flushList(); list = { type, items: [] }; }
            list.items.push((ul || ol)[1]);
        } else if (!line.trim()) {
            flushPara();
            flushList();
        } else {
            flushList();
            const h = line.match(/^#{1,4}\s+(.*)$/);
            if (h) { flushPara(); out.push(`<p><strong>${inline(h[1])}</strong></p>`); }
            else para.push(line);
        }
    }
    flushPara();
    flushList();
    return out.join('');
}
