import { Link, useOutletContext } from 'react-router-dom';
import Seo from '../components/site/Seo';

export default function NotFound({ title = 'Page not found', text = "The page you're looking for doesn't exist or has moved." }) {
    const ctx = useOutletContext() || {};
    return (
        <>
            <Seo site={ctx.site} title={title} path="/404" noindex />
            <div className="container page page--center">
                <p className="eyebrow">404</p>
                <h1 className="page-title">{title}</h1>
                <p className="muted">{text}</p>
                <Link to="/" className="btn btn-secondary" style={{ marginTop: 24 }}>Back to home</Link>
            </div>
        </>
    );
}
