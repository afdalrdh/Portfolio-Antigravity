import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.jsx';
import { DataProvider } from './lib/data';

/** Build-time render of one public route with its data snapshot. */
export function render(url, initial) {
    const helmetContext = {};
    const html = renderToString(
        <HelmetProvider context={helmetContext}>
            <DataProvider initial={initial}>
                <StaticRouter location={url}>
                    <App />
                </StaticRouter>
            </DataProvider>
        </HelmetProvider>
    );
    const { helmet } = helmetContext;
    const head = helmet
        ? [helmet.title.toString(), helmet.meta.toString(), helmet.link.toString(), helmet.script.toString()].join('\n')
        : '';
    return { html, head };
}
