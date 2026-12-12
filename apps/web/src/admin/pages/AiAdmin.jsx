import { useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../../lib/api';
import { Badge, Button, Card, ErrorBox, Field, Grid, Input, ListEditor, Loading, PageHeader, SaveBar, Select, Textarea, Toggle, setIn, useEditable, useSaveShortcut, useToast } from '../ui';

const parse = (s, fallback) => {
    if (Array.isArray(s)) return s;
    try { return JSON.parse(s || ''); } catch { return fallback; }
};

async function extractText(file) {
    if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
        const pdfjs = await import('pdfjs-dist');
        const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = worker;
        const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
        let text = '';
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            text += content.items.map((it) => it.str).join(' ') + '\n';
        }
        return text.trim();
    }
    return (await file.text()).trim();
}

function SettingsTab() {
    const toast = useToast();
    const [saving, setSaving] = useState(false);
    const [showKey, setShowKey] = useState(false);
    const fileRef = useRef(null);
    const [importTarget, setImportTarget] = useState('knowledgeBase');
    const { data, setData, dirty, error, reload, markSaved } = useEditable(async () => {
        const s = await adminApi.getAiChat();
        return { ...s, groqModels: parse(s.groqModels, []).join('\n'), suggestions: parse(s.suggestions, []) };
    });
    const set = (k, v) => setData((d) => setIn(d, k, v));

    const save = async () => {
        setSaving(true);
        try {
            const payload = { ...data, groqModels: data.groqModels.split('\n').map((m) => m.trim()).filter(Boolean), temperature: Number(data.temperature) || 0.7, maxTokens: Number(data.maxTokens) || 1024 };
            const s = await adminApi.updateAiChat(payload);
            markSaved({ ...s, groqModels: parse(s.groqModels, []).join('\n'), suggestions: parse(s.suggestions, []) });
            toast('Bodal AI settings saved');
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };
    useSaveShortcut(save, dirty);

    const onFile = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const text = await extractText(file);
            set(importTarget, [data[importTarget], text].filter(Boolean).join('\n\n'));
            toast(`Imported ${file.name}`);
        } catch (err) {
            toast(`Could not read file: ${err.message}`, 'error');
        } finally {
            e.target.value = '';
        }
    };

    if (error) return <ErrorBox error={error} onRetry={reload} />;
    if (!data) return <Loading />;

    return (
        <div className="stack">
            <Card>
                <Toggle checked={data.isEnabled} onChange={(v) => set('isEnabled', v)} label="Bodal AI is on" description="Shows the “Ask Bodal AI” button on every page." />
            </Card>

            <Card title="Appearance">
                <Grid>
                    <Field label="Assistant name"><Input value={data.assistantName} onChange={(v) => set('assistantName', v)} /></Field>
                    <Field label="Avatar URL" hint="Image or .lottie animation URL."><Input value={data.assistantAvatarUrl} onChange={(v) => set('assistantAvatarUrl', v)} /></Field>
                    <Field label="Welcome heading"><Input value={data.welcomeSubtitle} onChange={(v) => set('welcomeSubtitle', v)} /></Field>
                    <Field label="Welcome text"><Input value={data.welcomeTitle} onChange={(v) => set('welcomeTitle', v)} /></Field>
                </Grid>
            </Card>

            <Card title="Suggested questions" description="Buttons shown before the first message, in English and Indonesian (follows the EN/ID switch in the chat).">
                <ListEditor
                    items={data.suggestions}
                    onChange={(v) => set('suggestions', v)}
                    newItem={{ icon: '💬', label: '', prompt: '', labelId: '', promptId: '' }}
                    addLabel="Add suggestion"
                    itemTitle={(s) => `${s.icon || ''} ${s.label}${s.labelId ? ` / ${s.labelId}` : ''}`}
                    renderItem={(s, update) => (
                        <div className="stack stack--sm">
                            <div className="suggest-row">
                                <Field label="Icon"><Input value={s.icon} onChange={(v) => update({ ...s, icon: v })} maxLength={4} /></Field>
                                <Field label="Label (EN)"><Input value={s.label} onChange={(v) => update({ ...s, label: v })} /></Field>
                                <Field label="Question sent (EN)"><Input value={s.prompt} onChange={(v) => update({ ...s, prompt: v })} /></Field>
                            </div>
                            <div className="suggest-row">
                                <span />
                                <Field label="Label (ID)"><Input value={s.labelId} onChange={(v) => update({ ...s, labelId: v })} /></Field>
                                <Field label="Question sent (ID)"><Input value={s.promptId} onChange={(v) => update({ ...s, promptId: v })} /></Field>
                            </div>
                        </div>
                    )}
                />
            </Card>

            <Card title="Persona" description="How Bodal talks. Your projects, experience, education and contact details are added automatically from the CMS.">
                <Grid>
                    <Field label="English" full><Textarea rows={6} value={data.personaPrompt} onChange={(v) => set('personaPrompt', v)} /></Field>
                    <Field label="Bahasa Indonesia" full><Textarea rows={6} value={data.personaPromptId} onChange={(v) => set('personaPromptId', v)} /></Field>
                </Grid>
            </Card>

            <Card
                title="Extra knowledge"
                description="Anything not on the site that Bodal should know (e.g. your CV text, working style, tools)."
                actions={
                    <div className="inline">
                        <Select value={importTarget} onChange={setImportTarget} options={[{ value: 'knowledgeBase', label: 'Into English' }, { value: 'knowledgeBaseId', label: 'Into Indonesian' }]} />
                        <Button size="sm" onClick={() => fileRef.current?.click()}>Import PDF / TXT</Button>
                        <input ref={fileRef} type="file" accept=".pdf,.txt,.md" hidden onChange={onFile} />
                    </div>
                }
            >
                <Grid>
                    <Field label="English" full><Textarea rows={8} value={data.knowledgeBase} onChange={(v) => set('knowledgeBase', v)} /></Field>
                    <Field label="Bahasa Indonesia" full><Textarea rows={8} value={data.knowledgeBaseId} onChange={(v) => set('knowledgeBaseId', v)} /></Field>
                </Grid>
            </Card>

            <Card title="Model (advanced)">
                <Grid>
                    <Field label="Groq API key" hint="Leave as is unless you rotate the key.">
                        <div className="inline">
                            <Input type={showKey ? 'text' : 'password'} value={data.groqApiKey} onChange={(v) => set('groqApiKey', v)} autoComplete="off" />
                            <Button size="sm" variant="ghost" onClick={() => setShowKey((s) => !s)}>{showKey ? 'Hide' : 'Show'}</Button>
                        </div>
                    </Field>
                    <Field label="Models (one per line, tried in order)"><Textarea rows={3} value={data.groqModels} onChange={(v) => set('groqModels', v)} /></Field>
                    <Field label="Temperature" hint="0 = precise, 1 = creative. 0.5–0.7 recommended."><Input type="number" step="0.1" min="0" max="1.5" value={data.temperature} onChange={(v) => set('temperature', v)} /></Field>
                    <Field label="Max answer length (tokens)"><Input type="number" min="128" max="4096" value={data.maxTokens} onChange={(v) => set('maxTokens', v)} /></Field>
                </Grid>
            </Card>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={reload} />
        </div>
    );
}

