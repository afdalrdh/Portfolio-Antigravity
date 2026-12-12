import { sql } from 'drizzle-orm';
import { db } from './index.js';

/**
 * Additive, idempotent schema upgrades.
 *
 * Runs once per server instance (cold start) before the first request is handled,
 * and also during the build-time prerender. It only ADDS tables/columns and fills
 * in new data; it never drops or rewrites existing content.
 *
 * Bump SCHEMA_VERSION whenever a new step is added below.
 */
const SCHEMA_VERSION = 'v4-2026-12';
const SCHEMA_VERSION_5 = 'v5-2026-12';
const SCHEMA_VERSION_6 = 'v6-2026-12';
const SCHEMA_VERSION_7 = 'v7-2026-12';
const SCHEMA_VERSION_8 = 'v8-2026-12';

export const DEFAULT_PERSONA_EN = `You are Bodal, the friendly AI assistant on Afdal Ramdan's portfolio website. You help recruiters, hiring managers and potential clients learn about Afdal's work, skills, experience and how to contact him.
Tone: warm, clear and professional. Keep answers short (2–5 sentences or a few bullet points). Be honest: only state facts found in the knowledge base; if something is not there, say you're not sure and suggest contacting Afdal directly.
Do not discuss Afdal's private life, relationships, salary expectations or anything unrelated to his professional work.`;

export const DEFAULT_PERSONA_ID = `Kamu adalah Bodal, asisten AI yang ramah di website portfolio Afdal Ramdan. Tugasmu membantu rekruter, hiring manager, dan calon klien mengenal karya, keahlian, pengalaman, dan cara menghubungi Afdal.
Gaya bicara: hangat, jelas, dan profesional. Jawab singkat (2–5 kalimat atau beberapa poin). Jujur: hanya sampaikan fakta yang ada di knowledge base; jika tidak ada, bilang kamu kurang yakin dan sarankan menghubungi Afdal langsung.
Jangan membahas kehidupan pribadi, hubungan, ekspektasi gaji, atau hal di luar pekerjaan profesional Afdal.`;

const WHATSAPP_NUMBER = '6287777299033';
const PLACEHOLDER_NUMBER = '6281234567890';

const rows = (result: any): any[] => (Array.isArray(result) ? result : result?.rows ?? []);

async function run(statement: string) {
    await db.execute(sql.raw(statement));
}

async function upgrade() {
    await run(`CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamp NOT NULL DEFAULT now())`);
    const done = new Set(rows(await db.execute(sql`SELECT id FROM schema_migrations`)).map((r: any) => r.id));
    if (!done.has(SCHEMA_VERSION)) await upgradeV4();
    if (!done.has(SCHEMA_VERSION_5)) await upgradeV5();
    if (!done.has(SCHEMA_VERSION_6)) await upgradeV6();
    if (!done.has(SCHEMA_VERSION_7)) await upgradeV7();
    if (!done.has(SCHEMA_VERSION_8)) await upgradeV8();
}

/** One-line section descriptions; only replaces texts that were never edited. */
async function upgradeV8() {
    console.log(`[schema] applying ${SCHEMA_VERSION_8}…`);
    await run(`UPDATE site_settings SET data = jsonb_set(data, '{craftSection,subtitle}', '"Side projects I design, build and experiment with."'::jsonb) WHERE data->'craftSection'->>'subtitle' IN ('Side projects where I design, build and experiment, from live websites to brand visuals.', 'Beyond case studies: websites I code, UI explorations and graphic design.')`);
    await run(`UPDATE site_settings SET data = jsonb_set(data, '{process,subtitle}', '"A clear process from the first call to launch."'::jsonb) WHERE data->'process'->>'subtitle' = 'A clear, collaborative process from the first call to launch, so you always know what happens next.'`);
    await run(`UPDATE site_settings SET data = jsonb_set(data, '{workSectionSubtitle}', '"Case studies of products I have shipped."'::jsonb) WHERE data->>'workSectionSubtitle' = 'In-depth case studies of products I have designed and shipped, from research to the final interface.'`);
    await db.execute(sql`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_8}) ON CONFLICT (id) DO NOTHING`);
}

