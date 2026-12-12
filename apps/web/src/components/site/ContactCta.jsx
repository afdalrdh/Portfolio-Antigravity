import { imageUrl } from '../../utils/media';
import { Mail, WhatsApp } from './Icons';

/**
 * "Let's work together" call to action with a small animated chat illustration
 * (bubbles pop in one by one when the card scrolls into view).
 */
export default function ContactCta({ site, title, text }) {
    const c = site?.contact || {};
    const s = site?.settings || {};
    const name = (s.siteName || 'Afdal Ramdan').split(' ')[0];
    return (
        <section className="cta" aria-labelledby="cta-title" data-reveal>
            <div className="cta-copy">
                <span className="cta-eyebrow">{s.ctaBadge || 'Available for new projects'}</span>
                <h2 id="cta-title">{title || "Let's work together"}</h2>
                {text && <p>{text}</p>}
                <div className="cta-actions">
                    {c.whatsappUrl && (
                        <a href={c.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn cta-btn-primary">
                            <WhatsApp width={16} height={16} /> Chat on WhatsApp
                        </a>
                    )}
                    {c.email && (
                        <a href={`mailto:${c.email}`} className="btn cta-btn-secondary">
                            <Mail width={16} height={16} /> Send an email
                        </a>
                    )}
                </div>
            </div>

            <div className="cta-visual" aria-hidden="true">
                <div className="cta-phone">
                    <div className="cta-phone-head">
                        {site?.profileImageUrl ? <img src={imageUrl(site.profileImageUrl, 96)} alt="" /> : <span className="cta-phone-avatar" />}
                        <div>
                            <strong>{name}</strong>
                            <span>{s.jobTitle || 'Product Designer'}</span>
                        </div>
                    </div>
                    <div className="cta-chat">
                        <p className="bubble bubble--in" style={{ '--b': 0 }}>Hi {name}! I saw your portfolio 👋</p>
                        <p className="bubble bubble--in" style={{ '--b': 1 }}>Can we talk about a project?</p>
                        <p className="bubble bubble--out" style={{ '--b': 2 }}>Hi! Thanks for reaching out. Let's talk 🙌</p>
                        <p className="bubble bubble--in bubble--typing" style={{ '--b': 3 }}><i /><i /><i /></p>
                    </div>
                </div>
                <span className="cta-glow" />
            </div>
        </section>
    );
}
