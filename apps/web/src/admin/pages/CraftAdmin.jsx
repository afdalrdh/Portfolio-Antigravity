import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../lib/api';
import { imageUrl } from '../../utils/media';
import CloudinaryUploadWidget from '../CloudinaryUploadWidget';
import { Badge, Button, Empty, ErrorBox, Field, Grid, ImageField, Input, Loading, Modal, PageHeader, Select, Textarea, Toggle, useToast } from '../ui';

const thumb = (url) => (url ? imageUrl(url.replace(/\.gif$/i, '.jpg'), 400) : '');
const EMPTY_ITEM = { title: '', imageUrl: '', categoryId: '', category: '', description: '', workedAt: '', publishedOn: '', url: '', images: [], isVisible: true };

function ItemForm({ item, setItem, categories }) {
    const set = (k, v) => setItem({ ...item, [k]: v });
    const cat = categories.find((c) => String(c.id) === String(item.categoryId));
    const isWeb = cat?.layout === 'website';
    return (
        <div className="stack stack--sm">
            <Grid>
                <Field label="Category" required>
                    <Select value={item.categoryId || ''} onChange={(v) => set('categoryId', v)} options={[{ value: '', label: '— Choose —' }, ...categories.map((c) => ({ value: String(c.id), label: c.name }))]} />
                </Field>
                <Field label="Title" required><Input value={item.title} onChange={(v) => set('title', v)} placeholder={isWeb ? 'Rayakan — wedding website builder' : 'DevFest Bandung banner'} /></Field>
            </Grid>
            <Field label={isWeb ? 'Screenshot' : 'Image'} required hint={isWeb ? '16:10 screenshot of the site.' : 'Any ratio. GIF and PNG supported.'}>
                <ImageField value={item.imageUrl} onChange={(v) => set('imageUrl', v)} aspect={isWeb ? '16 / 10' : '4 / 3'} />
            </Field>
            <Grid>
                <Field label="Date worked on" hint="e.g. Mar 2025"><Input value={item.workedAt} onChange={(v) => set('workedAt', v)} /></Field>
                <Field label="Published on" hint={isWeb ? 'e.g. Vercel, Hostinger' : 'e.g. Instagram, Behance'}><Input value={item.publishedOn} onChange={(v) => set('publishedOn', v)} /></Field>
                <Field label="Link" full hint="Live site or post URL (optional)."><Input value={item.url} onChange={(v) => set('url', v)} placeholder="https://" /></Field>
                <Field label="Short description" full hint="Optional, shown in the popup."><Textarea rows={2} value={item.description} onChange={(v) => set('description', v)} /></Field>
                <Field label="Tags" full hint="Comma separated, e.g. React, Tailwind"><Input value={item.category} onChange={(v) => set('category', v)} /></Field>
            </Grid>
            <Field label="More images" hint="Optional. Shown as a slideshow in the popup.">
                <div className="mini-gallery">
                    {(item.images || []).map((src, i) => (
                        <span key={src + i} className="mini-thumb">
                            <img src={thumb(src)} alt="" />
                            <button type="button" onClick={() => set('images', item.images.filter((_, j) => j !== i))} aria-label="Remove">×</button>
                        </span>
                    ))}
                    <CloudinaryUploadWidget buttonText="+ Add image" onUploadSuccess={(url) => setItem((cur) => ({ ...cur, images: [...(cur.images || []), url] }))} />
                </div>
            </Field>
            <Toggle checked={item.isVisible} onChange={(v) => set('isVisible', v)} label="Visible on the site" />
        </div>
    );
}

