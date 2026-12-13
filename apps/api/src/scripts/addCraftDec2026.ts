/**
 * Tambah item Craft baru (Des 2026) + chip Tools Claude & Antigravity + bio About langsung ke database produksi.
 *
 *   cd apps/api
 *   npx tsx src/scripts/addCraftDec2026.ts
 *
 * Aman dijalankan ulang: item yang judulnya sudah ada di kategorinya dilewati.
 * Item yang gambarnya belum ada di apps/web/public/images/craft/ juga dilewati.
 */
import 'dotenv/config';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { sql } from 'drizzle-orm';
import { db } from '../db/index.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, '../../../web/public');

type Item = {
    category: 'websites' | 'ui-design' | 'graphic-design';
    title: string;
    image: string;
    images?: string[];
    description: string;
    workedAt: string;
    publishedOn: string;
    url: string;
    tags: string;
};

const items: Item[] = [
    // ── Web Development (urutan: terbaru dulu, ditaruh setelah item yang sudah ada)
    {
        category: 'websites',
        title: 'Wedding Afdal & Putri',
        image: '/images/craft/wedding-afdal-putri.jpg',
        description: 'Our own wedding website: love story, event date and location, photo memories, RSVP and a digital gift, with background music.',
        workedAt: '2026',
        publishedOn: '',
        url: 'https://wedding.afdalrdh.com/',
        tags: 'Wedding Website, Personal',
    },
    {
        category: 'websites',
        title: 'Mortar Busa Karya Nusantara',
        image: '/images/craft/mortarbusa.jpg',
        images: ['/images/craft/mortarbusa-full.jpg'],
        description: 'Company website for a lightweight mortar foam construction company: products, project portfolio, client testimonials, service areas and articles.',
        workedAt: '2025',
        publishedOn: '',
        url: 'https://mortarbusa.com/',
        tags: 'Company Profile',
    },
    {
        category: 'websites',
        title: 'Airi',
        image: '/images/craft/airi.jpg',
        description: 'WordPress website for Airi Indonesia, eco-friendly drinking water refill stations: smart city mission, station locations and contact.',
        workedAt: '2024',
        publishedOn: 'WordPress',
        url: 'https://mengairi.id/',
        tags: 'Company Profile, WordPress',
    },
    {
        category: 'websites',
        title: 'TRiAct',
        image: '/images/craft/triact.jpg',
        description: 'Website for TRiAct, an integrated professional services group. Part of a set of four sites: the main TRiAct site plus the KKP, KAP and RDE subsites.',
        workedAt: '2022',
        publishedOn: 'WordPress',
        url: 'https://triact.co.id/',
        tags: 'Company Profile, WordPress',
    },
    // ── UI Design
    {
        category: 'ui-design',
        title: 'Girby Clothes',
        image: '/images/craft/girby.jpg',
        images: ['/images/craft/girby-full.jpg'],
        description: 'E-commerce homepage for a kids clothing brand: categories, best sellers with discounts and a newsletter voucher.',
        workedAt: '2026',
        publishedOn: '',
        url: '',
        tags: 'E-commerce, Web Design',
    },
    // ── Graphic Design
    {
        category: 'graphic-design',
        title: 'Blood Kaneki',
        image: '/images/craft/blood-kaneki.jpg',
        description: 'Digital fan-art illustration drawn with a pen tablet.',
        workedAt: '',
        publishedOn: '',
        url: '',
        tags: 'Illustration, Pen Tablet',
    },
    {
        category: 'graphic-design',
        title: 'Unmasked Reality T-Shirt',
        image: '/images/craft/unmasked-reality.jpg',
        images: ['/images/craft/unmasked-reality-full.jpg'],
        description: 'Apparel design for DYSL3XIA: a cracked kitsune mask revealing a skull, framed by an arched "Unmasked Reality" wordmark, with a small chest print on the front.',
        workedAt: '2025',
        publishedOn: '',
        url: '',
        tags: 'Apparel, Illustration',
    },
];

