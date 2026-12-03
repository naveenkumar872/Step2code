/**
 * Loads Pyodide (CPython compiled to WebAssembly) on demand so students can
 * run real Python in the browser with no server.
 */
const PYODIDE_VERSION = '0.26.2';
const BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

interface PyodideApi {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (opts: { batched: (s: string) => void }) => void;
  setStderr: (opts: { batched: (s: string) => void }) => void;
}

declare global {
  interface Window {
    loadPyodide?: (opts: { indexURL: string }) => Promise<PyodideApi>;
  }
}

let loading: Promise<PyodideApi> | null = null;

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not download the Python engine. Check your internet connection.'));
    document.head.appendChild(s);
  });
}

export function getPython(): Promise<PyodideApi> {
  if (!loading) {
    loading = (async () => {
      if (!window.loadPyodide) await loadScript(`${BASE}pyodide.js`);
      return window.loadPyodide!({ indexURL: BASE });
    })().catch((err) => {
      loading = null;
      throw err;
    });
  }
  return loading;
}

export interface RunResult {
  stdout: string;
  error: string | null;
}

export async function runPython(code: string): Promise<RunResult> {
  const py = await getPython();
  let stdout = '';
  py.setStdout({ batched: (s) => (stdout += s + '\n') });
  py.setStderr({ batched: (s) => (stdout += s + '\n') });
  try {
    await py.runPythonAsync(code);
    return { stdout, error: null };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    // Keep only the useful tail of the traceback for beginners.
    const lines = msg.trim().split('\n');
    const start = lines.findIndex((l) => l.includes('File "<exec>"'));
    return { stdout, error: (start >= 0 ? lines.slice(start) : lines.slice(-3)).join('\n') };
  }
}

/** Turns a Python error into plain language. */
export function explainError(error: string): string {
  if (error.includes('ZeroDivisionError'))
    return 'You divided by 0. Check the value before dividing, like the edge case in step 4.';
  if (error.includes('NameError')) {
    const name = error.match(/name '(\w+)'/)?.[1];
    return `Python doesn't know a variable called "${name ?? '?'}". Check the spelling, or create it before using it.`;
  }
  if (error.includes('IndentationError'))
    return 'The spacing at the start of a line is wrong. Lines inside if, else or for need 4 spaces.';
  if (error.includes('SyntaxError'))
    return 'Python could not understand a line. Look for a missing colon (:), bracket or quote.';
  if (error.includes('TypeError'))
    return 'You mixed types that do not go together, like text + number. Use str() or int() to convert.';
  return 'Read the last line of the error. It names the problem and the line number.';
}