function CategoriesModal({ open, onClose, categories, onChanged }) {
    const toast = useToast();
    const [draft, setDraft] = useState({ name: '', description: '', layout: 'gallery' });
    const [rows, setRows] = useState(categories);
    useEffect(() => setRows(categories), [categories]);

    const saveRow = async (c) => {
        try { await adminApi.updateCategory(c.id, c); toast('Category saved'); onChanged(); } catch (e) { toast(e.message, 'error'); }
    };
    const removeRow = async (c) => {
        if (!window.confirm(`Delete “${c.name}”? Its items are kept as uncategorized.`)) return;
        try { await adminApi.deleteCategory(c.id); onChanged(); } catch (e) { toast(e.message, 'error'); }
    };
    const move = async (i, dir) => {
        const j = i + dir;
        if (j < 0 || j >= rows.length) return;
        const next = [...rows];
        [next[i], next[j]] = [next[j], next[i]];
        setRows(next);
        await adminApi.reorderCategories(next.map((c) => c.id)).catch((e) => toast(e.message, 'error'));
        onChanged();
    };
    const add = async () => {
        if (!draft.name.trim()) return;
        try { await adminApi.createCategory(draft); setDraft({ name: '', description: '', layout: 'gallery' }); onChanged(); } catch (e) { toast(e.message, 'error'); }
    };
    const LAYOUTS = [{ value: 'gallery', label: 'Image gallery' }, { value: 'website', label: 'Website cards' }];

    return (
        <Modal open={open} onClose={onClose} title="Craft categories" wide>
            <div className="stack stack--sm">
                {rows.map((c, i) => (
                    <div key={c.id} className="cat-row">
                        <div className="row-order">
                            <button type="button" className="iconbtn" onClick={() => move(i, -1)} disabled={i === 0}>↑</button>
                            <button type="button" className="iconbtn" onClick={() => move(i, 1)} disabled={i === rows.length - 1}>↓</button>
                        </div>
                        <Input value={c.name} onChange={(v) => setRows(rows.map((r) => (r.id === c.id ? { ...r, name: v } : r)))} />
                        <Input value={c.description} placeholder="Short description" onChange={(v) => setRows(rows.map((r) => (r.id === c.id ? { ...r, description: v } : r)))} />
                        <Select value={c.layout} onChange={(v) => setRows(rows.map((r) => (r.id === c.id ? { ...r, layout: v } : r)))} options={LAYOUTS} />
                        <Button size="sm" onClick={() => saveRow(c)}>Save</Button>
                        <button type="button" className="iconbtn iconbtn--danger" onClick={() => removeRow(c)} aria-label="Delete">×</button>
                    </div>
                ))}
                <div className="cat-row cat-row--new">
                    <span />
                    <Input value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} placeholder="New category name" />
                    <Input value={draft.description} onChange={(v) => setDraft({ ...draft, description: v })} placeholder="Short description" />
                    <Select value={draft.layout} onChange={(v) => setDraft({ ...draft, layout: v })} options={LAYOUTS} />
                    <Button size="sm" variant="primary" onClick={add}>Add</Button>
                    <span />
                </div>
                <p className="muted small">“Website cards” show a screenshot with title, date and where it’s published. “Image gallery” shows a masonry grid. Empty categories are hidden on the site.</p>
            </div>
        </Modal>
    );
}

