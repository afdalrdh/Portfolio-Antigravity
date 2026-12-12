import { Link, useOutletContext, useParams } from 'react-router-dom';
import { publicApi } from '../lib/api';
import { useData } from '../lib/data';
import Seo from '../components/site/Seo';
import Media from '../components/site/Media';
import { isGif, isVideo } from '../utils/media';
import { prefetchRoute } from '../lib/prefetch';
import NotFound from './NotFound';
import { ArrowLeft, ArrowRight, ArrowUpRight } from '../components/site/Icons';
import { linkify, paragraphs } from '../utils/text';

const hostname = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

function Block({ block }) {
    switch (block.type) {
        case 'narrative':
            return (
                <section className="cs-text">
                    {block.title && <h2>{block.title}</h2>}
                    {paragraphs(block.text).map((p, i) => <p key={i}>{linkify(p)}</p>)}
                </section>
            );
        case 'image_main':
            return block.imageUrl ? (
                <figure className="cs-figure"><Media src={block.imageUrl} alt={block.title || ''} width={1600} sizes="(max-width: 760px) 100vw, 720px" /></figure>
            ) : null;
        case 'image_grid':
            return (
                <div className="cs-grid">
                    {[block.imageUrl, block.imageUrl2].filter(Boolean).map((src) => (
                        <figure key={src} className="cs-figure"><Media src={src} alt="" width={900} sizes="(max-width: 640px) 100vw, 360px" /></figure>
                    ))}
                </div>
            );
        case 'design_system': {
            const colors = (block.colors || []).filter(Boolean);
            return (
                <section className="cs-ds">
                    {colors.length > 0 && (
                        <div>
                            <h2 className="cs-ds-title">Colors</h2>
                            <div className="cs-swatches">
                                {colors.map((c, i) => (
                                    <div key={i} className="cs-swatch">
                                        <span style={{ background: c }} />
                                        <code>{c}</code>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                    {block.fontFamily && (
                        <div className="cs-type">
                            <h2 className="cs-ds-title">Typography</h2>
                            <div className="cs-type-row">
                                <span className="cs-type-aa" style={{ fontFamily: block.fontFamily }}>Aa</span>
                                <div>
                                    <strong>{block.fontFamily}</strong>
                                    <p className="muted">Regular · Medium · Semibold · Bold</p>
                                </div>
                            </div>
                        </div>
                    )}
                </section>
            );
        }
        default:
            return null;
    }
}

export default function ProjectDetail() {
    const { slug } = useParams();
    const { site } = useOutletContext();
    const { data: project, error, loading } = useData(`project:${slug}`, () => publicApi.getProject(slug));

    if (error?.status === 404 || (!project && !loading && error)) {
        return <NotFound title="Project not found" text="This case study doesn't exist or isn't published yet." />;
    }

    const p = project || {};
    const firstText = (p.blocks || []).find((b) => b.type === 'narrative' && b.text)?.text || '';
    const description = p.summary || p.tagline || firstText.split('\n')[0];
    const base = (site?.settings?.siteUrl || 'https://afdalrdh.com').replace(/\/$/, '');
    const meta = [
        p.role && ['Role', p.role],
        p.company && ['Client', p.company],
        p.year && ['Year', p.year],
        p.category && ['Type', p.category],
    ].filter(Boolean);

    return (
        <>
            {project && (
                <Seo
                    site={site}
                    title={`${p.title}${p.category ? ` — ${p.category}` : ''}`}
                    description={description}
                    path={`/project/${p.slug}`}
                    image={p.coverImageUrl}
                    type="article"
                    jsonLd={{
                        '@context': 'https://schema.org',
                        '@graph': [
                            {
                                '@type': 'CreativeWork', name: p.title, headline: p.tagline || p.title, description,
                                url: `${base}/project/${p.slug}`, dateCreated: p.year, genre: p.category,
                                creator: { '@type': 'Person', name: site?.settings?.siteName || 'Afdal Ramdan', url: `${base}/` },
                                sourceOrganization: p.company ? { '@type': 'Organization', name: p.company } : undefined,
                            },
                            {
                                '@type': 'BreadcrumbList',
                                itemListElement: [
                                    { '@type': 'ListItem', position: 1, name: 'Work', item: `${base}/` },
                                    { '@type': 'ListItem', position: 2, name: p.title, item: `${base}/project/${p.slug}` },
                                ],
                            },
                        ],
                    }}
                />
            )}
            <article className={`container page case-study ${project ? 'page-ready' : 'page-pending'}`}>
                <Link to="/" className="back-link"><ArrowLeft width={16} height={16} /> All work</Link>

                {!project ? (
                    <div className="page-placeholder" aria-hidden="true" />
                ) : (
                    <>
                        <header className="cs-head">
                            <h1 className="page-title">{p.title}</h1>
                            {(p.tagline || p.summary) && <p className="cs-lead">{p.summary || p.tagline}</p>}
                            {meta.length > 0 && (
                                <dl className="cs-meta">
                                    {meta.map(([k, v]) => (
                                        <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                                    ))}
                                    {p.liveLink && (
                                        <div>
                                            <dt>Live</dt>
                                            <dd><a href={p.liveLink} target="_blank" rel="noopener noreferrer" className="text-link">{hostname(p.liveLink)} <ArrowUpRight width={13} height={13} /></a></dd>
                                        </div>
                                    )}
                                </dl>
                            )}
                        </header>

                        {p.coverImageUrl && !isGif(p.coverImageUrl) && !isVideo(p.coverImageUrl) && (
                            <figure className="cs-figure cs-cover">
                                <Media src={p.coverImageUrl} alt={`${p.title} cover`} width={1600} sizes="(max-width: 760px) 100vw, 720px" priority />
                            </figure>
                        )}

                        <div className="cs-body">
                            {(p.blocks || []).map((b, i) => <Block key={b.id || i} block={b} />)}
                        </div>

                        {(p.prev || p.next) && (
                            <nav className="cs-pager" aria-label="More projects">
                                {p.prev ? (
                                    <Link to={`/project/${p.prev.slug}`} onMouseEnter={() => prefetchRoute(`/project/${p.prev.slug}`)} className="cs-pager-link cs-pager-link--prev">
                                        <span className="cs-pager-label"><ArrowLeft width={14} height={14} /> Previous project</span>
                                        <span className="cs-pager-title">{p.prev.title}</span>
                                        {p.prev.category && <span className="cs-pager-sub">{p.prev.category}</span>}
                                    </Link>
                                ) : <span />}
                                {p.next && p.next.slug !== p.slug && (
                                    <Link to={`/project/${p.next.slug}`} onMouseEnter={() => prefetchRoute(`/project/${p.next.slug}`)} className="cs-pager-link cs-pager-link--next">
                                        <span className="cs-pager-label">Next project <ArrowRight width={14} height={14} /></span>
                                        <span className="cs-pager-title">{p.next.title}</span>
                                        {p.next.category && <span className="cs-pager-sub">{p.next.category}</span>}
                                    </Link>
                                )}
                            </nav>
                        )}
                    </>
                )}
            </article>
        </>
    );
}
