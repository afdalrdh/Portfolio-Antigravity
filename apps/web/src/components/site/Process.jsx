/** Pick a small line icon for a step from its title (falls back to its position). */
const KINDS = ['kickoff', 'research', 'wireframe', 'design', 'code', 'launch'];
function kindOf(title = '', i) {
    const t = title.toLowerCase();
    if (/kick|call|brief|meet|diskusi|konsultasi/.test(t)) return 'kickoff';
    if (/research|riset|strateg|discover|analys/.test(t)) return 'research';
    if (/wire|sketch|flow|structure/.test(t)) return 'wireframe';
    if (/design|ui|prototype|visual/.test(t)) return 'design';
    if (/develop|build|code|implement/.test(t)) return 'code';
    if (/launch|support|deliver|handoff|go-live|release/.test(t)) return 'launch';
    return KINDS[i % KINDS.length];
}

const PATHS = {
    kickoff: <><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" /><path d="M9 11h6M9 14h4" /></>,
    research: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>,
    wireframe: <><rect x="3.5" y="4" width="17" height="16" rx="2.5" /><path d="M3.5 9h17M9 9v11" /></>,
    design: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.9 1.4-2l-.3-.8c-.4-1.1.4-2.2 1.6-2.2H17a3.5 3.5 0 0 0 3.5-3.5c0-4.7-3.8-8.5-8.5-8.5Z" /><circle cx="8" cy="11" r=".6" /><circle cx="11" cy="7.5" r=".6" /><circle cx="15.5" cy="8.5" r=".6" /></>,
    code: <><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" /></>,
    launch: <><path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9-.8-.8-2.1-.8-2.9-.1Z" /><path d="M12 15 9 12c1.6-4.5 5-8.5 11-9-.5 6-4.5 9.4-9 11Z" /><path d="M9 12H5l2-4h4M12 15v4l4-2v-4" /></>,
};

/**
 * "How I work": a compact numbered grid. When the section scrolls into view, each
 * step's top line fills in and its icon draws itself, one after another.
 */
export default function Process({ steps = [] }) {
    if (!steps.length) return null;
    return (
        <ol className="psteps">
            {steps.map((s, i) => (
                <li key={i} className="pstep" style={{ '--i': i }}>
                    <div className="pstep-top">
                        <span className="pstep-num">{String(i + 1).padStart(2, '0')}</span>
                        <svg className="pstep-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            {PATHS[kindOf(s.title, i)]}
                        </svg>
                    </div>
                    <h3>{s.title}</h3>
                    {s.text && <p>{s.text}</p>}
                </li>
            ))}
        </ol>
    );
}
