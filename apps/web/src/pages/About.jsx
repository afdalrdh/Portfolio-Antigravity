import { useOutletContext } from 'react-router-dom';
import { publicApi } from '../lib/api';
import { useData } from '../lib/data';
import Seo from '../components/site/Seo';
import Accordion, { AccordionItem } from '../components/site/Accordion';
import { ArrowUpRight } from '../components/site/Icons';
import ContactCta from '../components/site/ContactCta';
import { linkify, paragraphs, yearRange } from '../utils/text';

const fullRange = (a, b) => [a, b].filter(Boolean).join(' — ');

export default function About() {
    const { site } = useOutletContext();
    const { data, error } = useData('about', publicApi.getAbout);
    const s = site?.settings || {};
    const bio = paragraphs(data?.page?.bio);
    const [lead, ...rest] = bio;
    const tools = data?.tools || [];
    const exps = data?.experiences || [];
    const edu = (data?.education || []).filter((e) => e.school);
    const certs = data?.certifications || [];

    return (
        <>
            <Seo
                site={site}
                title="About"
                path="/about"
                description={lead || s.siteDescription}
                type="profile"
            />
            <div className={`container page ${data || error ? 'page-ready' : 'page-pending'}`}>
                <header className="page-head">
                    <h1 className="page-title">Hey, I'm {(s.siteName || 'Afdal Ramdan').split(' ')[0]}.</h1>
                </header>

                {error && !data && <p className="muted">Couldn't load this page. Please refresh.</p>}

                {bio.length > 0 && (
                    <div className="prose about-bio">
                        <p className="lead">{linkify(lead)}</p>
                        {rest.map((p, i) => <p key={i}>{linkify(p)}</p>)}
                    </div>
                )}

                {tools.length > 0 && (
                    <ul className="chips" aria-label="Skills and tools">
                        {tools.map((t) => <li key={t.id || t.name} className="chip">{t.name}</li>)}
                    </ul>
                )}

                {exps.length > 0 && (
                    <section className="section" aria-labelledby="exp-title">
                        <div className="section-head section-head--stack">
                            <h2 id="exp-title" className="section-title">My work</h2>
                            <p className="section-sub">Roles and teams I've worked with.</p>
                        </div>
                        <Accordion>
                            {exps.map((e) => (
                                <AccordionItem key={e.id || e.company + e.title} title={e.company} subtitle={e.title} meta={yearRange(e.dateStart, e.dateEnd)}>
                                    <p className="acc-detail">{[e.contractType, fullRange(e.dateStart, e.dateEnd)].filter(Boolean).join(' · ')}</p>
                                    {e.description && paragraphs(e.description).map((p, i) => <p key={i}>{linkify(p)}</p>)}
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </section>
                )}

                {edu.length > 0 && (
                    <section className="section" aria-labelledby="edu-title">
                        <div className="section-head section-head--stack">
                            <h2 id="edu-title" className="section-title">Education</h2>
                        </div>
                        <Accordion>
                            {edu.map((e) => (
                                <AccordionItem key={e.id || e.school} title={e.school} subtitle={e.degree} meta={yearRange(e.dateStart, e.dateEnd)}>
                                    {(e.description || e.dateStart) ? (
                                        <>
                                            {e.dateStart && <p className="acc-detail">{fullRange(e.dateStart, e.dateEnd)}</p>}
                                            {e.description && paragraphs(e.description).map((p, i) => <p key={i}>{linkify(p)}</p>)}
                                        </>
                                    ) : null}
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </section>
                )}

                {certs.length > 0 && (
                    <section className="section" aria-labelledby="cert-title">
                        <div className="section-head section-head--stack">
                            <h2 id="cert-title" className="section-title">Licenses & certifications</h2>
                        </div>
                        <Accordion>
                            {certs.map((c) => (
                                <AccordionItem key={c.id || c.title} title={c.title} subtitle={c.issuer}>
                                    {c.credentialUrl ? (
                                        <a className="text-link" href={c.credentialUrl} target="_blank" rel="noopener noreferrer">
                                            View credential <ArrowUpRight width={14} height={14} />
                                        </a>
                                    ) : null}
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </section>
                )}

                <div className="section page-cta">
                    <ContactCta site={site} title={s.aboutCtaTitle || "Let's work together"} text={s.aboutCtaText} />
                </div>
            </div>
        </>
    );
}
