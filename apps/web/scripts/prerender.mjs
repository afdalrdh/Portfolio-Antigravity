/**
 * Build-time prerender (static site generation).
 *
 * For each public page we render the real React app with live data from the
 * database into static HTML: instant first paint, full content for Google and
 * link previews, and the page still refreshes its data in the browser.
 *
 * Never fails the build: if the database is unreachable, the site falls back to
 * the normal single-page app.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const ssrDir = resolve(here, '../dist-ssr');
const apiBundle = resolve(here, '../../../api/index.js');

const DEFAULT_TITLE = 'Afdal Ramdan — UI/UX & Product Designer';
const DEFAULT_DESC = 'Portfolio of Afdal Ramdan, a UI/UX and product designer from Bandung, Indonesia.';

const escapeJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16));
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function fill(template, { head = '', html = '', data = null }) {
    return template
        .replace('<!--app-head-->', head)
        .replace('<!--app-html-->', html)
        .replace('<!--app-data-->', data ? `<script>window.__INITIAL_DATA__=${escapeJson(data)}</script>` : '');
}

async function write(file, content) {
    const full = join(dist, file);
    await mkdir(dirname(full), { recursive: true });
    await writeFile(full, content);
}

async function startApi() {
    if (process.env.PRERENDER_API_ORIGIN) return { origin: process.env.PRERENDER_API_ORIGIN, close: async () => {} };
    if (!existsSync(apiBundle)) throw new Error('api/index.js not found — run build:api first');
    const { default: app } = await import(pathToFileURL(apiBundle).href);
    const server = await new Promise((ok) => { const s = app.listen(0, '127.0.0.1', () => ok(s)); });
    const { port } = server.address();
    return { origin: `http://127.0.0.1:${port}`, close: () => new Promise((ok) => server.close(ok)) };
}

async function getJson(origin, path) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 20000);
    try {
        const r = await fetch(origin + '/api' + path, { signal: ctrl.signal });
        if (!r.ok) throw new Error(`${path} → ${r.status}`);
        return await r.json();
    } finally {
        clearTimeout(t);
    }
}

async function main() {
    let template = await readFile(join(dist, 'index.html'), 'utf8');
    const shellHead = `<title>${DEFAULT_TITLE}</title>\n<meta name="description" content="${escapeHtml(DEFAULT_DESC)}" />`;

    // SPA shell for /admin and any page added after the last build
    const shell = fill(template, { head: shellHead }).replace('<div id="root"></div>', '<div id="root"></div>');
    await write('app.html', shell);
    await write('index.html', shell); // replaced below if prerendering succeeds

    let api;
    try {
        api = await startApi();
        const { render } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);
        const get = (p) => getJson(api.origin, p);

        const [site, chat, home, about, craft] = await Promise.all([
            get('/site'), get('/ai-chat/settings').catch(() => null), get('/home'), get('/about'), get('/craft'),
        ]);
        const common = { site, 'chat-settings': chat };
        if (site?.settings?.intro?.enabled === false) {
            template = template.replace(/<!--intro-->[\s\S]*?<!--\/intro-->/, '');
        } else if (site?.settings?.intro?.text) {
            const word = [...site.settings.intro.text].map((ch, i) => `<span style="--d:${i}">${escapeHtml(ch)}</span>`).join('');
            template = template.replace(/(<p class="intro-word[^"]*">)[\s\S]*?(<\/p>)/g, `$1${word}$2`);
        }
        const base = (site?.settings?.siteUrl || 'https://afdalrdh.com').replace(/\/$/, '');
        const pages = [
            { url: '/', file: 'index.html', data: { ...common, home }, priority: '1.0' },
            { url: '/about', file: 'about.html', data: { ...common, about }, priority: '0.8' },
            { url: '/craft', file: 'craft.html', data: { ...common, craft }, priority: '0.7' },
        ];
        for (const p of home.projects || []) {
            try {
                const project = await get(`/projects/${encodeURIComponent(p.slug)}`);
                pages.push({ url: `/project/${p.slug}`, file: `project/${p.slug}.html`, data: { ...common, [`project:${p.slug}`]: project }, priority: '0.9', lastmod: p.updatedAt });
            } catch (e) {
                console.warn(`[prerender] skipped project ${p.slug}:`, e.message);
            }
        }

        for (const page of pages) {
            const { html, head } = render(page.url, page.data);
            await write(page.file, fill(template, { head, html, data: page.data }));
        }

        // 404 page (served by Vercel for unknown static paths is not used; kept for completeness)
        const nf = render('/__not-found__', common);
        await write('404.html', fill(template, { head: nf.head, html: nf.html, data: common }));

        const today = new Date().toISOString().slice(0, 10);
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `  <url><loc>${base}${p.url === '/' ? '/' : p.url}</loc><lastmod>${(p.lastmod || today).slice(0, 10)}</lastmod><priority>${p.priority}</priority></url>`).join('\n')}
</urlset>
`;
        await write('sitemap.xml', sitemap);
        console.log(`[prerender] ${pages.length} pages + sitemap written`);
    } catch (err) {
        console.warn('[prerender] skipped — site will run as a single-page app:', err?.message || err);
        const base = 'https://afdalrdh.com';
        await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/about', '/craft'].map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`).catch(() => {});
    } finally {
        await api?.close().catch(() => {});
        await rm(ssrDir, { recursive: true, force: true }).catch(() => {});
    }
}

main().then(() => process.exit(0));
