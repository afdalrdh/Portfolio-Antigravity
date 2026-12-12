import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../lib/api';
import { Button, Card, ErrorBox, Field, Grid, ImageField, Input, ListEditor, Loading, PageHeader, SaveBar, Select, Textarea, useSaveShortcut, useToast } from '../ui';

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const EMPTY = { title: '', slug: '', tagline: '', summary: '', role: '', category: '', company: '', year: String(new Date().getFullYear()), liveLink: '', coverImageUrl: '', visibility: 'draft', blocks: [] };
const BLOCK_TYPES = [
    { value: 'narrative', label: 'Text section' },
    { value: 'image_main', label: 'Full-width image' },
    { value: 'image_grid', label: 'Two images side by side' },
    { value: 'design_system', label: 'Colors & typography' },
];
const blockTitle = (b) => {
    const t = BLOCK_TYPES.find((x) => x.value === b.type)?.label || b.type;
    if (b.type === 'narrative') return `${t}: ${b.title || (b.text || '').slice(0, 40) || '—'}`;
    return t;
};

function BlockFields({ block, update }) {
    const set = (k, v) => update({ ...block, [k]: v });
    return (
        <div className="stack stack--sm">
            <Field label="Type"><Select value={block.type} onChange={(v) => set('type', v)} options={BLOCK_TYPES} /></Field>
            {block.type === 'narrative' && (
                <>
                    <Field label="Heading"><Input value={block.title} onChange={(v) => set('title', v)} placeholder="The challenge" /></Field>
                    <Field label="Text" hint="Blank line = new paragraph."><Textarea rows={6} value={block.text} onChange={(v) => set('text', v)} /></Field>
                </>
            )}
            {block.type === 'image_main' && <Field label="Image"><ImageField value={block.imageUrl} onChange={(v) => set('imageUrl', v)} /></Field>}
            {block.type === 'image_grid' && (
                <Grid>
                    <Field label="Left image"><ImageField value={block.imageUrl} onChange={(v) => set('imageUrl', v)} aspect="4 / 3" /></Field>
                    <Field label="Right image"><ImageField value={block.imageUrl2} onChange={(v) => set('imageUrl2', v)} aspect="4 / 3" /></Field>
                </Grid>
            )}
            {block.type === 'design_system' && (
                <>
                    <Field label="Font family"><Input value={block.fontFamily} onChange={(v) => set('fontFamily', v)} placeholder="Inter" /></Field>
                    <Field label="Colors" hint="Hex codes separated by commas.">
                        <Input value={(block.colors || []).join(', ')} onChange={(v) => set('colors', v.split(',').map((c) => c.trim()).filter(Boolean))} placeholder="#2E83FB, #121214" />
                    </Field>
                    {(block.colors || []).length > 0 && (
                        <div className="swatch-row">{block.colors.map((c, i) => <span key={i} style={{ background: c }} title={c} />)}</div>
                    )}
                </>
            )}
        </div>
    );
}

