import { useEffect, useRef, useState } from 'react';
import { API_BASE } from '../../lib/api';
import { Close, Send, Sparkle } from '../site/Icons';
import { renderMarkdown } from './markdown';
import './chat.css';

import { isLottie, loadLottie } from './lottie';

const STORE = 'bodal-chat-v2';
const VISITOR = 'bodal-visitor';

/** One id per browser, kept across visits, so all chats from a visitor are grouped in the admin. */
function visitorId() {
    try {
        let id = localStorage.getItem(VISITOR);
        if (!id) {
            id = 'v-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
            localStorage.setItem(VISITOR, id);
        }
        return id;
    } catch {
        return undefined;
    }
}

const T = {
    en: { sub: "Afdal's AI assistant", placeholder: 'Ask about Afdal…', disclaimer: 'AI answers can be wrong. Contact Afdal to confirm details.', fresh: 'New chat', error: 'Something went wrong. Please try again.' },
    id: { sub: 'Asisten AI Afdal', placeholder: 'Tanya tentang Afdal…', disclaimer: 'Jawaban AI bisa keliru. Hubungi Afdal untuk info pasti.', fresh: 'Chat baru', error: 'Koneksi terputus. Coba lagi ya.' },
};
const WELCOME_ID = { title: 'Tanya apa saja tentang Afdal', subtitle: 'Hai, aku Bodal, asisten AI Afdal' };

export function Avatar({ url, size = 32 }) {
    if (isLottie(url)) {
        return (
            <span className="chat-avatar" style={{ width: size, height: size }}>
                <dotlottie-wc src={url} autoplay loop style={{ width: '100%', height: '100%' }} />
            </span>
        );
    }
    if (url) return <img className="chat-avatar" src={url} alt="" width={size} height={size} />;
    return <span className="chat-avatar chat-avatar--fallback" style={{ width: size, height: size }}><Sparkle width={size * 0.5} height={size * 0.5} /></span>;
}

