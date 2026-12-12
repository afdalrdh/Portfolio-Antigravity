import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './lib/auth.js';
import { requireAuth } from './middleware/requireAuth.js';
import { ensureSchema } from './db/ensureSchema.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
app.disable('x-powered-by');

// CORS — only needed when the frontend runs on another origin (local dev)
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({
    origin: corsOrigin,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Better-Auth-Token'],
    exposedHeaders: ['set-auth-token'],
}));

// Basic security headers
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
});

// Health check (before the schema step so it always answers)
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Additive schema upgrades run once per instance, before any data route
app.use('/api', async (_req, _res, next) => {
    await ensureSchema();
    next();
});

// Better Auth handler — must be before express.json() as it handles its own body parsing
app.all('/api/auth/*', toNodeHandler(auth));

app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.use('/api/admin', requireAuth, adminRoutes);
app.use('/api', publicRoutes);

app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
});

export default app;
