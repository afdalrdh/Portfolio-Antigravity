import { db } from '../db/index.js';
import { siteSettings } from '../db/schema/site.js';
import { contactPage } from '../db/schema/contact.js';
import { homePage, socialLinks } from '../db/schema/home.js';
import { eq } from 'drizzle-orm';

export const DEFAULT_SETTINGS = {
    siteName: 'Afdal Ramdan',
    siteTitle: 'Afdal Ramdan — UI/UX & Product Designer',
    siteDescription: 'Afdal Ramdan is a UI/UX and product designer from Bandung, Indonesia who designs and builds web and mobile products, design systems and brand identities.',
    siteUrl: 'https://afdalrdh.com',
    ogImageUrl: '',
    jobTitle: 'UI/UX & Product Designer',
    location: 'Bandung, Indonesia',
    availability: 'Open to full-time roles & freelance projects',
    showAvailability: true,
    resumeUrl: '',
    heroStats: [
        { value: '4+', label: 'years' },
        { value: '6', label: 'case studies' },
        { value: '20+', label: 'side projects' },
    ],
    workSectionTitle: 'Selected work',
    workSectionSubtitle: 'Case studies of products I have shipped.',
    craftBanner: {
        eyebrow: 'Craft',
        title: 'Explore my craft',
        subtitle: 'Websites I build, UI explorations, graphic & social media design.',
        buttonText: 'Explore craft',
    },
    craftSection: {
        title: 'Explore my craft',
        subtitle: 'Side projects I design, build and experiment with.',
    },
    process: {
        title: 'How I work',
        subtitle: 'A clear process from the first call to launch.',
        steps: [
            { title: 'Kick-off', text: 'A short call to understand your goals, users and constraints. We agree on scope, timeline and how we will work together.' },
            { title: 'Research & strategy', text: 'I look at the problem, your users and competitors, then map the key flows and information architecture.' },
            { title: 'Wireframes', text: 'Low-fidelity layouts to get structure and content right before any visual design.' },
            { title: 'UI design & prototype', text: 'High-fidelity screens in Figma built on a consistent design system, with a clickable prototype for feedback.' },
            { title: 'Development', text: 'I build fast, responsive and SEO-friendly pages, or hand over clean specs and assets to your developers.' },
            { title: 'Launch & support', text: 'Testing on every device, launch, and support afterwards for fixes and improvements.' },
        ],
    },
    intro: { enabled: true, text: 'afdalrdh.' },
    craftIntro: 'A collection of side projects: websites I design and code, UI explorations, and graphic work for brands, events and social media.',
    ctaBadge: 'Available for new projects',
    aboutCtaTitle: "Let's work together",
    aboutCtaText: "I'm open to full-time product design roles and selected freelance projects. The fastest way to reach me is WhatsApp or email.",
    footerNote: 'Designed & built in Bandung.',
};

export type SiteSettings = typeof DEFAULT_SETTINGS;

function merge(data: Record<string, any> | undefined): SiteSettings {
    const d = data || {};
    return {
        ...DEFAULT_SETTINGS,
        ...d,
        craftBanner: { ...DEFAULT_SETTINGS.craftBanner, ...(d.craftBanner || {}) },
        craftSection: { ...DEFAULT_SETTINGS.craftSection, ...(d.craftSection || {}) },
        process: {
            ...DEFAULT_SETTINGS.process,
            ...(d.process || {}),
            steps: Array.isArray(d.process?.steps) ? d.process.steps : DEFAULT_SETTINGS.process.steps,
        },
        intro: { ...DEFAULT_SETTINGS.intro, ...(d.intro || {}) },
        heroStats: Array.isArray(d.heroStats) ? d.heroStats : DEFAULT_SETTINGS.heroStats,
    };
}

export const siteService = {
    async getSettings(): Promise<SiteSettings> {
        try {
            const [row] = await db.select().from(siteSettings).limit(1);
            return merge(row?.data);
        } catch (err) {
            console.warn('site_settings unavailable, using defaults:', (err as any)?.message);
            return merge({});
        }
    },

    async updateSettings(data: Record<string, any>) {
        const [row] = await db.select().from(siteSettings).limit(1);
        const next = { ...(row?.data || {}), ...data };
        if (row) {
            await db.update(siteSettings).set({ data: next, updatedAt: new Date() }).where(eq(siteSettings.id, row.id));
        } else {
            await db.insert(siteSettings).values({ data: next });
        }
        return this.getSettings();
    },

    /** Everything the public layout needs on every page (nav, footer, contact, SEO). */
    async getPublicSite() {
        const [settings, contactRows, homeRows, links] = await Promise.all([
            this.getSettings(),
            db.select().from(contactPage).limit(1).catch(() => []),
            db.select().from(homePage).limit(1).catch(() => []),
            db.select().from(socialLinks).orderBy(socialLinks.sortOrder).catch(() => []),
        ]);
        const contact = contactRows[0] || null;
        const home = homeRows[0] || null;
        const whatsappNumber = (contact?.whatsappNumber || '').replace(/[^\d]/g, '');
        const whatsappMessage = contact?.defaultMessage || "Hi Afdal, I saw your portfolio and I'd like to talk.";
        return {
            settings,
            profileImageUrl: home?.profileImageUrl || '',
            contact: {
                email: contact?.email || '',
                phone: contact?.phone || '',
                location: contact?.location || settings.location,
                whatsappNumber,
                whatsappMessage,
                whatsappUrl: whatsappNumber
                    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
                    : '',
            },
            socialLinks: links.map((l: any) => ({ id: l.id, name: l.name, url: l.url })),
        };
    },
};