function groupSessions(logs, range) {
    const now = new Date();
    const start = { today: new Date(now.getFullYear(), now.getMonth(), now.getDate()), week: new Date(now - 7 * 864e5), month: new Date(now - 30 * 864e5), all: new Date(0) }[range];
    const filtered = logs.filter((l) => new Date(l.createdAt) >= start);
    const map = new Map();
    for (const l of [...filtered].reverse()) {
        const key = l.visitorId || l.sessionId || `single-${l.id}`;
        if (!map.has(key)) map.set(key, { id: key, deleteId: l.visitorId || l.sessionId, location: l.location, start: l.createdAt, end: l.createdAt, logs: [], chats: new Set() });
        const s = map.get(key);
        s.logs.push(l);
        s.chats.add(l.sessionId || l.id);
        s.end = l.createdAt;
        if (l.location && l.location !== 'Unknown') s.location = l.location;
    }
    return [...map.values()].reverse();
}

function LogsTab() {
    const toast = useToast();
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);
    const [range, setRange] = useState('week');
    const [open, setOpen] = useState({});
    const [selected, setSelected] = useState([]);
    const load = () => adminApi.getAiChatLogs().then(setData).catch(setError);
    useEffect(() => { load(); }, []);
    const sessions = useMemo(() => (data ? groupSessions(data.logs, range) : []), [data, range]);

    const removeSessions = async (ids) => {
        if (!ids.length || !window.confirm(`Delete all chats from ${ids.length} visitor(s)?`)) return;
        try {
            await adminApi.deleteAiChatVisitorsBulk(ids);
            setSelected([]);
            toast('Deleted');
            load();
        } catch (e) {
            toast(e.message, 'error');
        }
    };

    if (error) return <ErrorBox error={error} onRetry={load} />;
    if (!data) return <Loading />;
    const st = data.stats || {};

    return (
        <div className="stack">
            <div className="stats">
                <div className="stat"><span className="stat-label">Visitors today</span><span className="stat-value">{st.todayChats || 0}</span></div>
                <div className="stat"><span className="stat-label">Last 7 days</span><span className="stat-value">{st.weekChats || 0}</span></div>
                <div className="stat"><span className="stat-label">Last 30 days</span><span className="stat-value">{st.monthChats || 0}</span></div>
                <div className="stat"><span className="stat-label">All time</span><span className="stat-value">{st.totalChats || 0}</span></div>
            </div>
            <Card
                title={`Visitors (${sessions.length})`}
                description="One row per visitor; all their chats (even after “New chat”) are grouped together. Shows the latest 500 messages."
                actions={
                    <div className="inline">
                        <Select value={range} onChange={setRange} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'Last 7 days' }, { value: 'month', label: 'Last 30 days' }, { value: 'all', label: 'All' }]} />
                        {selected.length > 0 && <Button size="sm" variant="danger" onClick={() => removeSessions(selected)}>Delete {selected.length}</Button>}
                    </div>
                }
            >
                {sessions.length === 0 ? <p className="muted small">No conversations in this period.</p> : (
                    <div className="sessions">
                        {sessions.map((s) => (
                            <div key={s.id} className={`session${open[s.id] ? ' is-open' : ''}`}>
                                <div className="session-head">
                                    {s.deleteId && (
                                        <input type="checkbox" checked={selected.includes(s.deleteId)} onChange={(e) => setSelected((x) => (e.target.checked ? [...x, s.deleteId] : x.filter((i) => i !== s.deleteId)))} aria-label="Select visitor" />
                                    )}
                                    <button type="button" className="session-title" onClick={() => setOpen((o) => ({ ...o, [s.id]: !o[s.id] }))}>
                                        <strong>{s.logs[0].prompt}</strong>
                                        <span>{s.location || 'Unknown'} · last {new Date(s.end).toLocaleString()} · <Badge>{s.chats.size} chat{s.chats.size > 1 ? 's' : ''}</Badge> <Badge>{s.logs.length} msg</Badge></span>
                                    </button>
                                    {s.deleteId && <button type="button" className="iconbtn iconbtn--danger" onClick={() => removeSessions([s.deleteId])} aria-label="Delete">×</button>}
                                </div>
                                {open[s.id] && (
                                    <div className="session-body">
                                        {s.logs.map((l) => (
                                            <div key={l.id} className="qa">
                                                <p className="qa-q">{l.prompt}</p>
                                                <p className="qa-a">{l.response}</p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}

export default function AiAdmin() {
    const [tab, setTab] = useState('settings');
    return (
        <>
            <PageHeader title="Bodal AI" description="Your portfolio assistant: settings and what visitors ask." />
            <div className="filter-tabs">
                <button type="button" className={tab === 'settings' ? 'is-active' : ''} onClick={() => setTab('settings')}>Settings</button>
                <button type="button" className={tab === 'logs' ? 'is-active' : ''} onClick={() => setTab('logs')}>Visitors & chats</button>
            </div>
            {tab === 'settings' ? <SettingsTab /> : <LogsTab />}
        </>
    );
}
