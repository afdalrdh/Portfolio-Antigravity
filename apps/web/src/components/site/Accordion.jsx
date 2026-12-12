import { createContext, useContext, useId, useState } from 'react';
import { ChevronDown } from './Icons';

/** Inside an <Accordion>, only one item is open at a time. */
const Ctx = createContext(null);

/** One expandable row: title + subtitle + meta, details revealed on click. */
export function AccordionItem({ title, subtitle, meta, children, defaultOpen = false }) {
    const group = useContext(Ctx);
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const id = useId();
    const open = group ? group.openId === id : ownOpen;
    const toggle = () => (group ? group.setOpenId(open ? null : id) : setOwnOpen((o) => !o));
    const hasBody = Boolean(children);
    return (
        <div className={`acc-item${open ? ' is-open' : ''}`}>
            <button
                type="button"
                className="acc-trigger"
                aria-expanded={hasBody ? open : undefined}
                aria-controls={hasBody ? id : undefined}
                onClick={() => hasBody && toggle()}
                disabled={!hasBody}
            >
                <span className="acc-main">
                    <span className="acc-title">{title}</span>
                    {subtitle && <span className="acc-subtitle">{subtitle}</span>}
                </span>
                {meta && <span className="acc-meta">{meta}</span>}
                {hasBody ? <ChevronDown className="acc-chevron" width={16} height={16} /> : <span className="acc-chevron" aria-hidden="true" />}
            </button>
            {hasBody && (
                <div id={id} className="acc-panel" role="region" aria-hidden={!open} inert={open ? undefined : ''}>
                    <div className="acc-body"><div className="acc-inner">{children}</div></div>
                </div>
            )}
        </div>
    );
}

export default function Accordion({ children }) {
    const [openId, setOpenId] = useState(null);
    return <Ctx.Provider value={{ openId, setOpenId }}><div className="acc">{children}</div></Ctx.Provider>;
}
