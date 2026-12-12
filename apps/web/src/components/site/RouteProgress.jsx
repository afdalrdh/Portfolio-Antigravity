import { useEffect, useRef, useState } from 'react';
import { onWaitingChange } from '../../lib/data';

/**
 * Thin bar at the top of the window while a page is fetching its content
 * (only after a short delay, so fast loads show nothing at all).
 */
export default function RouteProgress() {
    const [state, setState] = useState('idle'); // idle | loading | done
    const timer = useRef(0);

    useEffect(() => onWaitingChange((n) => {
        clearTimeout(timer.current);
        if (n > 0) {
            timer.current = setTimeout(() => setState('loading'), 120);
        } else {
            setState((s) => (s === 'loading' ? 'done' : 'idle'));
            timer.current = setTimeout(() => setState('idle'), 500);
        }
    }), []);

    if (state === 'idle') return null;
    return <div className={`route-progress is-${state}`} role="progressbar" aria-label="Loading page" aria-busy={state === 'loading'} />;
}
