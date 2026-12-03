/**
 * Bit, drawn the professional way: a product-style "AI tutor" card instead of a cartoon robot.
 * Used on the home page and the login panel.
 */
export function TutorMark({ size = 36 }: { size?: number }) {
  return (
    <span className="tutor-mark" style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 32 32" width={size * 0.56} height={size * 0.56}>
        <path d="M9 11l5 5-5 5" stroke="#fff" strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 22h7" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" />
      </svg>
    </span>
  );
}

export function TutorCard({ text, context, step, steps, done }: { text: string; context?: string; step?: number; steps?: number; done?: boolean }) {
  return (
    <div className={`tutor ${done ? 'done' : ''}`} role="status" aria-live="polite">
      <TutorMark />
      <div className="tutor-body">
        <div className="tutor-top">
          <b>Bit</b>
          <span className="tutor-tag">AI tutor</span>
          {context && <span className="tutor-ctx">{context}</span>}
          {steps !== undefined && step !== undefined && (
            <span className="tutor-dots" aria-label={`Step ${step + 1} of ${steps}`}>
              {Array.from({ length: steps }, (_, i) => (
                <i key={i} className={i <= step ? 'on' : ''} />
              ))}
            </span>
          )}
        </div>
        <p key={text}>{text}</p>
      </div>
    </div>
  );
}
