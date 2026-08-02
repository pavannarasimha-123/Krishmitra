// Simple, friendly flat-illustration style icons per crop -- deliberately
// hand-drawn shapes rather than photographic stock imagery, per the brief's
// "illustrations over stock photos" guidance.
const PATHS = {
  rice: (
    <>
      <path d="M12 21V9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 9c-3-1-5-4-4-8 4 0 6 3 6 6" fill="currentColor" opacity="0.85" />
      <path d="M12 11c3-1 5-4 4-8-4 0-6 3-6 6" fill="currentColor" opacity="0.6" />
    </>
  ),
  wheat: (
    <>
      <path d="M12 21V6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      {[7, 9.5, 12, 14.5].map((y) => (
        <g key={y}>
          <ellipse cx="9.5" cy={y} rx="2" ry="1.2" fill="currentColor" transform={`rotate(-30 9.5 ${y})`} />
          <ellipse cx="14.5" cy={y} rx="2" ry="1.2" fill="currentColor" transform={`rotate(30 14.5 ${y})`} />
        </g>
      ))}
    </>
  ),
  maize: (
    <>
      <rect x="9" y="6" width="6" height="14" rx="3" fill="currentColor" opacity="0.85" />
      <path d="M12 6V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 4c-2 1-3 3-3 5M15 4c2 1 3 3 3 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  cotton: (
    <>
      <path d="M12 12V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="8" r="4" fill="currentColor" opacity="0.9" />
      <circle cx="8" cy="10" r="2.6" fill="currentColor" opacity="0.6" />
      <circle cx="16" cy="10" r="2.6" fill="currentColor" opacity="0.6" />
    </>
  ),
  sugarcane: (
    <>
      <path d="M9 21V4M15 21V4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M9 8h6M9 12h6M9 16h6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 4c0-1 1-2 1-2M15 4c0-1-1-2-1-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  mungbean: (
    <>
      <path d="M6 14c0-5 4-9 9-9M6 14c3 1 6 0 9-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="8" cy="15" r="1.4" fill="currentColor" />
      <circle cx="11" cy="13" r="1.4" fill="currentColor" />
      <circle cx="14" cy="10" r="1.4" fill="currentColor" />
    </>
  ),
  banana: (
    <path d="M5 16c1 4 6 6 11 3 3-2 4-6 3-9-3 2-5 2-7 1 3 3 2 7-1 8-4 1-6-1-6-3z" fill="currentColor" opacity="0.85" />
  ),
  mango: (
    <>
      <path d="M12 4c-4 2-6 7-4 12 1.5 3.5 6.5 3.5 8 0 2-5 0-10-4-12z" fill="currentColor" opacity="0.85" />
      <path d="M12 4V2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  grapes: (
    <>
      {[[9, 10], [13, 10], [7, 13], [11, 13], [15, 13], [9, 16], [13, 16]].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" fill="currentColor" opacity="0.85" />
      ))}
      <path d="M11 10V5c0-1 1-2 2-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </>
  ),
  coffee: (
    <>
      <circle cx="12" cy="12" r="7" fill="currentColor" opacity="0.85" />
      <path d="M12 6v12" stroke="var(--color-wheat-50)" strokeWidth="1.5" />
    </>
  ),
  coconut: (
    <>
      <circle cx="12" cy="14" r="6" fill="currentColor" opacity="0.85" />
      <path d="M12 8c-2-3-5-4-8-4M12 8c2-3 5-4 8-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  jute: (
    <>
      <path d="M12 21V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 7c-2-2-2-5 0-6 2 1 2 4 0 6zM12 12c2-2 5-2 6 0-1 2-4 2-6 0zM12 12c-2-2-5-2-6 0 1 2 4 2 6 0z" fill="currentColor" opacity="0.75" />
    </>
  ),
};

const DEFAULT = <circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.7" />;

export default function CropIcon({ crop, className = "w-8 h-8" }) {
  return (
    <svg viewBox="0 0 24 24" className={className}>
      {PATHS[crop] || DEFAULT}
    </svg>
  );
}
