import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        proxy: {
            '/api': { target: 'http://localhost:3001', changeOrigin: true },
        },
    },
    build: {
        target: 'es2020',
        cssCodeSplit: true,
        modulePreload: { polyfill: false },
        rollupOptions: {
            output: {
                // Keep React in its own long-cached chunk
                manualChunks(id) {
                    if (/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom|@remix-run|react-helmet-async)\//.test(id)) return 'vendor';
                },
            },
        },
    },
    ssr: {
        noExternal: ['react-helmet-async'],
    },
});
