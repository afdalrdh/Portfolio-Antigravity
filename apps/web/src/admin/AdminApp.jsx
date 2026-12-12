import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { authClient } from './authClient';
import { Loading, ToastProvider } from './ui';
import Login from './pages/Login';
import './admin.css';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const HomeProfile = lazy(() => import('./pages/HomeProfile'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectEditor = lazy(() => import('./pages/ProjectEditor'));
const CraftAdmin = lazy(() => import('./pages/CraftAdmin'));
const AboutAdmin = lazy(() => import('./pages/AboutAdmin'));
const AiAdmin = lazy(() => import('./pages/AiAdmin'));
const Settings = lazy(() => import('./pages/Settings'));
const Sections = lazy(() => import('./pages/Sections'));

const NAV = [
    { group: null, items: [{ to: '/admin', label: 'Dashboard', icon: '◧', end: true }] },
    {
        group: 'Content',
        items: [
            { to: '/admin/home', label: 'Home & profile', icon: '⌂' },
            { to: '/admin/sections', label: 'Home sections', icon: '☰' },
            { to: '/admin/projects', label: 'Projects', icon: '▤' },
            { to: '/admin/craft', label: 'Craft', icon: '✦' },
            { to: '/admin/about', label: 'About', icon: '◉' },
        ],
    },
    { group: 'Assistant', items: [{ to: '/admin/ai', label: 'Bodal AI', icon: '✧' }] },
    { group: 'Site', items: [{ to: '/admin/settings', label: 'Settings & SEO', icon: '⚙' }] },
];

function Shell() {
    const navigate = useNavigate();
    const location = useLocation();
    const [session, setSession] = useState(undefined);
    const [menu, setMenu] = useState(false);

    useEffect(() => {
        authClient.getSession().then((s) => setSession(s?.session ? s : null)).catch(() => setSession(null));
    }, []);
    useEffect(() => setMenu(false), [location.pathname]);

    if (session === undefined) return <div className="admin-center"><Loading label="Checking session…" /></div>;
    if (session === null) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

    const logout = async () => {
        await authClient.signOut().catch(() => {});
        navigate('/admin/login');
    };

    return (
        <div className={`admin${menu ? ' is-menu-open' : ''}`}>
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <Link to="/admin">afdal<span>rdh.</span></Link>
                    <span className="sidebar-tag">CMS</span>
                </div>
                <nav className="sidebar-nav">
                    {NAV.map((g, i) => (
                        <div key={i} className="sidebar-group">
                            {g.group && <p className="sidebar-heading">{g.group}</p>}
                            {g.items.map((it) => (
                                <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => `sidebar-link${isActive ? ' is-active' : ''}`}>
                                    <span className="sidebar-icon" aria-hidden="true">{it.icon}</span>{it.label}
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>
                <div className="sidebar-foot">
                    <a href="/" target="_blank" rel="noreferrer" className="sidebar-link">↗ View site</a>
                    <div className="sidebar-user">
                        <span className="sidebar-avatar">{(session.user?.name || session.user?.email || 'A')[0].toUpperCase()}</span>
                        <span className="sidebar-email" title={session.user?.email}>{session.user?.email}</span>
                        <button type="button" className="iconbtn" onClick={logout} title="Log out" aria-label="Log out">⎋</button>
                    </div>
                </div>
            </aside>
            <div className="admin-main">
                <div className="topbar">
                    <button type="button" className="iconbtn" onClick={() => setMenu((m) => !m)} aria-label="Menu">☰</button>
                    <span className="topbar-brand">afdal<span>rdh.</span><small>CMS</small></span>
                </div>
                <div className="admin-content">
                    <Suspense fallback={<Loading />}>
                        <Outlet />
                    </Suspense>
                </div>
            </div>
            <div className="sidebar-scrim" onClick={() => setMenu(false)} />
        </div>
    );
}

export default function AdminApp() {
    return (
        <ToastProvider>
            <Helmet>
                <title>Admin — afdalrdh</title>
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <Routes>
                <Route path="login" element={<Login />} />
                <Route element={<Shell />}>
                    <Route index element={<Dashboard />} />
                    <Route path="home" element={<HomeProfile />} />
                    <Route path="sections" element={<Sections />} />
                    <Route path="projects" element={<Projects />} />
                    <Route path="projects/new" element={<ProjectEditor />} />
                    <Route path="projects/:id" element={<ProjectEditor />} />
                    <Route path="projects/:id/edit" element={<ProjectEditor />} />
                    <Route path="craft" element={<CraftAdmin />} />
                    <Route path="labs" element={<Navigate to="/admin/craft" replace />} />
                    <Route path="about" element={<AboutAdmin />} />
                    <Route path="ai" element={<AiAdmin />} />
                    <Route path="ai-chat" element={<Navigate to="/admin/ai" replace />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="contact" element={<Navigate to="/admin/settings" replace />} />
                    <Route path="*" element={<Navigate to="/admin" replace />} />
                </Route>
            </Routes>
        </ToastProvider>
    );
}