export const newSession = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export default function ChatPanel({ open, onClose, settings }) {
    const [state, setState] = useState(() => {
        try {
            const saved = JSON.parse(sessionStorage.getItem(STORE) || 'null');
            if (saved?.sessionId) return saved;
        } catch { /* ignore */ }
        let lang = 'en';
        try { lang = localStorage.getItem('bodal-lang') || ((navigator.language || '').startsWith('id') ? 'id' : 'en'); } catch { /* ignore */ }
        return { sessionId: newSession(), messages: [], language: lang };
    });
    const [input, setInput] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const panelRef = useRef(null);

    const { messages, language, sessionId } = state;
    const t = T[language] || T.en;
    const name = settings?.assistantName || 'Bodal AI';
    const avatar = settings?.assistantAvatarUrl;

    useEffect(() => { if (isLottie(avatar)) loadLottie(); }, [avatar]);
    useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* ignore */ } }, [state]);

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
        // Full-screen on phones: lock the page behind the sheet
        const mobile = window.matchMedia('(max-width: 640px)').matches;
        if (mobile) document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', onKey);
            clearTimeout(t);
            if (mobile) document.body.style.overflow = '';
        };
    }, [open, onClose]);

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, busy]);

    const setMessages = (fn) => setState((s) => ({ ...s, messages: typeof fn === 'function' ? fn(s.messages) : fn }));

    async function send(textOverride) {
        const text = (textOverride ?? input).trim();
        if (!text || busy) return;
        setInput('');
        setError('');
        setBusy(true);
        const history = [...messages, { role: 'user', content: text }];
        setMessages([...history, { role: 'assistant', content: '' }]);

        let answer = '';
        try {
            const res = await fetch(`${API_BASE}/ai-chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history, sessionId, visitorId: visitorId(), language }),
            });
            if (!res.ok || !res.body) throw new Error('network');
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            for (;;) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || ''; // keep the incomplete line for the next chunk
                for (const line of lines) {
                    if (!line.startsWith('data: ')) continue;
                    const payload = line.slice(6).trim();
                    if (!payload || payload === '[DONE]') continue;
                    try {
                        const json = JSON.parse(payload);
                        if (json.error) throw Object.assign(new Error(json.error), { friendly: true });
                        const delta = json.choices?.[0]?.delta?.content;
                        if (delta) {
                            answer += delta;
                            const visible = answer.replace(/<think>[\s\S]*?(<\/think>|$)/g, '');
                            setMessages((m) => [...m.slice(0, -1), { role: 'assistant', content: visible }]);
                        }
                    } catch (e) {
                        if (e.friendly) throw e;
                    }
                }
            }
            if (!answer.trim()) throw new Error('empty');
        } catch (e) {
            setError(e.friendly ? e.message : t.error);
            setMessages((m) => (m[m.length - 1]?.content ? m : m.slice(0, -1)));
        } finally {
            setBusy(false);
        }
    }

    const reset = () => {
        setState((s) => ({ ...s, sessionId: newSession(), messages: [] }));
        setError('');
    };

    const suggestions = Array.isArray(settings?.suggestions) ? settings.suggestions : [];

    return (
        <div className={`chat-root${open ? ' is-open' : ''}`} aria-hidden={!open}>
            <div className="chat-backdrop" onClick={onClose} />
            <section ref={panelRef} className="chat-panel" role="dialog" aria-modal="false" aria-label={`${name} chat`}>
                <header className="chat-header">
                    <Avatar url={avatar} size={32} />
                    <div className="chat-title">
                        <strong>{name}</strong>
                        <span>{t.sub}</span>
                    </div>
                    <div className="chat-header-actions">
                        <div className="chat-lang" role="group" aria-label="Language">
                            {['en', 'id'].map((l) => (
                                <button key={l} type="button" className={language === l ? 'is-active' : ''} onClick={() => { setState((s) => ({ ...s, language: l })); try { localStorage.setItem('bodal-lang', l); } catch { /* ignore */ } }}>
                                    {l.toUpperCase()}
                                </button>
                            ))}
                        </div>
                        {messages.length > 0 && (
                            <button type="button" className="chat-text-btn" onClick={reset}>{t.fresh}</button>
                        )}
                        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close chat"><Close /></button>
                    </div>
                </header>

                <div className="chat-body" ref={listRef}>
                    {messages.length === 0 ? (
                        <div className="chat-welcome">
                            <Avatar url={avatar} size={56} />
                            <h2>{language === 'id' ? WELCOME_ID.subtitle : settings?.welcomeSubtitle || `Hi, I'm ${name}`}</h2>
                            <p>{language === 'id' ? WELCOME_ID.title : settings?.welcomeTitle || 'Ask anything about Afdal'}</p>
                            <div className="chat-suggestions">
                                {suggestions.map((s, i) => {
                                    const label = language === 'id' ? s.labelId || s.label : s.label;
                                    const prompt = language === 'id' ? s.promptId || s.prompt : s.prompt;
                                    return (
                                        <button key={i} type="button" onClick={() => send(prompt)} style={{ animationDelay: `${120 + i * 50}ms` }}>
                                            {s.icon && <span aria-hidden="true">{s.icon}</span>} {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    ) : (
                        messages.map((m, i) => (
                            <div key={i} className={`chat-msg chat-msg--${m.role}`}>
                                {m.role === 'assistant' ? (
                                    m.content ? (
                                        <div className="chat-bubble" dangerouslySetInnerHTML={{ __html: renderMarkdown(m.content) }} />
                                    ) : (
                                        <div className="chat-bubble chat-typing" aria-label="Typing"><i /><i /><i /></div>
                                    )
                                ) : (
                                    <div className="chat-bubble">{m.content}</div>
                                )}
                            </div>
                        ))
                    )}
                    {error && <p className="chat-error" role="alert">{error}</p>}
                </div>

                <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
                    <textarea
                        ref={inputRef}
                        rows={1}
                        value={input}
                        maxLength={1000}
                        placeholder={t.placeholder}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
                        aria-label="Message"
                    />
                    <button type="submit" className="chat-send" disabled={busy || !input.trim()} aria-label="Send"><Send width={16} height={16} /></button>
                </form>
                <p className="chat-disclaimer">{t.disclaimer}</p>
            </section>
        </div>
    );
}
