import { Link, useOutletContext } from 'react-router-dom';
import { publicApi } from '../lib/api';
import { useData } from '../lib/data';
import Seo from '../components/site/Seo';
import Media from '../components/site/Media';
import CraftBento from '../components/site/CraftBento';
import Process from '../components/site/Process';
import ContactCta from '../components/site/ContactCta';
import { prefetchRoute } from '../lib/prefetch';
import { resumeUrl, SocialRow } from '../components/site/Layout';
import { ArrowUpRight, WhatsApp, FileText } from '../components/site/Icons';
import { imageUrl } from '../utils/media';
import { safeHeadline } from '../utils/text';

function ProjectCard({ project, priority, index }) {
    return (
        <Link to={`/project/${project.slug}`} onMouseEnter={() => prefetchRoute(`/project/${project.slug}`)} onTouchStart={() => prefetchRoute(`/project/${project.slug}`)} className="work-card" data-reveal style={{ '--delay': `${(index % 2) * 80}ms` }}>
            <div className="work-card-media">
                <Media src={project.coverImageUrl} alt={`${project.title} — ${project.category || 'case study'}`} width={1000} sizes="(max-width: 760px) 100vw, 470px" priority={priority} aspect="16 / 10" />
            </div>
            <div className="work-card-body">
                <div>
                    <h3 className="work-card-title">
                        {project.title} <span>{project.category}</span>
                    </h3>
                </div>
            </div>
        </Link>
    );
}

function SectionHead({ id, title, subtitle, aside }) {
    return (
        <div className="section-head" data-reveal>
            <div>
                <h2 id={id} className="section-title">{title}</h2>
                {subtitle && <p className="section-sub">{subtitle}</p>}
            </div>
            {aside}
        </div>
    );
}

export default function Home() {
    const { site } = useOutletContext();
    const { data, error } = useData('home', publicApi.getHome);
    const s = site?.settings || {};
    const page = data?.page || {};
    const projects = data?.projects || [];
    const c = site?.contact || {};
    const resume = resumeUrl(site);
    const base = (s.siteUrl || 'https://afdalrdh.com').replace(/\/$/, '');
    const craftCategories = data?.craftCategories || [];
    const steps = s.process?.steps || [];

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            { '@type': 'WebSite', '@id': `${base}/#website`, url: `${base}/`, name: s.siteName || 'Afdal Ramdan', inLanguage: 'en' },
            {
                '@type': 'Person', '@id': `${base}/#person`, name: s.siteName || 'Afdal Ramdan', url: `${base}/`, jobTitle: s.jobTitle,
                image: site?.profileImageUrl || undefined, email: c.email ? `mailto:${c.email}` : undefined,
                address: { '@type': 'PostalAddress', addressLocality: 'Bandung', addressCountry: 'ID' },
                sameAs: (site?.socialLinks || []).map((l) => l.url).filter((u) => /^https?:/.test(u) && !u.includes('drive.google')),
            },
        ],
    };

    return (
        <>
            <Seo site={site} path="/" jsonLd={jsonLd} />
            <div className={data && site ? 'page-ready page-ready--home' : 'page-pending'}>
            <section className="container hero">
                {site?.profileImageUrl && (
                    <img className="hero-avatar" src={imageUrl(site.profileImageUrl, 280)} alt={s.siteName || 'Afdal Ramdan'} width="132" height="132" fetchpriority="high" />
                )}
                <div className="hero-text">
                    {page.heroHeadline ? (
                        <h1 className="hero-title" dangerouslySetInnerHTML={{ __html: safeHeadline(page.heroHeadline) }} />
                    ) : (
                        <h1 className="hero-title">{s.siteName || 'Afdal Ramdan'} — {s.jobTitle}</h1>
                    )}
                    <div className="hero-actions">
                        {c.whatsappUrl && (
                            <a href={c.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                                <WhatsApp width={16} height={16} /> {page.ctaText && page.ctaText.length < 28 ? page.ctaText : 'Contact me'}
                            </a>
                        )}
                        <SocialRow
                            tips
                            site={{ socialLinks: (site?.socialLinks || []).filter((l) => l.url !== resume) }}
                            before={resume && (
                                <a href={resume} target="_blank" rel="noopener noreferrer" aria-label="Resume" data-tip="Resume (PDF)" className="social-link">
                                    <FileText width={18} height={18} />
                                </a>
                            )}
                        />
                    </div>
                </div>
            </section>

            <section className="container section section--rule section--first" id="work" aria-labelledby="work-title">
                <SectionHead id="work-title" title={s.workSectionTitle || 'Selected work'} subtitle={s.workSectionSubtitle} aside={projects.length > 0 && <span className="section-count">{projects.length} case studies</span>} />
                {error && !data && <p className="muted">Couldn't load projects. Please refresh the page.</p>}
                <div className="work-grid">
                    {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} priority={i < 2} />)}
                </div>
            </section>

            {craftCategories.length > 0 && (
                <section className="container section section--rule" aria-labelledby="craft-title">
                    <SectionHead
                        id="craft-title"
                        title={s.craftSection?.title || 'Explore my craft'}
                        subtitle={s.craftSection?.subtitle}
                        aside={<Link to="/craft" className="text-link section-link">View all <ArrowUpRight width={14} height={14} /></Link>}
                    />
                    <CraftBento categories={craftCategories} />
                </section>
            )}

            {steps.length > 0 && (
                <section className="container section section--rule" aria-labelledby="process-title">
                    <SectionHead id="process-title" title={s.process?.title || 'How I work'} subtitle={s.process?.subtitle} />
                    <Process steps={steps} />
                </section>
            )}

            <div className="container section">
                <ContactCta site={site} title={s.aboutCtaTitle || "Let's work together"} text={s.aboutCtaText} />
            </div>
            </div>
        </>
    );
}
