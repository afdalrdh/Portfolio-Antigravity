import { db } from '../db/index.js';
import { runAll } from '../db/batch.js';
import { homePage, socialLinks } from '../db/schema/home.js';
import { eq } from 'drizzle-orm';

export const homeService = {
    async getHomePage() {
        const [pageRows, links] = await Promise.all([
            db.select().from(homePage).limit(1),
            db.select().from(socialLinks).orderBy(socialLinks.sortOrder),
        ]);
        return {
            page: pageRows[0] || { id: 0, profileImageUrl: '', heroHeadline: '', ctaText: '', ctaUrl: '' },
            socialLinks: links,
        };
    },

    async updateHomePage(data: {
        profileImageUrl?: string;
        heroHeadline?: string;
        ctaText?: string;
        ctaUrl?: string;
        socialLinks?: { name: string; url: string }[];
    }) {
        const [existing] = await db.select().from(homePage).limit(1);
        const values = {
            profileImageUrl: data.profileImageUrl,
            heroHeadline: data.heroHeadline,
            ctaText: data.ctaText,
            ctaUrl: data.ctaUrl,
        };
        const queries: any[] = [
            existing
                ? db.update(homePage).set({ ...values, updatedAt: new Date() }).where(eq(homePage.id, existing.id))
                : db.insert(homePage).values(values),
        ];
        if (Array.isArray(data.socialLinks)) {
            queries.push(db.delete(socialLinks));
            const rows = data.socialLinks.filter((l) => l?.name && l?.url).map((l, i) => ({ name: l.name, url: l.url, sortOrder: i }));
            if (rows.length) queries.push(db.insert(socialLinks).values(rows));
        }
        await runAll(queries);
        return this.getHomePage();
    },
};