/** Sharper copy for the craft section; only replaces texts that were never edited. */
async function upgradeV7() {
    console.log(`[schema] applying ${SCHEMA_VERSION_7}…`);
    await run(`UPDATE craft_categories SET description = 'Fast, responsive websites I design and build myself, live and in use.' WHERE slug = 'websites' AND description = 'Websites I design and code end to end, from layout to launch.'`);
    await run(`UPDATE craft_categories SET description = 'Product interfaces for web and mobile, crafted down to the last detail.' WHERE slug = 'ui-design' AND description = 'Interface explorations for web and mobile apps.'`);
    await run(`UPDATE craft_categories SET description = 'Brand identities, event visuals and social content made to stand out.' WHERE slug = 'graphic-design' AND description = 'Branding, illustration, event visuals and social media content.'`);
    await run(`UPDATE site_settings SET data = jsonb_set(data, '{craftSection,subtitle}', '"Side projects where I design, build and experiment, from live websites to brand visuals."'::jsonb) WHERE data->'craftSection'->>'subtitle' = 'Beyond case studies: websites I code, UI explorations and graphic design.'`);
    await db.execute(sql`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_7}) ON CONFLICT (id) DO NOTHING`);
}

/** Sample Web Development items (only if that category is still empty). Edit or delete them in Admin → Craft. */
async function upgradeV6() {
    console.log(`[schema] applying ${SCHEMA_VERSION_6}…`);
    const cat = rows(await db.execute(sql`SELECT id FROM craft_categories WHERE slug = 'websites' LIMIT 1`))[0];
    if (cat) {
        const count = rows(await db.execute(sql`SELECT count(*)::int AS n FROM creations WHERE category_id = ${cat.id}`))[0]?.n || 0;
        if (Number(count) === 0) {
            const samples = [
                ['Rayakan.my.id', '/images/craft/rayakan.jpg', 'Digital invitation platform for weddings, birthdays and khitanan, with a self-serve editor so clients can update their own site.', '2026', 'Vercel', 'https://rayakan.my.id', 'Web App, Neon, Cloudinary', 0],
                ['MDFKINGPC', '/images/craft/mdfkingpc.jpg', 'Website for my gaming gear and laptop repair service in Bandung & Cimahi: services, pricing and WhatsApp booking.', '2026', 'Vercel', 'https://web-mdfkingpc.vercel.app', 'Landing Page, SEO', 1],
                ['Arsi Karya', '/images/craft/arsikarya.jpg', 'Company website for a design & build contractor in Bandung and Bali: services, projects, testimonials and articles.', '', '', 'https://www.arsikarya.id', 'Company Profile', 2],
            ] as const;
            for (const [title, image, desc, worked, published, url, tags, order] of samples) {
                await db.execute(sql`INSERT INTO creations (title, image_url, category, category_id, description, worked_at, published_on, url, is_visible, sort_order)
                    VALUES (${title}, ${image}, ${tags}, ${cat.id}, ${desc}, ${worked}, ${published}, ${url}, true, ${order})`);
            }
        }
    }
    await db.execute(sql`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_6}) ON CONFLICT (id) DO NOTHING`);
}

const ID_SUGGESTIONS: Record<string, { labelId: string; promptId: string }> = {
    Me: { labelId: 'Tentang', promptId: 'Ceritakan tentang Afdal Ramdan' },
    Project: { labelId: 'Proyek', promptId: 'Proyek apa saja yang pernah dikerjakan Afdal?' },
    Skills: { labelId: 'Skill', promptId: 'Apa saja skill Afdal?' },
    Experience: { labelId: 'Pengalaman', promptId: 'Ceritakan pengalaman kerja Afdal' },
    Contact: { labelId: 'Kontak', promptId: 'Bagaimana cara menghubungi Afdal?' },
};

