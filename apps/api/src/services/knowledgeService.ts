import { aboutService } from './aboutService.js';
import { projectService } from './projectService.js';
import { craftService } from './craftService.js';
import { siteService } from './siteService.js';

let cache: { text: string; at: number } | null = null;
const TTL = 5 * 60 * 1000;

/**
 * A compact, always-current fact sheet built from the CMS content, so Bodal AI
 * knows about new projects and experience without anyone editing its prompt.
 */
export async function buildSiteKnowledge(): Promise<string> {
    if (cache && Date.now() - cache.at < TTL) return cache.text;

    const [site, about, projects, craft] = await Promise.all([
        siteService.getPublicSite(),
        aboutService.getAboutPage(),
        projectService.listProjects(true),
        craftService.getPublicCraft(),
    ]);
    const base = site.settings.siteUrl.replace(/\/$/, '');
    const lines: string[] = [];

    lines.push(`Name: ${site.settings.siteName}. Role: ${site.settings.jobTitle}. Location: ${site.contact.location}.`);
    if (site.settings.showAvailability && site.settings.availability) lines.push(`Availability: ${site.settings.availability}.`);
    if (about.page.bio) lines.push(`Bio: ${about.page.bio.replace(/\s+/g, ' ')}`);
    if (about.tools.length) lines.push(`Skills & tools: ${about.tools.map((t: any) => t.name).join(', ')}.`);

    if (about.experiences.length) {
        lines.push('Work experience:');
        for (const e of about.experiences as any[]) {
            lines.push(`- ${e.title} at ${e.company} (${e.contractType || 'role'}, ${e.dateStart}–${e.dateEnd})${e.description ? `: ${e.description}` : ''}`);
        }
    }
    if (about.education.length) {
        lines.push('Education:');
        for (const e of about.education as any[]) {
            lines.push(`- ${e.school}${e.degree ? `, ${e.degree}` : ''}${e.dateStart ? ` (${e.dateStart}–${e.dateEnd || ''})` : ''}`);
        }
    }
    if (about.certifications.length) {
        lines.push(`Certifications: ${(about.certifications as any[]).map((c) => `${c.title} (${c.issuer}, ${c.dateStart})`).join('; ')}.`);
    }

    if (projects.length) {
        lines.push('Case studies on the portfolio:');
        for (const p of projects as any[]) {
            lines.push(`- [${p.title}](${base}/project/${p.slug}) — ${p.tagline || p.category || ''} for ${p.company || 'a client'}, ${p.year || ''}.${p.summary ? ' ' + p.summary : ''}${p.liveLink ? ` Live: ${p.liveLink}` : ''}`);
        }
    }

    if (craft.categories.length) {
        lines.push(`Craft page (${base}/craft) — side projects:`);
        for (const c of craft.categories) {
            const items = c.items.slice(0, 12).map((i: any) => i.title + (i.url ? ` (${i.url})` : '')).join(', ');
            lines.push(`- ${c.name}: ${items}`);
        }
    }

    const contact: string[] = [];
    if (site.contact.email) contact.push(`email ${site.contact.email}`);
    if (site.contact.whatsappNumber) contact.push(`WhatsApp https://wa.me/${site.contact.whatsappNumber}`);
    for (const l of site.socialLinks) contact.push(`${l.name.replace(/^(Fa|Si|Fi)/, '')}: ${l.url}`);
    if (site.settings.resumeUrl) contact.push(`Resume/CV: ${site.settings.resumeUrl}`);
    if (contact.length) lines.push(`Contact: ${contact.join(' · ')}`);

    const text = lines.join('\n');
    cache = { text, at: Date.now() };
    return text;
}
