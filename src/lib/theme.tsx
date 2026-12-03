import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type Theme = 'light' | 'dark';
const KEY = 's2c-theme';

function systemTheme(): Theme {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

/** The saved choice, or the computer's own setting when nothing was chosen. */
export function currentTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    /* private mode */
  }
  return systemTheme();
}

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
  window.dispatchEvent(new CustomEvent('s2c-theme', { detail: t }));
}

/** Called once in main.tsx, before the first paint. */
export function initTheme() {
  apply(currentTheme());
  try {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (!localStorage.getItem(KEY)) apply(systemTheme());
    });
  } catch {
    /* old browser */
  }
}

export function setTheme(t: Theme) {
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* private mode */
  }
  const root = document.documentElement;
  root.classList.add('theme-anim');
  apply(t);
  window.setTimeout(() => root.classList.remove('theme-anim'), 350);
}

export function useTheme(): [Theme, (t: Theme) => void] {
  const [t, setT] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || currentTheme());
  useEffect(() => {
    const on = (e: Event) => setT((e as CustomEvent<Theme>).detail);
    window.addEventListener('s2c-theme', on);
    return () => window.removeEventListener('s2c-theme', on);
  }, []);
  return [t, setTheme];
}

/** Sun / moon button that switches between light and dark. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [t, set] = useTheme();
  const dark = t === 'dark';
  return (
    <button type="button" className={`theme-toggle ${className}`} onClick={() => set(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} title={dark ? 'Light theme' : 'Dark theme'}>
      <span className={`theme-toggle-icon ${dark ? 'is-dark' : ''}`}>
        <Sun className="sun" />
        <Moon className="moon" />
      </span>
    </button>
  );
}
