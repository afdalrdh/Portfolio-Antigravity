import { Helmet } from 'react-helmet-async';
import { imageUrl } from '../../utils/media';

/**
 * Per-page <head>: title, description, canonical, Open Graph, Twitter and JSON-LD.
 */
export default function Seo({ site, title, description, path = '/', image, type = 'website', jsonLd, noindex = false }) {
    const s = site?.settings || {};
    const base = (s.siteUrl || 'https://afdalrdh.com').replace(/\/$/, '');
    const fullTitle = title ? `${title} — ${s.siteName || 'Afdal Ramdan'}` : s.siteTitle || 'Afdal Ramdan — UI/UX & Product Designer';
    const desc = (description || s.siteDescription || '').replace(/\s+/g, ' ').trim().slice(0, 160);
    const url = base + (path === '/' ? '/' : path);
    const rawImage = image || s.ogImageUrl || site?.profileImageUrl;
    const og = rawImage ? (rawImage.includes('res.cloudinary.com') ? imageUrl(rawImage.replace(/\.gif$/i, '.jpg'), 1200) : rawImage) : undefined;

    return (
        <Helmet>
            <title>{fullTitle}</title>
            <meta name="description" content={desc} />
            <link rel="canonical" href={url} />
            {noindex && <meta name="robots" content="noindex, nofollow" />}
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={s.siteName || 'Afdal Ramdan'} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={desc} />
            <meta property="og:url" content={url} />
            {og && <meta property="og:image" content={og} />}
            <meta name="twitter:card" content={og ? 'summary_large_image' : 'summary'} />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={desc} />
            {og && <meta name="twitter:image" content={og} />}
            {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
        </Helmet>
    );
}
