import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import CloudinaryUploadWidget from './CloudinaryUploadWidget';
import { imageUrl, isGif } from '../utils/media';

/* ---------------- Toasts ---------------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const push = useCallback((message, type = 'success') => {
        const id = Math.random();
        setToasts((t) => [...t, { id, message, type }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), type === 'error' ? 6000 : 3000);
    }, []);
    return (
        <ToastCtx.Provider value={push}>
            {children}
            <div className="toasts" aria-live="polite">
                {toasts.map((t) => <div key={t.id} className={`toast toast--${t.type}`}>{t.message}</div>)}
            </div>
        </ToastCtx.Provider>
    );
}

/* ---------------- Data loading with dirty tracking ---------------- */
export function useEditable(load) {
    const [data, setData] = useState(null);
    const [saved, setSaved] = useState(null);
    const [error, setError] = useState(null);
    const reload = useCallback(() => {
        setError(null);
        return load().then((d) => { setData(d); setSaved(JSON.stringify(d)); return d; }).catch(setError);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps
    useEffect(() => { reload(); }, [reload]);
    const dirty = data !== null && saved !== null && JSON.stringify(data) !== saved;
    const markSaved = (d) => { setData(d); setSaved(JSON.stringify(d)); };
    useEffect(() => {
        if (!dirty) return;
        const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);
    return { data, setData, dirty, error, reload, markSaved };
}

/** Immutable nested update: update(obj, 'a.b', v) */
export function setIn(obj, path, value) {
    const keys = path.split('.');
    const clone = Array.isArray(obj) ? [...obj] : { ...obj };
    let cur = clone;
    for (let i = 0; i < keys.length - 1; i++) {
        const k = keys[i];
        cur[k] = Array.isArray(cur[k]) ? [...cur[k]] : { ...(cur[k] || {}) };
        cur = cur[k];
    }
    cur[keys[keys.length - 1]] = value;
    return clone;
}

/* ---------------- Layout pieces ---------------- */
export function PageHeader({ title, description, actions, back }) {
    return (
        <div className="page-header">
            <div>
                {back}
                <h1>{title}</h1>
                {description && <p>{description}</p>}
            </div>
            {actions && <div className="page-header-actions">{actions}</div>}
        </div>
    );
}

export function Card({ title, description, actions, children, className = '' }) {
    return (
        <section className={`card ${className}`}>
            {(title || actions) && (
                <header className="card-head">
                    <div>
                        {title && <h2>{title}</h2>}
                        {description && <p>{description}</p>}
                    </div>
                    {actions && <div className="card-actions">{actions}</div>}
                </header>
            )}
            <div className="card-body">{children}</div>
        </section>
    );
}

export function Grid({ cols = 2, children }) {
    return <div className={`form-grid form-grid--${cols}`}>{children}</div>;
}

export function Field({ label, hint, children, full, required }) {
    return (
        <label className={`field${full ? ' field--full' : ''}`}>
            {label && <span className="field-label">{label}{required && <i aria-hidden="true"> *</i>}</span>}
            {children}
            {hint && <span className="field-hint">{hint}</span>}
        </label>
    );
}

export function Input({ value, onChange, ...rest }) {
    return <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function Textarea({ value, onChange, rows = 4, ...rest }) {
    return <textarea className="input textarea" rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />;
}

export function Select({ value, onChange, options, ...rest }) {
    return (
        <select className="input select" value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest}>
            {options.map((o) => {
                const opt = typeof o === 'string' ? { value: o, label: o } : o;
                return <option key={opt.value} value={opt.value}>{opt.label}</option>;
            })}
        </select>
    );
}

export function Toggle({ checked, onChange, label, description }) {
    return (
        <label className="toggle-row">
            <span className="toggle">
                <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
                <span className="toggle-track"><span className="toggle-thumb" /></span>
            </span>
            {(label || description) && (
                <span className="toggle-text">
                    {label && <strong>{label}</strong>}
                    {description && <span>{description}</span>}
                </span>
            )}
        </label>
    );
}

export function Button({ variant = 'secondary', size, children, loading, ...rest }) {
    return (
        <button type="button" className={`abtn abtn--${variant}${size ? ` abtn--${size}` : ''}`} disabled={loading || rest.disabled} {...rest}>
            {loading ? <span className="spinner" aria-hidden="true" /> : null}
            {children}
        </button>
    );
}

export function Badge({ tone = 'neutral', children }) {
    return <span className={`badge badge--${tone}`}>{children}</span>;
}

export function Empty({ title, text, action }) {
    return (
        <div className="empty">
            <strong>{title}</strong>
            {text && <p>{text}</p>}
            {action}
        </div>
    );
}

export function Loading({ label = 'Loading…' }) {
    return <div className="loading"><span className="spinner" /> {label}</div>;
}

export function ErrorBox({ error, onRetry }) {
    if (!error) return null;
    return (
        <div className="error-box">
            <span>{error.message || String(error)}</span>
            {onRetry && <Button size="sm" onClick={onRetry}>Retry</Button>}
        </div>
    );
}

/* Sticky save bar shown while there are unsaved changes */
export function SaveBar({ dirty, saving, onSave, onDiscard, label = 'You have unsaved changes' }) {
    return (
        <div className={`savebar${dirty ? ' is-visible' : ''}`} aria-hidden={!dirty}>
            <span>{label}</span>
            <div>
                {onDiscard && <Button variant="ghost" onClick={onDiscard} disabled={saving}>Discard</Button>}
                <Button variant="primary" onClick={onSave} loading={saving}>Save changes</Button>
            </div>
        </div>
    );
}

/* Ctrl/Cmd+S to save */
export function useSaveShortcut(onSave, enabled) {
    const ref = useRef(onSave);
    ref.current = onSave;
    useEffect(() => {
        if (!enabled) return;
        const h = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); ref.current(); }
        };
        window.addEventListener('keydown', h);
        return () => window.removeEventListener('keydown', h);
    }, [enabled]);
}

