export function Logo({ className = 'brand' }: { className?: string }) {
  return (
    <span className={className}>
      <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill="var(--brand-600)" />
        <path d="M9 11l5 5-5 5" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M16 22h7" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      Step2Code
    </span>
  );
}
