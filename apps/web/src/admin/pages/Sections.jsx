import { useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../lib/api';
import { Card, ErrorBox, Field, Grid, Input, ListEditor, Loading, PageHeader, SaveBar, Textarea, Toggle, setIn, useEditable, useSaveShortcut, useToast } from '../ui';

/** Home page sections below "Selected work": Craft bento, How I work, and the intro animation. */
export default function Sections() {
    const toast = useToast();
    const [saving, setSaving] = useState(false);
    const { data, setData, dirty, error, reload, markSaved } = useEditable(async () => (await adminApi.getSettings()).settings);
    const set = (path, v) => setData((d) => setIn(d, path, v));

    const save = async () => {
        setSaving(true);
        try {
            const res = await adminApi.updateSettings({ settings: { craftSection: data.craftSection, process: data.process, intro: data.intro } });
            markSaved(res.settings);
            toast('Sections saved');
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };
    useSaveShortcut(save, dirty);

    if (error) return <ErrorBox error={error} onRetry={reload} />;
    if (!data) return <Loading />;

    return (
        <>
            <PageHeader title="Home sections" description="Texts for the sections under “Selected work”, and the intro animation." actions={<a className="abtn abtn--ghost" href="/" target="_blank" rel="noreferrer">View home ↗</a>} />
            <div className="stack">
                <Card title="Explore my craft" description="The bento cards come from your Craft categories (first three, in order). Card titles and descriptions are edited in Craft → Manage categories.">
                    <Grid>
                        <Field label="Section title"><Input value={data.craftSection?.title} onChange={(v) => set('craftSection.title', v)} /></Field>
                        <Field label="Subtitle"><Input value={data.craftSection?.subtitle} onChange={(v) => set('craftSection.subtitle', v)} /></Field>
                    </Grid>
                    <Link to="/admin/craft" className="abtn abtn--secondary abtn--sm" style={{ alignSelf: 'flex-start' }}>Manage categories →</Link>
                </Card>

                <Card title="How I work" description="Your process from kick-off to launch. Keep each step to one or two sentences.">
                    <Grid>
                        <Field label="Section title"><Input value={data.process?.title} onChange={(v) => set('process.title', v)} /></Field>
                        <Field label="Subtitle"><Input value={data.process?.subtitle} onChange={(v) => set('process.subtitle', v)} /></Field>
                    </Grid>
                    <ListEditor
                        items={data.process?.steps || []}
                        onChange={(v) => set('process.steps', v)}
                        newItem={{ title: '', text: '' }}
                        addLabel="Add step"
                        itemTitle={(s) => s.title}
                        renderItem={(s, update) => (
                            <div className="stack stack--sm">
                                <Field label="Step title"><Input value={s.title} onChange={(v) => update({ ...s, title: v })} /></Field>
                                <Field label="Description"><Textarea rows={2} value={s.text} onChange={(v) => update({ ...s, text: v })} /></Field>
                            </div>
                        )}
                    />
                </Card>

                <Card title="Intro animation" description="The full-screen wordmark shown once per visit while the site loads.">
                    <Toggle checked={data.intro?.enabled !== false} onChange={(v) => set('intro.enabled', v)} label="Show intro" description="Plays once per browser session (about 1.3 seconds). Visitors who turn off animations see a simple fade instead." />
                    <Field label="Wordmark text"><Input value={data.intro?.text} onChange={(v) => set('intro.text', v)} maxLength={14} /></Field>
                </Card>
            </div>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={reload} />
        </>
    );
}
