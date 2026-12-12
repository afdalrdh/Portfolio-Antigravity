import { useEffect, useRef, useState } from 'react';

// Unsigned uploads to the existing Cloudinary preset.
const CLOUD = { cloudName: 'dd6rhidl4', uploadPreset: 'portfolio_uploads' };

let scriptPromise = null;
function loadScript() {
    if (window.cloudinary) return Promise.resolve();
    if (!scriptPromise) {
        scriptPromise = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://upload-widget.cloudinary.com/global/all.js';
            s.async = true;
            s.onload = resolve;
            s.onerror = reject;
            document.body.appendChild(s);
        });
    }
    return scriptPromise;
}

export default function CloudinaryUploadWidget({ onUploadSuccess, buttonText = 'Upload', className = 'abtn abtn--secondary abtn--sm', multiple = false }) {
    const cb = useRef(onUploadSuccess);
    const [busy, setBusy] = useState(false);
    useEffect(() => { cb.current = onUploadSuccess; }, [onUploadSuccess]);

    const open = async () => {
        setBusy(true);
        try {
            await loadScript();
            const widget = window.cloudinary.createUploadWidget(
                { ...CLOUD, sources: ['local', 'url', 'google_drive'], multiple, clientAllowedFormats: ['image', 'gif', 'webp', 'png', 'jpg', 'jpeg', 'mp4'], maxFileSize: 15000000, theme: 'minimal' },
                (error, result) => {
                    if (!error && result?.event === 'success') cb.current?.(result.info.secure_url);
                }
            );
            widget.open();
        } catch {
            alert('Could not load the Cloudinary uploader. Check your connection.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <button type="button" className={className} onClick={open} disabled={busy}>
            {busy ? 'Loading…' : buttonText}
        </button>
    );
}
