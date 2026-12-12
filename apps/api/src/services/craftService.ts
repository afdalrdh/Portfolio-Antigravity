import { db } from '../db/index.js';
import { runAll } from '../db/batch.js';
import { creations, craftCategories } from '../db/schema/labs.js';
import { asc, desc, eq } from 'drizzle-orm';

type CraftItemInput = {
    title: string;
    imageUrl: string;
    categoryId?: number | null;
    category?: string; // tags
    description?: string;
    workedAt?: string;
    publishedOn?: string;
    url?: string;
    images?: string[];
    isVisible?: boolean;
    sortOrder?: number;
};

type CategoryInput = { name: string; slug?: string; description?: string; layout?: string; sortOrder?: number };

const slugify = (s: string) =>
    s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `category-${Date.now()}`;

const cleanItem = (data: Partial<CraftItemInput>) => ({
    title: data.title,
    imageUrl: data.imageUrl,
    categoryId: data.categoryId === undefined ? undefined : data.categoryId ? Number(data.categoryId) : null,
    category: data.category,
    description: data.description,
    workedAt: data.workedAt,
    publishedOn: data.publishedOn,
    url: data.url,
    images: Array.isArray(data.images) ? data.images.filter(Boolean) : undefined,
    isVisible: data.isVisible,
    sortOrder: data.sortOrder,
});

export const craftService = {
    async listCategories() {
        return db.select().from(craftCategories).orderBy(asc(craftCategories.sortOrder), asc(craftCategories.id));
    },

    async listItems(onlyVisible = false) {
        const items = await db
            .select()
            .from(creations)
            .orderBy(asc(creations.sortOrder), desc(creations.createdAt));
        return onlyVisible ? items.filter((i) => i.isVisible !== false) : items;
    },

    /** Public payload: categories with their visible items, empty categories removed. */
    async getPublicCraft() {
        const [categories, items] = await Promise.all([this.listCategories(), this.listItems(true)]);
        const known = new Set(categories.map((c) => c.id));
        const groups = categories.map((c) => ({ ...c, items: items.filter((i) => i.categoryId === c.id) }));
        const uncategorized = items.filter((i) => !i.categoryId || !known.has(i.categoryId));
        if (uncategorized.length) {
            groups.push({ id: 0, name: 'Other', slug: 'other', description: '', layout: 'gallery', sortOrder: 999, items: uncategorized });
        }
        return { categories: groups.filter((g) => g.items.length > 0) };
    },

    async createCategory(data: CategoryInput) {
        const [row] = await db.insert(craftCategories).values({
            name: data.name,
            slug: slugify(data.slug || data.name),
            description: data.description || '',
            layout: data.layout === 'website' ? 'website' : 'gallery',
            sortOrder: data.sortOrder ?? 99,
        }).returning();
        return row;
    },

    async updateCategory(id: number, data: Partial<CategoryInput>) {
        const [row] = await db.update(craftCategories).set({
            name: data.name,
            slug: data.slug ? slugify(data.slug) : undefined,
            description: data.description,
            layout: data.layout ? (data.layout === 'website' ? 'website' : 'gallery') : undefined,
            sortOrder: data.sortOrder,
        }).where(eq(craftCategories.id, id)).returning();
        return row;
    },

    async deleteCategory(id: number) {
        // Items are kept and become "uncategorized" instead of being deleted.
        await runAll([
            db.update(creations).set({ categoryId: null }).where(eq(creations.categoryId, id)),
            db.delete(craftCategories).where(eq(craftCategories.id, id)),
        ]);
        return true;
    },

    async reorderCategories(ids: number[]) {
        await runAll(ids.map((id, i) => db.update(craftCategories).set({ sortOrder: i }).where(eq(craftCategories.id, Number(id)))));
    },

    async createItem(data: CraftItemInput) {
        const values: any = cleanItem(data);
        values.category = values.category ?? '';
        values.sortOrder = values.sortOrder ?? 0;
        const [row] = await db.insert(creations).values(values).returning();
        return row;
    },

    async updateItem(id: number, data: Partial<CraftItemInput>) {
        const [row] = await db.update(creations)
            .set({ ...cleanItem(data), updatedAt: new Date() } as any)
            .where(eq(creations.id, id))
            .returning();
        return row;
    },

    async deleteItem(id: number) {
        await db.delete(creations).where(eq(creations.id, id));
        return true;
    },

    async reorderItems(ids: number[]) {
        await runAll(ids.map((id, i) => db.update(creations).set({ sortOrder: i }).where(eq(creations.id, Number(id)))));
    },
};
