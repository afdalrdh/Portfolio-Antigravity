import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.jsx';
import { DataProvider } from './lib/data';
import './styles/site.css';

const container = document.getElementById('root');
const initial = window.__INITIAL_DATA__ || {};

const app = (
    <StrictMode>
        <HelmetProvider>
            <DataProvider initial={initial}>
                <BrowserRouter>
                    <App />
                </BrowserRouter>
            </DataProvider>
        </HelmetProvider>
    </StrictMode>
);

// Prerendered pages already contain the markup → hydrate; the app shell (/admin, new pages) renders fresh.
if (container.firstElementChild) hydrateRoot(container, app);
else createRoot(container).render(app);

// Analytics after the page is interactive, off the critical path
const loadAnalytics = () => import('@vercel/analytics').then(({ inject }) => inject()).catch(() => {});
if ('requestIdleCallback' in window) requestIdleCallback(loadAnalytics, { timeout: 4000 });
else setTimeout(loadAnalytics, 2500);