/* ---------------- Image field: preview + URL + upload ---------------- */
export function ImageField({ value, onChange, aspect = '16 / 10', compact = false }) {
    const preview = value ? (isGif(value) ? value.replace(/\.gif$/i, '.jpg') : value) : '';
    return (
        <div className={`image-field${compact ? ' image-field--compact' : ''}`}>
            <div className="image-preview" style={{ aspectRatio: aspect }}>
                {value ? <img src={imageUrl(preview, 600)} alt="" onError={(e) => { e.currentTarget.style.opacity = 0.2; }} /> : <span>No image</span>}
            </div>
            <div className="image-controls">
                <input className="input" placeholder="https://res.cloudinary.com/…" value={value || ''} onChange={(e) => onChange(e.target.value)} />
                <div className="image-buttons">
                    <CloudinaryUploadWidget onUploadSuccess={onChange} buttonText="Upload" className="abtn abtn--secondary abtn--sm" />
                    {value && <Button size="sm" variant="ghost" onClick={() => onChange('')}>Remove</Button>}
                </div>
            </div>
        </div>
    );
}

/* ---------------- Repeatable list editor ---------------- */
export function ListEditor({ items = [], onChange, renderItem, newItem, addLabel = 'Add item', itemTitle, emptyText = 'Nothing here yet.', collapsible = true }) {
    const [openIndex, setOpenIndex] = useState(null);
    const update = (i, value) => onChange(items.map((it, idx) => (idx === i ? value : it)));
    const remove = (i) => {
        if (!window.confirm('Remove this item?')) return;
        onChange(items.filter((_, idx) => idx !== i));
        setOpenIndex(null);
    };
    const move = (i, dir) => {
        const j = i + dir;
        if (j < 0 || j >= items.length) return;
        const next = [...items];
        [next[i], next[j]] = [next[j], next[i]];
        onChange(next);
        if (openIndex === i) setOpenIndex(j);
    };
    const add = () => {
        onChange([...items, typeof newItem === 'function' ? newItem() : { ...newItem }]);
        setOpenIndex(items.length);
    };

    return (
        <div className="list-editor">
            {items.length === 0 && <p className="list-empty">{emptyText}</p>}
            {items.map((item, i) => {
                const open = !collapsible || openIndex === i;
                return (
                    <div key={i} className={`list-item${open ? ' is-open' : ''}`}>
                        <div className="list-item-head">
                            <button type="button" className="list-item-title" onClick={() => collapsible && setOpenIndex(open ? null : i)}>
                                <span className="list-index">{i + 1}</span>
                                <span className="list-label">{(itemTitle && itemTitle(item)) || <em>Untitled</em>}</span>
                            </button>
                            <div className="list-item-actions">
                                <button type="button" className="iconbtn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                                <button type="button" className="iconbtn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down">↓</button>
                                {collapsible && <button type="button" className="iconbtn" onClick={() => setOpenIndex(open ? null : i)} aria-label={open ? 'Collapse' : 'Edit'}>{open ? '−' : '✎'}</button>}
                                <button type="button" className="iconbtn iconbtn--danger" onClick={() => remove(i)} aria-label="Remove">×</button>
                            </div>
                        </div>
                        {open && <div className="list-item-body">{renderItem(item, (v) => update(i, v), i)}</div>}
                    </div>
                );
            })}
            <Button size="sm" onClick={add}>+ {addLabel}</Button>
        </div>
    );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, title, onClose, children, footer, wide }) {
    useEffect(() => {
        if (!open) return;
        const h = (e) => e.key === 'Escape' && onClose();
        document.addEventListener('keydown', h);
        document.body.style.overflow = 'hidden';
        return () => { document.removeEventListener('keydown', h); document.body.style.overflow = ''; };
    }, [open, onClose]);
    if (!open) return null;
    return (
        <div className="modal-backdrop" onMouseDown={onClose}>
            <div className={`modal${wide ? ' modal--wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
                <header className="modal-head">
                    <h2>{title}</h2>
                    <button type="button" className="iconbtn" onClick={onClose} aria-label="Close">×</button>
                </header>
                <div className="modal-body">{children}</div>
                {footer && <footer className="modal-foot">{footer}</footer>}
            </div>
        </div>
    );
}