export default function CraftAdmin() {
    const toast = useToast();
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');
    const [editing, setEditing] = useState(null); // item being edited (object) or null
    const [saving, setSaving] = useState(false);
    const [catsOpen, setCatsOpen] = useState(false);

    const load = () => adminApi.getCraft().then(setData).catch(setError);
    useEffect(() => { load(); }, []);

    const cats = data?.categories || [];
    const items = useMemo(() => {
        const all = data?.items || [];
        if (filter === 'all') {
            // Group by category (in category order), keeping each item's own order inside its group
            const rank = (i) => { const k = cats.findIndex((c) => c.id === i.categoryId); return k === -1 ? cats.length : k; };
            return all.map((item, idx) => ({ item, idx })).sort((a, b) => rank(a.item) - rank(b.item) || a.idx - b.idx).map((x) => x.item);
        }
        if (filter === 'none') return all.filter((i) => !i.categoryId || !cats.some((c) => c.id === i.categoryId));
        return all.filter((i) => String(i.categoryId) === filter);
    }, [data, filter, cats]);
    const catName = (id) => cats.find((c) => c.id === id)?.name || 'Uncategorized';
    const count = (id) => (data?.items || []).filter((i) => i.categoryId === id).length;
    const uncategorized = (data?.items || []).filter((i) => !i.categoryId || !cats.some((c) => c.id === i.categoryId)).length;

    const openNew = () => setEditing({ ...EMPTY_ITEM, categoryId: filter !== 'all' && filter !== 'none' ? filter : cats[0] ? String(cats[0].id) : '' });
    const openEdit = (item) => setEditing({ ...EMPTY_ITEM, ...Object.fromEntries(Object.entries(item).map(([k, v]) => [k, v ?? ''])), categoryId: item.categoryId ? String(item.categoryId) : '', images: item.images || [] });

    const save = async () => {
        if (!editing.title.trim() || !editing.imageUrl) return toast('Title and image are required', 'error');
        setSaving(true);
        try {
            const payload = { ...editing, categoryId: editing.categoryId ? Number(editing.categoryId) : null };
            if (editing.id) await adminApi.updateItem(editing.id, payload);
            else await adminApi.createItem({ ...payload, sortOrder: -1 });
            toast(editing.id ? 'Item saved' : 'Item added');
            setEditing(null);
            load();
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };

    const remove = async (item) => {
        if (!window.confirm(`Delete “${item.title}”?`)) return;
        try { await adminApi.deleteItem(item.id); toast('Item deleted'); load(); } catch (e) { toast(e.message, 'error'); }
    };

    const toggleVisible = async (item) => {
        setData((d) => ({ ...d, items: d.items.map((i) => (i.id === item.id ? { ...i, isVisible: !i.isVisible } : i)) }));
        await adminApi.updateItem(item.id, { isVisible: !item.isVisible }).catch((e) => { toast(e.message, 'error'); load(); });
    };

    const move = async (item, dir) => {
        const all = [...data.items];
        const visibleIds = items.map((i) => i.id);
        const pos = visibleIds.indexOf(item.id);
        const swapWith = visibleIds[pos + dir];
        if (!swapWith) return;
        const a = all.findIndex((i) => i.id === item.id);
        const b = all.findIndex((i) => i.id === swapWith);
        [all[a], all[b]] = [all[b], all[a]];
        setData((d) => ({ ...d, items: all }));
        await adminApi.reorderItems(all.map((i) => i.id)).catch((e) => toast(e.message, 'error'));
    };

    return (
        <>
            <PageHeader
                title="Craft"
                description="Side projects: websites you coded, UI explorations, graphic and social media design."
                actions={
                    <>
                        <Button onClick={() => setCatsOpen(true)}>Manage categories</Button>
                        <Button variant="primary" onClick={openNew} disabled={!data}>+ Add item</Button>
                    </>
                }
            />
            <ErrorBox error={error} onRetry={load} />
            {!data && !error && <Loading />}
            {data && (
                <>
                    <div className="filter-tabs">
                        <button type="button" className={filter === 'all' ? 'is-active' : ''} onClick={() => setFilter('all')}>All <span>{data.items.length}</span></button>
                        {cats.map((c) => (
                            <button key={c.id} type="button" className={filter === String(c.id) ? 'is-active' : ''} onClick={() => setFilter(String(c.id))}>
                                {c.name} <span>{count(c.id)}</span>
                            </button>
                        ))}
                        {uncategorized > 0 && <button type="button" className={filter === 'none' ? 'is-active' : ''} onClick={() => setFilter('none')}>Uncategorized <span>{uncategorized}</span></button>}
                    </div>
                    {items.length === 0 ? (
                        <Empty title="Nothing in this category yet" text="Add a website, a design or a social media post." action={<Button variant="primary" onClick={openNew}>+ Add item</Button>} />
                    ) : (
                        <div className="craft-grid">
                            {items.map((item, i) => (
                                <div key={item.id} className={`craft-item${item.isVisible ? '' : ' is-hidden'}`}>
                                    <button type="button" className="craft-thumb" onClick={() => openEdit(item)} aria-label={`Edit ${item.title}`}>
                                        <img src={thumb(item.imageUrl)} alt="" loading="lazy" />
                                        {!item.isVisible && <Badge tone="warning">Hidden</Badge>}
                                    </button>
                                    <div className="craft-item-body">
                                        <strong title={item.title}>{item.title}</strong>
                                        <span>{[catName(item.categoryId), item.workedAt].filter(Boolean).join(' · ')}</span>
                                    </div>
                                    <div className="craft-item-actions">
                                        <button type="button" className="iconbtn" onClick={() => move(item, -1)} disabled={i === 0} aria-label="Move earlier">←</button>
                                        <button type="button" className="iconbtn" onClick={() => move(item, 1)} disabled={i === items.length - 1} aria-label="Move later">→</button>
                                        <button type="button" className="iconbtn" onClick={() => toggleVisible(item)} title={item.isVisible ? 'Hide' : 'Show'}>{item.isVisible ? '◉' : '○'}</button>
                                        <button type="button" className="iconbtn" onClick={() => openEdit(item)} aria-label="Edit">✎</button>
                                        <button type="button" className="iconbtn iconbtn--danger" onClick={() => remove(item)} aria-label="Delete">×</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            <Modal
                open={!!editing}
                onClose={() => setEditing(null)}
                title={editing?.id ? 'Edit craft item' : 'Add craft item'}
                wide
                footer={
                    <>
                        <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                        <Button variant="primary" onClick={save} loading={saving}>{editing?.id ? 'Save' : 'Add item'}</Button>
                    </>
                }
            >
                {editing && <ItemForm item={editing} setItem={setEditing} categories={cats} />}
            </Modal>
            <CategoriesModal open={catsOpen} onClose={() => setCatsOpen(false)} categories={cats} onChanged={load} />
        </>
    );
}
