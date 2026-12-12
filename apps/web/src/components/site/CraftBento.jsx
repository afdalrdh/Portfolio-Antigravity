import { Link } from 'react-router-dom';
import { imageUrl } from '../../utils/media';
import { ArrowUpRight } from './Icons';

const thumb = (url, w = 520) => imageUrl(String(url).replace(/\.gif$/i, '.jpg'), w);

/** Bento grid on the home page: one card per Craft category. */
export default function CraftBento({ categories = [] }) {
    const cards = categories.slice(0, 3);
    if (!cards.length) return null;
    return (
        <div className={`bento bento--${cards.length}`}>
            {cards.map((c, i) => {
                const empty = c.count === 0;
                const Tag = empty ? 'div' : Link;
                return (
                    <Tag
                        key={c.slug}
                        {...(empty ? {} : { to: `/craft?c=${c.slug}` })}
                        className={`bento-card bento-card--${i + 1}${empty ? ' is-empty' : ''}`}
                        data-reveal
                        style={{ '--delay': `${i * 90}ms` }}
                    >
                        <div className="bento-text">
                            <span className="bento-count">{empty ? 'Coming soon' : `${c.count} ${c.count === 1 ? 'piece' : 'pieces'}`}</span>
                            <h3>{c.name}</h3>
                            {c.description && <p>{c.description}</p>}
                        </div>
                        {!empty && (
                            <span className="bento-arrow" aria-hidden="true"><ArrowUpRight width={16} height={16} /></span>
                        )}
                        <div className={`bento-visual bento-visual--${c.layout === 'website' ? 'web' : 'stack'}`} aria-hidden="true">
                            {(c.images.length ? c.images : [null, null, null]).slice(0, 3).map((src, j) => (
                                <span key={j} className={`bento-shot bento-shot--${j + 1}`}>
                                    {src ? <img src={thumb(src)} alt="" loading="lazy" decoding="async" /> : <i />}
                                </span>
                            ))}
                        </div>
                    </Tag>
                );
            })}
        </div>
    );
}