export default function ProjectEditor() {
    const { id } = useParams();
    const isNew = !id;
    const navigate = useNavigate();
    const toast = useToast();
    const [data, setData] = useState(isNew ? EMPTY : null);
    const [saved, setSaved] = useState(isNew ? JSON.stringify(EMPTY) : null);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);
    const [slugTouched, setSlugTouched] = useState(!isNew);

    const load = () => {
        if (isNew) return;
        adminApi.getProject(id).then((p) => {
            const clean = { ...EMPTY, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v ?? ''])), blocks: (p.blocks || []).map((b) => ({ ...b, colors: b.colors || [] })) };
            setData(clean);
            setSaved(JSON.stringify(clean));
        }).catch(setError);
    };
    useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

    const dirty = data && JSON.stringify(data) !== saved;
    const set = (k, v) => setData((d) => ({ ...d, [k]: v, ...(k === 'title' && !slugTouched ? { slug: slugify(v) } : {}) }));

    const save = async () => {
        if (!data.title.trim()) return toast('Title is required', 'error');
        setSaving(true);
        try {
            const payload = { ...data, slug: slugify(data.slug || data.title) };
            const res = isNew ? await adminApi.createProject(payload) : await adminApi.updateProject(id, payload);
            toast(isNew ? 'Project created' : 'Project saved');
            if (isNew) {
                setSaved(JSON.stringify(data));
                navigate(`/admin/projects/${res.id}`, { replace: true });
            } else {
                const clean = { ...EMPTY, ...Object.fromEntries(Object.entries(res).map(([k, v]) => [k, v ?? ''])), blocks: (res.blocks || []).map((b) => ({ ...b, colors: b.colors || [] })) };
                setData(clean);
                setSaved(JSON.stringify(clean));
            }
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };
    useSaveShortcut(save, dirty);

    const remove = async () => {
        if (!window.confirm(`Delete “${data.title}”? This cannot be undone.`)) return;
        await adminApi.deleteProject(id);
        toast('Project deleted');
        navigate('/admin/projects');
    };

    if (error) return <ErrorBox error={error} onRetry={load} />;
    if (!data) return <Loading />;

    return (
        <>
            <PageHeader
                back={<Link to="/admin/projects" className="back">← Projects</Link>}
                title={isNew ? 'New project' : data.title || 'Untitled'}
                actions={
                    <>
                        {!isNew && data.visibility === 'public' && <a className="abtn abtn--ghost" href={`/project/${data.slug}`} target="_blank" rel="noreferrer">View live ↗</a>}
                        <Button variant="primary" onClick={save} loading={saving} disabled={!dirty && !isNew}>{isNew ? 'Create project' : 'Save'}</Button>
                    </>
                }
            />
            <div className="editor-layout">
                <div className="stack">
                    <Card title="Card & header" description="What appears on the home page card and at the top of the case study.">
                        <Grid>
                            <Field label="Project name" required><Input value={data.title} onChange={(v) => set('title', v)} placeholder="eDIC" /></Field>
                            <Field label="Type / category" hint="Shown above the title, e.g. Mobile App"><Input value={data.category} onChange={(v) => set('category', v)} /></Field>
                            <Field label="Tagline" full hint="One benefit-focused line, e.g. “Bringing AI tools and company knowledge into one workspace”.">
                                <Input value={data.tagline} onChange={(v) => set('tagline', v)} maxLength={90} />
                            </Field>
                            <Field label="Summary" full hint="1–2 sentences under the title. Also used as the Google description.">
                                <Textarea rows={3} value={data.summary} onChange={(v) => set('summary', v)} maxLength={300} />
                            </Field>
                            <Field label="Cover image or GIF" full hint="4:3 works best. GIFs are automatically served as lightweight video.">
                                <ImageField value={data.coverImageUrl} onChange={(v) => set('coverImageUrl', v)} aspect="4 / 3" />
                            </Field>
                        </Grid>
                    </Card>

                    <Card title="Case study content" description="Sections shown in order. Click a section to edit it.">
                        <ListEditor
                            items={data.blocks}
                            onChange={(v) => set('blocks', v)}
                            newItem={{ type: 'narrative', title: '', text: '', imageUrl: '', imageUrl2: '', fontFamily: '', colors: [] }}
                            addLabel="Add section"
                            itemTitle={blockTitle}
                            emptyText="No sections yet. Start with “About the project”."
                            renderItem={(b, update) => <BlockFields block={b} update={update} />}
                        />
                    </Card>
                </div>

                <aside className="stack editor-side">
                    <Card title="Visibility">
                        <Select value={data.visibility} onChange={(v) => set('visibility', v)} options={[{ value: 'public', label: 'Public — shown on the site' }, { value: 'draft', label: 'Draft — hidden' }, { value: 'private', label: 'Private — hidden' }]} />
                    </Card>
                    <Card title="Details">
                        <div className="stack stack--sm">
                            <Field label="My role"><Input value={data.role} onChange={(v) => set('role', v)} placeholder="Lead UI/UX Designer" /></Field>
                            <Field label="Client / company"><Input value={data.company} onChange={(v) => set('company', v)} /></Field>
                            <Field label="Year"><Input value={data.year} onChange={(v) => set('year', v)} /></Field>
                            <Field label="Live link"><Input value={data.liveLink} onChange={(v) => set('liveLink', v)} placeholder="https://" /></Field>
                            <Field label="URL slug" hint={`afdalrdh.com/project/${slugify(data.slug || data.title) || '…'}`}>
                                <Input value={data.slug} onChange={(v) => { setSlugTouched(true); set('slug', v); }} />
                            </Field>
                        </div>
                    </Card>
                    {!isNew && <Button variant="danger" onClick={remove}>Delete project</Button>}
                </aside>
            </div>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={isNew ? () => navigate('/admin/projects') : load} />
        </>
    );
}
