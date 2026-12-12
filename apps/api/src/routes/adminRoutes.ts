import { Router } from 'express';
import { homeService } from '../services/homeService.js';
import { aboutService } from '../services/aboutService.js';
import { contactService } from '../services/contactService.js';
import { projectService } from '../services/projectService.js';
import { aiChatService } from '../services/aiChatService.js';
import { craftService } from '../services/craftService.js';
import { siteService } from '../services/siteService.js';
import { handle } from './handler.js';

const router = Router();
const id = (v: string) => Number(v);

// Never cache admin responses
router.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
});

// ---------- Overview ----------
router.get('/overview', handle(async () => {
    const [projects, craft, categories, logs] = await Promise.all([
        projectService.listProjects(false),
        craftService.listItems(false),
        craftService.listCategories(),
        aiChatService.getLogs(),
    ]);
    return {
        projects: { total: projects.length, public: projects.filter((p) => p.visibility === 'public').length },
        craft: { total: craft.length, categories: categories.length },
        chats: logs.stats,
        recentChats: logs.logs.slice(0, 5),
        deployHookConfigured: Boolean(process.env.VERCEL_DEPLOY_HOOK_URL),
    };
}));

// Trigger a Vercel rebuild so prerendered pages (SEO) pick up new content
router.post('/rebuild', handle(async () => {
    const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
    if (!hook) throw new Error('VERCEL_DEPLOY_HOOK_URL is not set in the Vercel environment variables.');
    const r = await fetch(hook, { method: 'POST' });
    if (!r.ok) throw new Error(`Deploy hook failed (${r.status})`);
    return { ok: true };
}));

// ---------- Settings (SEO, hero stats, banner, contact) ----------
router.get('/settings', handle(async () => {
    const [settings, contact] = await Promise.all([siteService.getSettings(), contactService.getContactPage()]);
    return { settings, contact };
}));
router.put('/settings', handle(async (req) => {
    const { settings, contact } = req.body || {};
    if (settings) await siteService.updateSettings(settings);
    if (contact) await contactService.updateContactPage(contact);
    const [s, c] = await Promise.all([siteService.getSettings(), contactService.getContactPage()]);
    return { settings: s, contact: c };
}));

// ---------- Home ----------
router.get('/home', handle(() => homeService.getHomePage()));
router.put('/home', handle((req) => homeService.updateHomePage(req.body)));

// ---------- About ----------
router.get('/about', handle(() => aboutService.getAboutPage()));
router.put('/about', handle((req) => aboutService.updateAboutPage(req.body)));

// ---------- Contact (kept for compatibility) ----------
router.get('/contact', handle(() => contactService.getContactPage()));
router.put('/contact', handle((req) => contactService.updateContactPage(req.body)));

// ---------- Projects ----------
router.get('/projects', handle(() => projectService.listProjects(false)));
router.post('/projects/reorder', handle(async (req) => {
    const { projectIds } = req.body || {};
    if (!Array.isArray(projectIds)) throw new Error('projectIds must be an array');
    await projectService.reorderProjects(projectIds);
    return { ok: true };
}));
router.get('/projects/:id', handle((req) => projectService.getProjectById(id(String(req.params.id)))));
router.post('/projects', handle(async (req, res) => {
    const p = await projectService.createProject(req.body);
    res.status(201);
    return p;
}));
router.put('/projects/:id', handle((req) => projectService.updateProject(id(String(req.params.id)), req.body)));
router.delete('/projects/:id', handle((req) => projectService.deleteProject(id(String(req.params.id)))));

// ---------- Craft ----------
router.get('/craft', handle(async () => {
    const [categories, items] = await Promise.all([craftService.listCategories(), craftService.listItems(false)]);
    return { categories, items };
}));
router.post('/craft/categories', handle((req) => craftService.createCategory(req.body)));
router.post('/craft/categories/reorder', handle(async (req) => {
    await craftService.reorderCategories(req.body?.ids || []);
    return { ok: true };
}));
router.put('/craft/categories/:id', handle((req) => craftService.updateCategory(id(String(req.params.id)), req.body)));
router.delete('/craft/categories/:id', handle(async (req) => ({ ok: await craftService.deleteCategory(id(String(req.params.id))) })));
router.post('/craft/items', handle((req) => craftService.createItem(req.body)));
router.post('/craft/items/reorder', handle(async (req) => {
    await craftService.reorderItems(req.body?.ids || []);
    return { ok: true };
}));
router.put('/craft/items/:id', handle((req) => craftService.updateItem(id(String(req.params.id)), req.body)));
router.delete('/craft/items/:id', handle(async (req) => ({ ok: await craftService.deleteItem(id(String(req.params.id))) })));

// ---------- AI chat ----------
router.get('/ai-chat', handle(() => aiChatService.getSettings()));
router.put('/ai-chat', handle((req) => aiChatService.updateSettings(req.body)));
router.get('/ai-chat/logs', handle(() => aiChatService.getLogs()));
router.delete('/ai-chat/logs/session/:sessionId', handle(async (req) => ({ ok: await aiChatService.deleteSession(String(req.params.sessionId)) })));
router.post('/ai-chat/logs/visitors/bulk-delete', handle(async (req) => {
    const { ids } = req.body || {};
    if (!Array.isArray(ids)) throw new Error('ids must be an array');
    return { ok: await aiChatService.deleteVisitorsBulk(ids) };
}));
router.post('/ai-chat/logs/sessions/bulk-delete', handle(async (req) => {
    const { sessionIds } = req.body || {};
    if (!Array.isArray(sessionIds)) throw new Error('sessionIds must be an array');
    return { ok: await aiChatService.deleteSessionsBulk(sessionIds) };
}));

export default router;