async function upgradeV5() {
    console.log(`[schema] applying ${SCHEMA_VERSION_5}…`);
    await run(`ALTER TABLE ai_chat_logs ADD COLUMN IF NOT EXISTS visitor_id text`);

    // Craft: three categories to match the home page bento
    await run(`UPDATE craft_categories SET name = 'Web Development', description = 'Websites I design and code end to end, from layout to launch.' WHERE slug = 'websites' AND name = 'Websites'`);
    await run(`UPDATE craft_categories SET description = 'Interface explorations for web and mobile apps.' WHERE slug = 'ui-design' AND description = 'Interface explorations for web and mobile.'`);
    await run(`UPDATE craft_categories SET description = 'Branding, illustration, event visuals and social media content.' WHERE slug = 'graphic-design' AND description = 'Branding, illustration and event visuals.'`);
    await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'graphic-design')
        WHERE category_id = (SELECT id FROM craft_categories WHERE slug = 'social-media')
        AND EXISTS (SELECT 1 FROM craft_categories WHERE slug = 'graphic-design')`);
    await run(`DELETE FROM craft_categories WHERE slug = 'social-media'
        AND NOT EXISTS (SELECT 1 FROM creations c WHERE c.category_id = craft_categories.id)`);

    // The old placeholder knowledge text is now covered by the live CMS data
    await run(`UPDATE ai_chat_settings SET knowledge_base = '' WHERE knowledge_base LIKE 'Berikut adalah data tentang bosmu:%' AND length(knowledge_base) < 200`);
    await run(`UPDATE ai_chat_settings SET knowledge_base_id = '' WHERE knowledge_base_id LIKE 'Berikut adalah data tentang bosmu:%' AND length(knowledge_base_id) < 200`);

    // Bilingual suggestion buttons for Bodal AI
    const settings = rows(await db.execute(sql`SELECT id, suggestions FROM ai_chat_settings LIMIT 1`))[0];
    if (settings?.suggestions) {
        try {
            const list = JSON.parse(settings.suggestions);
            if (Array.isArray(list)) {
                const next = list.map((s: any) => (s.labelId ? s : { ...s, ...(ID_SUGGESTIONS[s.label] || {}) }));
                await db.execute(sql`UPDATE ai_chat_settings SET suggestions = ${JSON.stringify(next)} WHERE id = ${settings.id}`);
            }
        } catch { /* keep as is */ }
    }

    await db.execute(sql`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION_5}) ON CONFLICT (id) DO NOTHING`);
    console.log(`[schema] ${SCHEMA_VERSION_5} applied`);
}

async function upgradeV4() {

    console.log(`[schema] applying ${SCHEMA_VERSION}…`);

    await run(`CREATE TABLE IF NOT EXISTS site_settings (
        id serial PRIMARY KEY,
        data jsonb NOT NULL DEFAULT '{}'::jsonb,
        updated_at timestamp NOT NULL DEFAULT now()
    )`);

    await run(`CREATE TABLE IF NOT EXISTS craft_categories (
        id serial PRIMARY KEY,
        name text NOT NULL,
        slug text NOT NULL UNIQUE,
        description text,
        layout text NOT NULL DEFAULT 'gallery',
        sort_order integer NOT NULL DEFAULT 0
    )`);

    await run(`CREATE TABLE IF NOT EXISTS creations (
        id serial PRIMARY KEY,
        title text NOT NULL,
        image_url text NOT NULL,
        category text NOT NULL DEFAULT '',
        created_at timestamp NOT NULL DEFAULT now(),
        updated_at timestamp NOT NULL DEFAULT now()
    )`);

    await run(`CREATE TABLE IF NOT EXISTS education (
        id serial PRIMARY KEY,
        school text NOT NULL,
        degree text,
        date_start text,
        date_end text,
        description text,
        sort_order integer NOT NULL DEFAULT 0
    )`);

    // ---------- Columns ----------
    const columns: [string, string][] = [
        ['projects', 'tagline text'],
        ['projects', 'summary text'],
        ['projects', 'role text'],
        ['creations', 'category_id integer'],
        ['creations', 'description text'],
        ['creations', 'worked_at text'],
        ['creations', 'published_on text'],
        ['creations', 'url text'],
        ['creations', 'images jsonb'],
        ['creations', 'is_visible boolean NOT NULL DEFAULT true'],
        ['creations', 'sort_order integer NOT NULL DEFAULT 0'],
        ['about_page', 'bio text'],
        ['experiences', 'description text'],
        ['certifications', 'credential_url text'],
        ['ai_chat_settings', 'persona_prompt_id text'],
        ['ai_chat_settings', 'knowledge_base_id text'],
        ['ai_chat_logs', 'visitor_id text'],
    ];
    for (const [table, def] of columns) {
        await run(`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${def}`);
    }

    // ---------- Data (only fills gaps, never overwrites edited content) ----------

    // Craft categories + map existing Labs items into them
    const cats = rows(await db.execute(sql`SELECT id FROM craft_categories LIMIT 1`));
    if (cats.length === 0) {
        await run(`INSERT INTO craft_categories (name, slug, description, layout, sort_order) VALUES
            ('Websites', 'websites', 'Sites I designed and built end to end.', 'website', 0),
            ('UI Design', 'ui-design', 'Interface explorations for web and mobile.', 'gallery', 1),
            ('Graphic Design', 'graphic-design', 'Branding, illustration and event visuals.', 'gallery', 2),
            ('Social Media', 'social-media', 'Content designed for Instagram and other channels.', 'gallery', 3)
            ON CONFLICT (slug) DO NOTHING`);
        await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'ui-design')
            WHERE category_id IS NULL AND (category ILIKE '%UI/UX%' OR category ILIKE '%Web%' OR category ILIKE '%Dashboard%' OR category ILIKE '%Mobile%' OR category ILIKE '%Landing%')`);
        await run(`UPDATE creations SET category_id = (SELECT id FROM craft_categories WHERE slug = 'graphic-design')
            WHERE category_id IS NULL`);
    }

    // Real WhatsApp number instead of the placeholder
    await run(`UPDATE contact_page SET whatsapp_number = '${WHATSAPP_NUMBER}' WHERE whatsapp_number IS NULL OR whatsapp_number = '' OR whatsapp_number = '${PLACEHOLDER_NUMBER}'`);
    await run(`UPDATE contact_page SET phone = '+62 877-7729-9033' WHERE phone IS NULL OR phone = '' OR phone LIKE '+62 812-3456-7890%'`);
    await run(`UPDATE home_page SET cta_url = '' WHERE cta_url LIKE '%${PLACEHOLDER_NUMBER}%'`);

    // Professional (non-flattering) Bodal persona, only if the old default is still in place
    await db.execute(sql`UPDATE ai_chat_settings SET persona_prompt_id = ${DEFAULT_PERSONA_ID}
        WHERE persona_prompt_id IS NULL OR persona_prompt_id ILIKE '%menjilat%' OR persona_prompt_id ILIKE '%pacar%'`);
    await db.execute(sql`UPDATE ai_chat_settings SET persona_prompt = ${DEFAULT_PERSONA_EN}
        WHERE persona_prompt IS NULL OR persona_prompt = '' OR persona_prompt ILIKE '%menjilat%' OR persona_prompt ILIKE '%pacar%' OR persona_prompt LIKE 'Kamu adalah asisten virtual yang sangat setia%'`);

    // Education: start with the school mentioned in the bio
    const edu = rows(await db.execute(sql`SELECT id FROM education LIMIT 1`));
    if (edu.length === 0) {
        await run(`INSERT INTO education (school, degree, sort_order) VALUES ('Politeknik Negeri Bandung', '', 0)`);
    }

    await db.execute(sql`INSERT INTO schema_migrations (id) VALUES (${SCHEMA_VERSION}) ON CONFLICT (id) DO NOTHING`);
    console.log(`[schema] ${SCHEMA_VERSION} applied`);
}

let pending: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
    if (!pending) {
        pending = upgrade().catch((err) => {
            console.error('[schema] upgrade failed, will retry on next request:', err);
            pending = null;
        });
    }
    return pending ?? Promise.resolve();
}
