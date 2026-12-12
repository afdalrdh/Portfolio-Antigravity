import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { Card, ErrorBox, Field, Grid, ImageField, Input, ListEditor, Loading, PageHeader, SaveBar, Select, Textarea, setIn, useEditable, useSaveShortcut, useToast } from '../ui';

const SOCIALS = ['Instagram', 'LinkedIn', 'Dribbble', 'Behance', 'GitHub', 'X', 'Threads', 'YouTube', 'TikTok', 'Medium', 'Resume', 'Website'];
const normalize = (name = '') => {
    const n = name.replace(/^(Fa6|Fa|Si|Fi|Reg)+/g, '').toLowerCase();
    if (n.includes('file') || n.includes('cv')) return 'Resume';
    return SOCIALS.find((s) => s.toLowerCase() === n) || (n ? n[0].toUpperCase() + n.slice(1) : 'Website');
};

export default function HomeProfile() {
    const toast = useToast();
    const [saving, setSaving] = useState(false);
    const { data, setData, dirty, error, reload, markSaved } = useEditable(async () => {
        const [home, s] = await Promise.all([adminApi.getHome(), adminApi.getSettings()]);
        return {
            page: home.page,
            socialLinks: home.socialLinks.map((l) => ({ name: normalize(l.name), url: l.url })),
            settings: s.settings,
        };
    });

    const set = (path, v) => setData((d) => setIn(d, path, v));

    const save = async () => {
        setSaving(true);
        try {
            const { settings } = data;
            const [home, s] = await Promise.all([
                adminApi.updateHome({ ...data.page, socialLinks: data.socialLinks }),
                adminApi.updateSettings({ settings: { resumeUrl: settings.resumeUrl, workSectionTitle: settings.workSectionTitle, workSectionSubtitle: settings.workSectionSubtitle, jobTitle: settings.jobTitle } }),
            ]);
            markSaved({ page: home.page, socialLinks: home.socialLinks.map((l) => ({ name: normalize(l.name), url: l.url })), settings: s.settings });
            toast('Home & profile saved');
        } catch (e) {
            toast(e.message, 'error');
        } finally {
            setSaving(false);
        }
    };
    useSaveShortcut(save, dirty);

    if (error) return <ErrorBox error={error} onRetry={reload} />;
    if (!data) return <Loading />;
    const s = data.settings;

    return (
        <>
            <PageHeader title="Home & profile" description="The first thing recruiters see: your photo, headline, highlights and links." />
            <div className="stack">
                <Card title="Profile">
                    <Grid>
                        <Field label="Profile photo" hint="Square image, at least 200×200.">
                            <ImageField value={data.page.profileImageUrl} onChange={(v) => set('page.profileImageUrl', v)} aspect="1 / 1" compact />
                        </Field>
                        <div className="stack stack--sm">
                            <Field label="Job title" hint="Used in SEO and by Bodal AI.">
                                <Input value={s.jobTitle} onChange={(v) => set('settings.jobTitle', v)} />
                            </Field>
                        </div>
                    </Grid>
                </Card>

                <Card title="Headline" description="One or two sentences. Wrap words in <strong>…</strong> to make them dark and bold.">
                    <Field>
                        <Textarea rows={3} value={data.page.heroHeadline} onChange={(v) => set('page.heroHeadline', v)} />
                    </Field>
                    <Field label="Contact button label" hint="Short, e.g. “Contact me” or “Let’s talk”. The button opens WhatsApp (number in Settings).">
                        <Input value={data.page.ctaText} onChange={(v) => set('page.ctaText', v)} maxLength={27} />
                    </Field>
                </Card>

                <Card title="Links" description="Shown under the headline and in the footer.">
                    <Field label="Resume / CV link" hint="Google Drive or PDF link. Leave empty to use a “Resume” item from the list below.">
                        <Input value={s.resumeUrl} onChange={(v) => set('settings.resumeUrl', v)} placeholder="https://drive.google.com/…" />
                    </Field>
                    <ListEditor
                        items={data.socialLinks}
                        onChange={(v) => set('socialLinks', v)}
                        newItem={{ name: 'LinkedIn', url: '' }}
                        addLabel="Add link"
                        collapsible={false}
                        itemTitle={(x) => x.name}
                        renderItem={(x, update) => (
                            <Grid>
                                <Field label="Platform"><Select value={x.name} onChange={(v) => update({ ...x, name: v })} options={SOCIALS.includes(x.name) ? SOCIALS : [x.name, ...SOCIALS]} /></Field>
                                <Field label="URL"><Input value={x.url} onChange={(v) => update({ ...x, url: v })} placeholder="https://" /></Field>
                            </Grid>
                        )}
                    />
                </Card>

                <Card title="Sections">
                    <Field label="Work section title"><Input value={s.workSectionTitle} onChange={(v) => set('settings.workSectionTitle', v)} /></Field>
                    <Field label="Work section description"><Textarea rows={2} value={s.workSectionSubtitle} onChange={(v) => set('settings.workSectionSubtitle', v)} /></Field>
                    <p className="muted small">“Explore my craft”, “How I work” and the intro animation are in <a href="/admin/sections">Home sections</a>.</p>
                </Card>
            </div>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={reload} />
        </>
    );
}
