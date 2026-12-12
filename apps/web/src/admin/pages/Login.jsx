import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { authClient } from '../authClient';
import { Button } from '../ui';

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await authClient.signIn(email, password);
            navigate(location.state?.from || '/admin', { replace: true });
        } catch (err) {
            setError(err.message || 'Login failed');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="login">
            <form className="login-card" onSubmit={submit}>
                <div className="login-brand">afdal<span>rdh.</span></div>
                <h1>Sign in to your CMS</h1>
                <p>Manage projects, craft, about page and Bodal AI.</p>
                <label className="field">
                    <span className="field-label">Email</span>
                    <input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
                </label>
                <label className="field">
                    <span className="field-label">Password</span>
                    <input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </label>
                {error && <p className="login-error" role="alert">{error}</p>}
                <Button variant="primary" type="submit" loading={busy} className="abtn abtn--primary abtn--block">Sign in</Button>
                <a href="/" className="login-back">← Back to site</a>
            </form>
        </div>
    );
}
