import { Router } from 'express';
import { homeService } from '../services/homeService.js';
import { aboutService } from '../services/aboutService.js';
import { projectService } from '../services/projectService.js';
import { aiChatService } from '../services/aiChatService.js';
import { craftService } from '../services/craftService.js';
import { siteService } from '../services/siteService.js';
import { handle } from './handler.js';

const router = Router();
const CACHE = 60; // seconds at the CDN edge

// Shared layout data: settings, contact, social links
router.get('/site', handle(() => siteService.getPublicSite(), { cache: CACHE }));

// Landing page: hero + public projects
router.get('/home', handle(async () => {
    const [home, projects, craft, allCategories] = await Promise.all([
        homeService.getHomePage(),
        projectService.listPublicCards(),
        craftService.getPublicCraft().catch(() => ({ categories: [] as any[] })),
        craftService.listCategories().catch(() => [] as any[]),
    ]);
    // A few Craft thumbnails for the "Explore my craft" banner
    const craftPreview = craft.categories
        .flatMap((c: any) => c.items)
        .filter((i: any) => i.imageUrl && !/\.gif$/i.test(i.imageUrl))
        .slice(0, 3)
        .map((i: any) => ({ title: i.title, imageUrl: i.imageUrl }));
    const craftCount = craft.categories.reduce((n: number, c: any) => n + c.items.length, 0);
    // One card per Craft category for the home page bento
    const craftCategories = allCategories.map((cat: any) => {
        const items = craft.categories.find((c: any) => c.id === cat.id)?.items || [];
        return {
            slug: cat.slug,
            name: cat.name,
            description: cat.description,
            layout: cat.layout,
            count: items.length,
            images: items.filter((i: any) => i.imageUrl).slice(0, 3).map((i: any) => i.imageUrl),
        };
    });
    return { ...home, projects, craftPreview, craftCount, craftCategories };
}, { cache: CACHE }));

router.get('/about', handle(() => aboutService.getAboutPage(), { cache: CACHE }));
router.get('/projects', handle(() => projectService.listPublicCards(), { cache: CACHE }));
router.get('/projects/:slug', handle((req) => projectService.getPublicProject(String(req.params.slug)), { cache: CACHE }));
router.get('/craft', handle(() => craftService.getPublicCraft(), { cache: CACHE }));

// AI chat
router.get('/ai-chat/settings', handle(() => aiChatService.getPublicSettings(), { cache: CACHE }));

router.post('/ai-chat', async (req, res) => {
    try {
        const { messages, sessionId, visitorId, language } = req.body || {};
        if (!Array.isArray(messages) || messages.length === 0) {
            res.status(400).json({ error: 'Messages array is required' });
            return;
        }
        const city = req.headers['x-vercel-ip-city'];
        const country = req.headers['x-vercel-ip-country'];
        const location = [city && decodeURIComponent(String(city)), country].filter(Boolean).join(', ') || 'Unknown';
        await aiChatService.chatCompletion(messages, location, res, typeof sessionId === 'string' ? sessionId.slice(0, 64) : undefined, language === 'id' ? 'id' : 'en', typeof visitorId === 'string' ? visitorId.slice(0, 64) : undefined);
    } catch (error) {
        console.error('Error in AI chat completion:', error);
        if (!res.headersSent) res.status(500).json({ error: 'Internal server error' });
        else res.end();
    }
});

export default router;
