import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../lib/api';
import { imageUrl } from '../../utils/media';
import { Badge, Button, Empty, ErrorBox, Loading, PageHeader, useToast } from '../ui';

const thumb = (url) => (url ? imageUrl(url.replace(/\.gif$/i, '.jpg'), 160) : '');
const TONE = { public: 'success', draft: 'neutral', private: 'warning' };

export default function Projects() {
    const toast = useToast();
    const navigate = useNavigate();
    const [list, setList] = useState(null);
    const [error, setError] = useState(null);
    const load = () => adminApi.getProjects().then(setList).catch(setError);
    useEffect(() => { load(); }, []);

    const move = async (i, dir) => {
        const j = i + dir;
        if (j < 0 || j >= list.length) return;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        setList(next);
        try {
            await adminApi.reorderProjects(next.map((p) => p.id));
        } catch (e) {
            toast(e.message, 'error');
            load();
        }
    };

    const remove = async (p) => {
        if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
        try {
            await adminApi.deleteProject(p.id);
            setList((l) => l.filter((x) => x.id !== p.id));
            toast('Project deleted');
        } catch (e) {
            toast(e.message, 'error');
        }
    };

    return (
        <>
            <PageHeader
                title="Projects"
                description="Case studies on the home page. Use the arrows to change the order."
                actions={<Button variant="primary" onClick={() => navigate('/admin/projects/new')}>+ New project</Button>}
            />
            <ErrorBox error={error} onRetry={load} />
            {!list && !error && <Loading />}
            {list && list.length === 0 && <Empty title="No projects yet" text="Add your first case study." action={<Button variant="primary" onClick={() => navigate('/admin/projects/new')}>New project</Button>} />}
            {list && list.length > 0 && (
                <div className="table">
                    {list.map((p, i) => (
                        <div key={p.id} className="table-row">
                            <div className="row-order">
                                <button type="button" className="iconbtn" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
                                <button type="button" className="iconbtn" onClick={() => move(i, 1)} disabled={i === list.length - 1} aria-label="Move down">↓</button>
                            </div>
                            <Link to={`/admin/projects/${p.id}`} className="row-main">
                                <span className="row-thumb">{p.coverImageUrl && <img src={thumb(p.coverImageUrl)} alt="" loading="lazy" />}</span>
                                <span className="row-text">
                                    <strong>{p.title}</strong>
                                    <span>{[p.category, p.company, p.year].filter(Boolean).join(' · ')}</span>
                                    {!p.tagline && <span className="row-warn">Add a tagline for a stronger card</span>}
                                </span>
                            </Link>
                            <Badge tone={TONE[p.visibility] || 'neutral'}>{p.visibility}</Badge>
                            <div className="row-actions">
                                {p.visibility === 'public' && <a className="abtn abtn--ghost abtn--sm" href={`/project/${p.slug}`} target="_blank" rel="noreferrer">View</a>}
                                <Link className="abtn abtn--secondary abtn--sm" to={`/admin/projects/${p.id}`}>Edit</Link>
                                <button type="button" className="iconbtn iconbtn--danger" onClick={() => remove(p)} aria-label="Delete">×</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
