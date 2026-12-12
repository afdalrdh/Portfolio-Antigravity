import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/api';
import { Button, Card, ErrorBox, Loading, PageHeader, useToast } from '../ui';

const Stat = ({ label, value, hint, to }) => (
    <Link to={to} className="stat">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
        {hint && <span className="stat-hint">{hint}</span>}
    </Link>
);

export default function Dashboard() {
    const toast = useToast();
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [rebuilding, setRebuilding] = useState(false);
    const load = () => adminApi.overview().then(setData).catch(setError);
    useEffect(() => { load(); }, []);

    const rebuild = async () => {
        setRebuilding(true);
        try {
            await adminApi.rebuild();
            toast('Rebuild started. The live site updates in about 1–2 minutes.');
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setRebuilding(false);
        }
    };

    return (
        <>
            <PageHeader title="Dashboard" description="Overview of your portfolio content." actions={<a className="abtn abtn--secondary" href="/" target="_blank" rel="noreferrer">View site ↗</a>} />
            <ErrorBox error={error} onRetry={load} />
            {!data && !error && <Loading />}
            {data && (
                <>
                    <div className="stats">
                        <Stat to="/admin/projects" label="Projects" value={data.projects.public} hint={`${data.projects.total} total · ${data.projects.total - data.projects.public} hidden`} />
                        <Stat to="/admin/craft" label="Craft items" value={data.craft.total} hint={`${data.craft.categories} categories`} />
                        <Stat to="/admin/ai" label="Visitors this week" value={data.chats.weekChats} hint={`${data.chats.todayChats} today · ${data.chats.totalChats} all time`} />
                    </div>

                    <div className="dash-grid">
                        <Card title="Quick actions">
                            <div className="quick">
                                <Link to="/admin/projects/new" className="quick-item"><strong>New project</strong><span>Add a case study</span></Link>
                                <Link to="/admin/craft" className="quick-item"><strong>Add to Craft</strong><span>Website, design or post</span></Link>
                                <Link to="/admin/about" className="quick-item"><strong>Update experience</strong><span>About page</span></Link>
                                <Link to="/admin/settings" className="quick-item"><strong>SEO & contact</strong><span>Title, WhatsApp, email</span></Link>
                            </div>
                        </Card>

                        <Card title="Publish for Google" description="Visitors always see your latest edits. Search engines and link previews read a snapshot that is refreshed on every deploy.">
                            {data.deployHookConfigured ? (
                                <Button variant="primary" onClick={rebuild} loading={rebuilding}>Refresh snapshot now</Button>
                            ) : (
                                <p className="muted small">
                                    To enable this button, create a Deploy Hook in Vercel (Project → Settings → Git → Deploy Hooks) and add it as the
                                    environment variable <code>VERCEL_DEPLOY_HOOK_URL</code>. Until then, the snapshot refreshes whenever you push to Git.
                                </p>
                            )}
                        </Card>
                    </div>

                    <Card title="Latest questions to Bodal AI" actions={<Link to="/admin/ai" className="abtn abtn--ghost abtn--sm">All conversations →</Link>}>
                        {data.recentChats.length === 0 ? (
                            <p className="muted small">No conversations yet.</p>
                        ) : (
                            <ul className="recent">
                                {data.recentChats.map((c) => (
                                    <li key={c.id}>
                                        <span className="recent-q">{c.prompt}</span>
                                        <span className="recent-meta">{c.location || 'Unknown'} · {new Date(c.createdAt).toLocaleString()}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </Card>
                </>
            )}
        </>
    );
}
