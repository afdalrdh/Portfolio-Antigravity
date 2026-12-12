import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { Card, ErrorBox, Field, Grid, Input, ListEditor, Loading, PageHeader, SaveBar, Select, Textarea, setIn, useEditable, useSaveShortcut, useToast } from '../ui';

const TYPES = ['Full-time', 'Contract', 'Freelance', 'Internship', 'Part-time', 'Volunteer'];

export default function AboutAdmin() {
    const toast = useToast();
    const [saving, setSaving] = useState(false);
    const { data, setData, dirty, error, reload, markSaved } = useEditable(async () => {
        const d = await adminApi.getAbout();
        return {
            bio: d.page?.bio || '',
            skills: (d.tools || []).map((t) => t.name).join(', '),
            toolsRaw: d.tools || [],
            experiences: (d.experiences || []).map((e) => ({ ...e, description: e.description || '' })),
            education: d.education || [],
            certifications: (d.certifications || []).map((c) => ({ ...c, credentialUrl: c.credentialUrl || '' })),
        };
    });
    const set = (path, v) => setData((d) => setIn(d, path, v));

    const save = async () => {
        setSaving(true);
        try {
            const icons = Object.fromEntries((data.toolsRaw || []).map((t) => [t.name.toLowerCase(), t.iconCode]));
            const tools = data.skills.split(',').map((s) => s.trim()).filter(Boolean).map((name) => ({ name, iconCode: icons[name.toLowerCase()] || '' }));
            const d = await adminApi.updateAbout({ bio: data.bio, tools, experiences: data.experiences, education: data.education, certifications: data.certifications });
            markSaved({
                bio: d.page?.bio || '',
                skills: (d.tools || []).map((t) => t.name).join(', '),
                toolsRaw: d.tools || [],
                experiences: (d.experiences || []).map((e) => ({ ...e, description: e.description || '' })),
                education: d.education || [],
                certifications: (d.certifications || []).map((c) => ({ ...c, credentialUrl: c.credentialUrl || '' })),
            });
            toast('About page saved');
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
            <PageHeader title="About" description="Short bio, skills, experience, education and certifications." actions={<a className="abtn abtn--ghost" href="/about" target="_blank" rel="noreferrer">View page ↗</a>} />
            <div className="stack">
                <Card title="Bio" description="Keep it short: 2–3 paragraphs. The first paragraph is highlighted. Blank line = new paragraph.">
                    <Textarea rows={9} value={data.bio} onChange={(v) => set('bio', v)} />
                    <p className="field-hint">{data.bio.split(/\s+/).filter(Boolean).length} words · recruiters skim, aim for under 120.</p>
                </Card>

                <Card title="Skills & tools" description="Comma separated. Shown as small tags.">
                    <Input value={data.skills} onChange={(v) => set('skills', v)} placeholder="Figma, Design Systems, Prototyping, React" />
                </Card>

                <Card title="Work experience" description="Each row expands on the site to show the details. Newest first.">
                    <ListEditor
                        items={data.experiences}
                        onChange={(v) => set('experiences', v)}
                        newItem={{ company: '', title: '', contractType: 'Full-time', dateStart: '', dateEnd: 'Present', description: '' }}
                        addLabel="Add experience"
                        itemTitle={(e) => [e.company, e.title].filter(Boolean).join(' — ')}
                        renderItem={(e, update) => (
                            <Grid>
                                <Field label="Company"><Input value={e.company} onChange={(v) => update({ ...e, company: v })} /></Field>
                                <Field label="Role"><Input value={e.title} onChange={(v) => update({ ...e, title: v })} /></Field>
                                <Field label="Type"><Select value={e.contractType} onChange={(v) => update({ ...e, contractType: v })} options={TYPES.includes(e.contractType) ? TYPES : [e.contractType || '', ...TYPES]} /></Field>
                                <Grid>
                                    <Field label="Start"><Input value={e.dateStart} onChange={(v) => update({ ...e, dateStart: v })} placeholder="Jan 2024" /></Field>
                                    <Field label="End"><Input value={e.dateEnd} onChange={(v) => update({ ...e, dateEnd: v })} placeholder="Present" /></Field>
                                </Grid>
                                <Field label="What you did" full hint="1–3 short sentences: scope, impact, tools.">
                                    <Textarea rows={3} value={e.description} onChange={(v) => update({ ...e, description: v })} />
                                </Field>
                            </Grid>
                        )}
                    />
                </Card>

                <Card title="Education">
                    <ListEditor
                        items={data.education}
                        onChange={(v) => set('education', v)}
                        newItem={{ school: '', degree: '', dateStart: '', dateEnd: '', description: '' }}
                        addLabel="Add education"
                        itemTitle={(e) => [e.school, e.degree].filter(Boolean).join(' — ')}
                        renderItem={(e, update) => (
                            <Grid>
                                <Field label="School"><Input value={e.school} onChange={(v) => update({ ...e, school: v })} /></Field>
                                <Field label="Degree / major"><Input value={e.degree} onChange={(v) => update({ ...e, degree: v })} placeholder="D4 Informatics Engineering" /></Field>
                                <Field label="Start year"><Input value={e.dateStart} onChange={(v) => update({ ...e, dateStart: v })} /></Field>
                                <Field label="End year"><Input value={e.dateEnd} onChange={(v) => update({ ...e, dateEnd: v })} /></Field>
                                <Field label="Notes" full><Textarea rows={2} value={e.description} onChange={(v) => update({ ...e, description: v })} /></Field>
                            </Grid>
                        )}
                    />
                </Card>

                <Card title="Licenses & certifications">
                    <ListEditor
                        items={data.certifications}
                        onChange={(v) => set('certifications', v)}
                        newItem={{ title: '', issuer: '', dateStart: '', credentialUrl: '' }}
                        addLabel="Add certification"
                        itemTitle={(c) => [c.title, c.issuer].filter(Boolean).join(' — ')}
                        renderItem={(c, update) => (
                            <Grid>
                                <Field label="Name"><Input value={c.title} onChange={(v) => update({ ...c, title: v })} /></Field>
                                <Field label="Issuer"><Input value={c.issuer} onChange={(v) => update({ ...c, issuer: v })} /></Field>
                                <Field label="Issued"><Input value={c.dateStart} onChange={(v) => update({ ...c, dateStart: v })} placeholder="Jul 2024" /></Field>
                                <Field label="Credential URL"><Input value={c.credentialUrl} onChange={(v) => update({ ...c, credentialUrl: v })} placeholder="https://" /></Field>
                            </Grid>
                        )}
                    />
                </Card>
            </div>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={reload} />
        </>
    );
}
