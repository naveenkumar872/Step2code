import type { CSSProperties, ReactNode } from 'react';

export type RobotMood = 'idle' | 'wave' | 'think' | 'happy' | 'sad' | 'work' | 'celebrate' | 'talk';

interface RobotProps {
  mood?: RobotMood;
  size?: number;
  className?: string;
}

/**
 * "Bit", the Step2Code robot. Pure SVG + CSS animation, so it costs nothing to load.
 * The mood changes the face and which parts move.
 */
export function Robot({ mood = 'idle', size = 96, className = '' }: RobotProps) {
  const happy = mood === 'happy' || mood === 'celebrate';
  const sad = mood === 'sad';
  return (
    <svg className={`robot robot--${mood} ${className}`} width={size} height={size * 1.15} viewBox="0 0 120 138" role="img" aria-label={`Robot looking ${mood}`}>
      <ellipse className="robot-shadow" cx="60" cy="132" rx="30" ry="5" />
      <g className="robot-body-group">
        {/* antenna */}
        <line x1="60" y1="10" x2="60" y2="24" stroke="var(--gray-400)" strokeWidth="3" strokeLinecap="round" />
        <circle className="robot-bulb" cx="60" cy="9" r="5.5" />
        {/* head */}
        <g className="robot-head">
          <rect x="22" y="22" width="76" height="54" rx="16" fill="var(--brand-600)" />
          <rect x="30" y="30" width="60" height="38" rx="10" fill="#0c1322" />
          <rect x="16" y="40" width="8" height="18" rx="4" fill="var(--brand-700)" />
          <rect x="96" y="40" width="8" height="18" rx="4" fill="var(--brand-700)" />
          {/* eyes */}
          {happy ? (
            <g stroke="#8fe3b4" strokeWidth="3.5" fill="none" strokeLinecap="round">
              <path d="M40 50 q6 -8 12 0" />
              <path d="M68 50 q6 -8 12 0" />
            </g>
          ) : sad ? (
            <g stroke="#fda29b" strokeWidth="3.5" strokeLinecap="round">
              <path d="M41 44 l10 6 M51 44 l-10 6" />
              <path d="M69 44 l10 6 M79 44 l-10 6" />
            </g>
          ) : (
            <g className="robot-eyes" fill="#8fe3b4">
              <ellipse cx="46" cy="48" rx="5.5" ry="6.5" />
              <ellipse cx="74" cy="48" rx="5.5" ry="6.5" />
            </g>
          )}
          {/* mouth */}
          {happy ? (
            <path d="M48 58 q12 10 24 0" stroke="#8fe3b4" strokeWidth="3" fill="none" strokeLinecap="round" />
          ) : sad ? (
            <path d="M50 63 q10 -7 20 0" stroke="#fda29b" strokeWidth="3" fill="none" strokeLinecap="round" />
          ) : mood === 'think' ? (
            <circle cx="66" cy="61" r="2.5" fill="#8fe3b4" />
          ) : (
            <rect className="robot-mouth" x="50" y="58" width="20" height="4" rx="2" fill="#8fe3b4" />
          )}
        </g>
        {/* body */}
        <rect x="34" y="80" width="52" height="38" rx="12" fill="var(--brand-500)" />
        <rect x="46" y="88" width="28" height="14" rx="4" fill="var(--brand-700)" />
        <circle className="robot-chest" cx="53" cy="95" r="3" />
        <circle className="robot-chest robot-chest--2" cx="60" cy="95" r="3" />
        <circle className="robot-chest robot-chest--3" cx="67" cy="95" r="3" />
        {/* arms */}
        <g className="robot-arm robot-arm--left">
          <rect x="18" y="84" width="14" height="30" rx="7" fill="var(--brand-600)" />
          <circle cx="25" cy="116" r="6" fill="var(--gray-300)" />
        </g>
        <g className="robot-arm robot-arm--right">
          <rect x="88" y="84" width="14" height="30" rx="7" fill="var(--brand-600)" />
          <circle cx="95" cy="116" r="6" fill="var(--gray-300)" />
        </g>
        {/* wheels */}
        <rect x="40" y="117" width="14" height="10" rx="4" fill="var(--gray-700)" />
        <rect x="66" y="117" width="14" height="10" rx="4" fill="var(--gray-700)" />
      </g>
      {mood === 'think' && (
        <g className="robot-dots" fill="var(--gray-400)">
          <circle cx="100" cy="18" r="3" />
          <circle cx="108" cy="10" r="3" />
          <circle cx="116" cy="2" r="3" />
        </g>
      )}
      {sad && (
        <text x="100" y="22" className="robot-q" fontSize="22" fontWeight="800" fill="var(--error-600)">
          ?
        </text>
      )}
    </svg>
  );
}

/** Robot with a speech bubble. Used to guide students through a lesson. */
export function RobotSays({ mood = 'talk', children, size = 72 }: { mood?: RobotMood; children: ReactNode; size?: number }) {
  return (
    <div className="robot-says">
      <Robot mood={mood} size={size} />
      <div className="bubble">{children}</div>
    </div>
  );
}

/** A short burst of confetti. Re-mount (change key) to replay. */
export function Confetti({ count = 26 }: { count?: number }) {
  const colors = ['var(--brand-500)', 'var(--success-600)', 'var(--warning-500)', '#f04438', '#7a5af8'];
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2;
        const dist = 60 + ((i * 37) % 70);
        return (
          <i
            key={i}
            style={
              {
                background: colors[i % colors.length],
                '--dx': `${Math.cos(angle) * dist}px`,
                '--dy': `${Math.sin(angle) * dist - 40}px`,
                '--r': `${(i * 47) % 360}deg`,
                animationDelay: `${(i % 5) * 20}ms`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
