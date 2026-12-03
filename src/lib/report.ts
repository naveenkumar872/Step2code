/** Sends errors that happen in a student's browser to the server, so the admin sees them on the System page. */
const seen = new Set<string>();
let sent = 0;

export function reportError(message: string, stack?: string) {
  const key = message.slice(0, 200);
  // at most 5 different errors per page load, never the same one twice
  if (!message || seen.has(key) || sent >= 5) return;
  // ignore noise from browser extensions and harmless browser quirks
  if (/ResizeObserver loop|chrome-extension:|moz-extension:|Script error\.?$/i.test(`${message} ${stack ?? ''}`)) return;
  seen.add(key);
  sent++;
  const body = JSON.stringify({ message: message.slice(0, 500), stack: (stack ?? '').slice(0, 1500), url: location.pathname });
  try {
    void fetch('/api/log/client', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
  } catch {
    /* never let error reporting cause an error */
  }
}

export function installErrorReporter() {
  window.addEventListener('error', (e) => reportError(e.message || String(e.error ?? ''), e.error?.stack));
  window.addEventListener('unhandledrejection', (e) => {
    const r = e.reason as { message?: string; stack?: string; status?: number } | undefined;
    // API answers like "wrong password" are expected, not bugs
    if (r && typeof r.status === 'number' && r.status < 500) return;
    reportError(r?.message ?? String(r), r?.stack);
  });
}
