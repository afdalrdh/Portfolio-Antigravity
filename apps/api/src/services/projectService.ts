import { db } from '../db/index.js';
import { runAll } from '../db/batch.js';
import { projects, projectBlocks } from '../db/schema/project.js';
import { and, asc, eq, inArray, ne } from 'drizzle-orm';

/** First sentence of a text, trimmed to about `max` characters. */
function firstSentence(text: string, max = 130) {
    const clean = String(text || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    const m = clean.match(/^.*?[.!?](\s|$)/);
    let out = (m ? m[0] : clean).trim();
    if (out.length > max) out = out.slice(0, max).replace(/\s+\S*$/, '') + '…';
    return out;
}

type BlockInput = {
    type: string;
    title?: string;
    text?: string;
    imageUrl?: string;
    imageUrl2?: string;
    fontFamily?: string;
    colors?: string[];
};

type ProjectInput = {
    title: string;
    category?: string;
    slug: string;
    tagline?: string;
    summary?: string;
    role?: string;
    company?: string;
    year?: string;
    liveLink?: string;
    coverImageUrl?: string;
    visibility?: string;
    sortOrder?: number;
    blocks?: BlockInput[];
};

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const blockRows = (projectId: number, blocks: BlockInput[]) =>
    blocks.map((block, index) => ({
        projectId,
        type: block.type,
        sortOrder: index,
        title: block.title || null,
        text: block.text || null,
        imageUrl: block.imageUrl || null,
        imageUrl2: block.imageUrl2 || null,
        fontFamily: block.fontFamily || null,
        colors: Array.isArray(block.colors) ? block.colors.filter(Boolean) : null,
    }));

export const projectService = {
    async listProjects(onlyPublic = false) {
        const query = db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.createdAt));
        const list = onlyPublic ? await query.where(eq(projects.visibility, 'public')) : await query;
        return list;
    },

    /** Public projects for cards, each with a one-line `blurb`: tagline, else summary, else the first sentence of the case study. */
    async listPublicCards() {
        const list = await this.listProjects(true);
        const need = list.filter((p: any) => !p.tagline && !p.summary).map((p) => p.id);
        const firstText = new Map<number, string>();
        if (need.length) {
            const blocks = await db.select().from(projectBlocks)
                .where(and(inArray(projectBlocks.projectId, need), eq(projectBlocks.type, 'narrative')))
                .orderBy(asc(projectBlocks.sortOrder));
            for (const b of blocks) if (b.text && !firstText.has(b.projectId)) firstText.set(b.projectId, b.text);
        }
        return list.map((p: any) => ({ ...p, blurb: p.tagline || firstSentence(p.summary || firstText.get(p.id) || '') }));
    },

    async getProjectBySlug(slug: string) {
        const [project] = await db.select().from(projects).where(eq(projects.slug, slug)).limit(1);
        if (!project) return null;
        const blocks = await db.select().from(projectBlocks).where(eq(projectBlocks.projectId, project.id)).orderBy(asc(projectBlocks.sortOrder));
        return { ...project, blocks };
    },

    /** Public case study plus the next project, for the "Next project" link at the bottom. */
    async getPublicProject(slug: string) {
        const project = await this.getProjectBySlug(slug);
        if (!project || project.visibility !== 'public') return null;
        const list = await this.listProjects(true);
        const idx = list.findIndex((p) => p.id === project.id);
        const next = list.length > 1 ? list[(idx + 1) % list.length] : null;
        const prev = list.length > 2 ? list[(idx - 1 + list.length) % list.length] : null;
        const pick = (p: any) => (p ? { slug: p.slug, title: p.title, tagline: p.tagline, category: p.category, coverImageUrl: p.coverImageUrl } : null);
        return { ...project, prev: pick(prev), next: pick(next) };
    },

    async getProjectById(id: number) {
        const [project] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
        if (!project) return null;
        const blocks = await db.select().from(projectBlocks).where(eq(projectBlocks.projectId, project.id)).orderBy(asc(projectBlocks.sortOrder));
        return { ...project, blocks };
    },

    async isSlugTaken(slug: string, exceptId?: number) {
        const cond = exceptId ? and(eq(projects.slug, slug), ne(projects.id, exceptId)) : eq(projects.slug, slug);
        const rows = await db.select({ id: projects.id }).from(projects).where(cond).limit(1);
        return rows.length > 0;
    },

    async createProject(data: ProjectInput) {
        const slug = slugify(data.slug || data.title);
        if (await this.isSlugTaken(slug)) throw new Error(`The URL slug "${slug}" is already used by another project.`);
        const [project] = await db.insert(projects).values({
            title: data.title,
            category: data.category,
            slug,
            tagline: data.tagline,
            summary: data.summary,
            role: data.role,
            company: data.company,
            year: data.year,
            liveLink: data.liveLink,
            coverImageUrl: data.coverImageUrl,
            visibility: data.visibility || 'draft',
            sortOrder: data.sortOrder ?? 999,
        }).returning();

        if (data.blocks?.length) {
            await db.insert(projectBlocks).values(blockRows(project.id, data.blocks));
        }
        return this.getProjectById(project.id);
    },

    async updateProject(id: number, data: Partial<ProjectInput>) {
        const [existing] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
        if (!existing) return null;
        const slug = data.slug !== undefined ? slugify(data.slug) : existing.slug;
        if (slug !== existing.slug && (await this.isSlugTaken(slug, id))) {
            throw new Error(`The URL slug "${slug}" is already used by another project.`);
        }

        const queries: any[] = [
            db.update(projects).set({
                title: data.title ?? existing.title,
                category: data.category ?? existing.category,
                slug,
                tagline: data.tagline ?? existing.tagline,
                summary: data.summary ?? existing.summary,
                role: data.role ?? existing.role,
                company: data.company ?? existing.company,
                year: data.year ?? existing.year,
                liveLink: data.liveLink ?? existing.liveLink,
                coverImageUrl: data.coverImageUrl ?? existing.coverImageUrl,
                visibility: data.visibility ?? existing.visibility,
                sortOrder: data.sortOrder ?? existing.sortOrder,
                updatedAt: new Date(),
            }).where(eq(projects.id, id)),
        ];

        if (Array.isArray(data.blocks)) {
            queries.push(db.delete(projectBlocks).where(eq(projectBlocks.projectId, id)));
            if (data.blocks.length) queries.push(db.insert(projectBlocks).values(blockRows(id, data.blocks)));
        }
        await runAll(queries);
        return this.getProjectById(id);
    },

    async deleteProject(id: number) {
        const [deleted] = await db.delete(projects).where(eq(projects.id, id)).returning();
        return deleted || null;
    },

    async reorderProjects(projectIds: number[]) {
        await runAll(projectIds.map((pid, i) => db.update(projects).set({ sortOrder: i }).where(eq(projects.id, Number(pid)))));
    },
};
