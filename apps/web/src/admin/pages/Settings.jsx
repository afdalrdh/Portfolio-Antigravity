import { useState } from 'react';
import { adminApi } from '../../lib/api';
import { Card, ErrorBox, Field, Grid, ImageField, Input, Loading, PageHeader, SaveBar, Textarea, setIn, useEditable, useSaveShortcut, useToast } from '../ui';

export default function Settings() {
    const toast = useToast();
    const [saving, setSaving] = useState(false);
    const { data, setData, dirty, error, reload, markSaved } = useEditable(() => adminApi.getSettings());
    const set = (path, v) => setData((d) => setIn(d, path, v));

    const save = async () => {
        setSaving(true);
        try {
            const res = await adminApi.updateSettings(data);
            markSaved(res);
            toast('Settings saved');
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
    const c = data.contact;
    const wa = (c.whatsappNumber || '').replace(/[^\d]/g, '');
    const descLen = (s.siteDescription || '').length;

    return (
        <>
            <PageHeader title="Settings & SEO" description="Contact details, search engine appearance and page texts." />
            <div className="stack">
                <Card title="Contact" description="Used by every “Contact me” / WhatsApp / Email button and by Bodal AI.">
                    <Grid>
                        <Field label="WhatsApp number" hint={wa ? `Opens wa.me/${wa}` : 'Country code, no + or spaces. Example: 6287777299033'}>
                            <Input value={c.whatsappNumber} onChange={(v) => set('contact.whatsappNumber', v)} inputMode="numeric" />
                        </Field>
                        <Field label="Email"><Input type="email" value={c.email} onChange={(v) => set('contact.email', v)} /></Field>
                        <Field label="Phone (display)"><Input value={c.phone} onChange={(v) => set('contact.phone', v)} /></Field>
                        <Field label="Location"><Input value={c.location} onChange={(v) => set('contact.location', v)} /></Field>
                        <Field label="WhatsApp opening message" full hint="Pre-filled text when someone taps the WhatsApp button.">
                            <Textarea rows={2} value={c.defaultMessage} onChange={(v) => set('contact.defaultMessage', v)} />
                        </Field>
                    </Grid>
                </Card>

                <Card title="Search & sharing (SEO)" description="How the site appears on Google, LinkedIn and WhatsApp previews.">
                    <div className="seo-preview" aria-hidden="true">
                        <span className="seo-url">{(s.siteUrl || '').replace(/^https?:\/\//, '')}</span>
                        <span className="seo-title">{s.siteTitle}</span>
                        <span className="seo-desc">{(s.siteDescription || '').slice(0, 160)}</span>
                    </div>
                    <Grid>
                        <Field label="Your name"><Input value={s.siteName} onChange={(v) => set('settings.siteName', v)} /></Field>
                        <Field label="Site URL"><Input value={s.siteUrl} onChange={(v) => set('settings.siteUrl', v)} /></Field>
                        <Field label="Home page title" full hint="50–60 characters works best."><Input value={s.siteTitle} onChange={(v) => set('settings.siteTitle', v)} /></Field>
                        <Field label="Meta description" full hint={`${descLen}/160 characters`}>
                            <Textarea rows={3} value={s.siteDescription} onChange={(v) => set('settings.siteDescription', v)} />
                        </Field>
                        <Field label="Share image (Open Graph)" full hint="1200×630 recommended. Falls back to your profile photo.">
                            <ImageField value={s.ogImageUrl} onChange={(v) => set('settings.ogImageUrl', v)} aspect="1200 / 630" />
                        </Field>
                    </Grid>
                </Card>

                <Card title="Craft page">
                    <Field label="Intro text under the Craft title"><Textarea rows={2} value={s.craftIntro} onChange={(v) => set('settings.craftIntro', v)} /></Field>
                </Card>

                <Card title="Call to action & footer">
                    <Grid>
                        <Field label="CTA badge" hint="Small status pill above the title, e.g. “Available for new projects”." full><Input value={s.ctaBadge} onChange={(v) => set('settings.ctaBadge', v)} placeholder="Available for new projects" /></Field>
                        <Field label="CTA title" full><Input value={s.aboutCtaTitle} onChange={(v) => set('settings.aboutCtaTitle', v)} /></Field>
                        <Field label="CTA text" full><Textarea rows={2} value={s.aboutCtaText} onChange={(v) => set('settings.aboutCtaText', v)} /></Field>
                        <Field label="Footer note" full><Input value={s.footerNote} onChange={(v) => set('settings.footerNote', v)} /></Field>
                    </Grid>
                </Card>
            </div>
            <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={reload} />
        </>
    );
}
