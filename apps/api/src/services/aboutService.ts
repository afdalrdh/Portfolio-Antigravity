import { db } from '../db/index.js';
import { runAll } from '../db/batch.js';
import { aboutPage, aboutTools, experiences, certifications, galleryImages, education } from '../db/schema/about.js';
import { eq } from 'drizzle-orm';

/** Turn the legacy HTML bio into plain paragraphs ("\n\n"-separated). */
export function htmlToText(html: string) {
    return (html || '')
        .replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, '')
        .replace(/<a[^>]*href="mailto:([^"]+)"[^>]*>[\s\S]*?<\/a>/gi, '$1')
        .replace(/<\/p>\s*<p[^>]*>/gi, '\n\n')
        .replace(/<br\s*\/?>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

const safe = <T,>(p: Promise<T>, fallback: T) => p.catch(() => fallback);

export const aboutService = {
    async getAboutPage() {
        const [pageRows, tools, exps, certs, gallery, edu] = await Promise.all([
            db.select().from(aboutPage).limit(1),
            db.select().from(aboutTools).orderBy(aboutTools.sortOrder),
            db.select().from(experiences).orderBy(experiences.sortOrder),
            db.select().from(certifications).orderBy(certifications.sortOrder),
            db.select().from(galleryImages).orderBy(galleryImages.sortOrder),
            safe(db.select().from(education).orderBy(education.sortOrder), [] as any[]),
        ]);
        const page = pageRows[0] || { id: 0, bioDescription: '', bio: '' };
        return {
            page: { ...page, bio: page.bio || htmlToText(page.bioDescription || '') },
            tools,
            experiences: exps,
            education: edu,
            certifications: certs,
            galleryImages: gallery,
        };
    },

    /**
     * Replace the About content. Lists are replaced wholesale (delete + insert) in one
     * atomic batch, so a failed save never leaves the page half-empty.
     */
    async updateAboutPage(data: any) {
        const queries: any[] = [];
        const [existing] = await db.select().from(aboutPage).limit(1);
        const bio = data.page?.bio ?? data.bio;
        if (bio !== undefined) {
            if (existing) {
                queries.push(db.update(aboutPage).set({ bio, updatedAt: new Date() }).where(eq(aboutPage.id, existing.id)));
            } else {
                queries.push(db.insert(aboutPage).values({ bio, bioDescription: '' }));
            }
        }

        if (Array.isArray(data.tools)) {
            queries.push(db.delete(aboutTools));
            const rows = data.tools.filter((t: any) => t?.name).map((t: any, i: number) => ({ name: t.name, iconCode: t.iconCode || '', sortOrder: i }));
            if (rows.length) queries.push(db.insert(aboutTools).values(rows));
        }

        if (Array.isArray(data.experiences)) {
            queries.push(db.delete(experiences));
            const rows = data.experiences.filter((e: any) => e?.company || e?.title).map((e: any, i: number) => ({
                logoUrl: e.logoUrl || '',
                title: e.title || '',
                company: e.company || '',
                dateStart: e.dateStart || '',
                dateEnd: e.dateEnd || 'Present',
                contractType: e.contractType || '',
                description: e.description || '',
                sortOrder: i,
            }));
            if (rows.length) queries.push(db.insert(experiences).values(rows));
        }

        if (Array.isArray(data.education)) {
            queries.push(db.delete(education));
            const rows = data.education.filter((e: any) => e?.school).map((e: any, i: number) => ({
                school: e.school,
                degree: e.degree || '',
                dateStart: e.dateStart || '',
                dateEnd: e.dateEnd || '',
                description: e.description || '',
                sortOrder: i,
            }));
            if (rows.length) queries.push(db.insert(education).values(rows));
        }

        if (Array.isArray(data.certifications)) {
            queries.push(db.delete(certifications));
            const rows = data.certifications.filter((c: any) => c?.title).map((c: any, i: number) => ({
                logoUrl: c.logoUrl || '',
                title: c.title,
                issuer: c.issuer || '',
                dateStart: c.dateStart || '',
                dateEnd: c.dateEnd || '',
                credentialUrl: c.credentialUrl || '',
                sortOrder: i,
            }));
            if (rows.length) queries.push(db.insert(certifications).values(rows));
        }

        if (Array.isArray(data.galleryImages)) {
            queries.push(db.delete(galleryImages));
            const rows = data.galleryImages.filter((g: any) => g?.imageUrl).map((g: any, i: number) => ({ imageUrl: g.imageUrl, sortOrder: i }));
            if (rows.length) queries.push(db.insert(galleryImages).values(rows));
        }

        await runAll(queries);
        return this.getAboutPage();
    },
};