const rows = (r: any): any[] => (Array.isArray(r) ? r : r?.rows ?? []);

async function main() {
    const added: string[] = [];
    const skipped: string[] = [];

    for (const it of items) {
        if (!existsSync(path.join(publicDir, it.image))) {
            skipped.push(`${it.title} (gambar ${it.image} belum ada)`);
            continue;
        }
        const cat = rows(await db.execute(sql`SELECT id FROM craft_categories WHERE slug = ${it.category} LIMIT 1`))[0];
        if (!cat) throw new Error(`Kategori "${it.category}" tidak ditemukan.`);

        const exists = rows(await db.execute(sql`SELECT id FROM creations WHERE category_id = ${cat.id} AND lower(title) = lower(${it.title}) LIMIT 1`))[0];
        if (exists) {
            skipped.push(`${it.title} (sudah ada)`);
            continue;
        }

        // Web Development: taruh di belakang. UI & Graphic Design: taruh paling depan agar terlihat.
        const agg = rows(await db.execute(sql`SELECT coalesce(min(sort_order), 0)::int AS lo, coalesce(max(sort_order), -1)::int AS hi FROM creations WHERE category_id = ${cat.id}`))[0];
        const order = it.category === 'websites' ? Number(agg.hi) + 1 : Number(agg.lo) - 1;
        const images = it.images?.length ? JSON.stringify(it.images) : null;

        await db.execute(sql`INSERT INTO creations (title, image_url, category, category_id, description, worked_at, published_on, url, images, is_visible, sort_order)
            VALUES (${it.title}, ${it.image}, ${it.tags}, ${cat.id}, ${it.description}, ${it.workedAt}, ${it.publishedOn}, ${it.url}, ${images}::jsonb, true, ${order})`);
        added.push(`${it.title} → ${it.category}`);
    }

    // ── About → Tools: chip AI (ditaruh setelah WordPress)
    const tools: [string, string][] = [['Claude', 'SiClaude'], ['Antigravity', 'SiGoogle']];
    for (const [name, icon] of tools) {
        const has = rows(await db.execute(sql`SELECT id FROM about_tools WHERE lower(name) = lower(${name}) LIMIT 1`))[0];
        if (has) { skipped.push(`Tool ${name} (sudah ada)`); continue; }
        const hi = rows(await db.execute(sql`SELECT coalesce(max(sort_order), -1)::int AS hi FROM about_tools`))[0];
        await db.execute(sql`INSERT INTO about_tools (name, icon_code, sort_order) VALUES (${name}, ${icon}, ${Number(hi.hi) + 1})`);
        added.push(`Tool ${name} → About`);
    }

    // ── About → bio (paragraf dipisah baris kosong; paragraf pertama = lead)
    const bio = [
        "I'm a UI/UX Designer with 4 years of experience, currently at Padepokan Tujuh Sembilan. I study how people use products and turn complex ideas into interfaces that feel simple. I graduated from Politeknik Negeri Bandung.",
        "AI is part of how I work. I use Claude to speed up research and writing, and Antigravity to turn designs into working prototypes and websites, like this one. That leaves more of my time for the decisions that matter: what to build, and why.",
        "Outside work, I love clean typography, minimal interfaces and outdoor adventures. Say hi at afdalramdan@email.com!",
    ].join('\n\n');
    await db.execute(sql`UPDATE about_page SET bio = ${bio}, updated_at = now()`);
    added.push('Bio About diperbarui');

    console.log('\nDitambahkan:');
    for (const a of added) console.log(`  ✓ ${a}`);
    if (!added.length) console.log('  (tidak ada)');
    if (skipped.length) {
        console.log('\nDilewati:');
        for (const s of skipped) console.log(`  • ${s}`);
    }
    console.log('');
    process.exit(0);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
