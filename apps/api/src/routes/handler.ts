import type { Request, Response, NextFunction } from 'express';

/** Wrap an async route: JSON errors, no stack traces leaked to visitors. */
export const handle =
    (fn: (req: Request, res: Response) => Promise<any>, opts: { cache?: number } = {}) =>
    async (req: Request, res: Response, _next: NextFunction) => {
        try {
            const data = await fn(req, res);
            if (res.headersSent) return;
            if (data === null || data === undefined) {
                res.status(404).json({ error: 'Not found' });
                return;
            }
            if (opts.cache) {
                // Cached at Vercel's edge; stale content is served instantly while it refreshes.
                res.setHeader('Cache-Control', `public, max-age=0, s-maxage=${opts.cache}, stale-while-revalidate=86400`);
            }
            res.json(data);
        } catch (error: any) {
            console.error(`[${req.method} ${req.originalUrl}]`, error);
            if (!res.headersSent) {
                const raw = String(error?.message || '');
                // Friendly validation messages are passed through; database internals are not.
                const message = raw && raw.length < 300 && !/failed query|select |insert |update |delete /i.test(raw) ? raw : 'Internal server error';
                res.status(500).json({ error: message });
            }
        }
    };
