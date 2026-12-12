import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/site/Layout';
import Home from './pages/Home';
import About from './pages/About';
import Craft from './pages/Craft';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';

// The CMS is loaded only when someone opens /admin — visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/craft" element={<Craft />} />
                <Route path="/project/:slug" element={<ProjectDetail />} />
                <Route path="*" element={<NotFound />} />
            </Route>

            {/* Old URLs */}
            <Route path="/labs" element={<Navigate to="/craft" replace />} />
            <Route path="/contact" element={<Navigate to="/about" replace />} />
            <Route path="/ai-chat" element={<Navigate to="/?chat=open" replace />} />

            <Route
                path="/admin/*"
                element={
                    <Suspense fallback={<div className="admin-boot">Loading…</div>}>
                        <AdminApp />
                    </Suspense>
                }
            />
        </Routes>
    );
}
