import { useState, type KeyboardEvent } from 'react';
import { Loader2, Play, RotateCcw } from 'lucide-react';
import { explainError, runPython } from '@/lib/pyodide';
import { Feedback } from './Feedback';

interface PythonEditorProps {
  initialCode: string;
  onSuccess?: (stdout: string) => void;
  minHeight?: number;
}

type Status = 'idle' | 'loading' | 'running';

export function PythonEditor({ initialCode, onSuccess, minHeight = 220 }: PythonEditorProps) {
  const [code, setCode] = useState(initialCode);
  const [status, setStatus] = useState<Status>('idle');
  const [stdout, setStdout] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setStatus(stdout === null && error === null ? 'loading' : 'running');
    setError(null);
    try {
      const res = await runPython(code);
      setStdout(res.stdout);
      setError(res.error);
      if (!res.error) onSuccess?.(res.stdout);
    } catch (e) {
      setStdout('');
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setStatus('idle');
    }
  };

  // Insert 4 spaces on Tab instead of leaving the editor.
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const el = e.currentTarget;
      const { selectionStart: s, selectionEnd: end } = el;
      const next = code.slice(0, s) + '    ' + code.slice(end);
      setCode(next);
      requestAnimationFrame(() => el.setSelectionRange(s + 4, s + 4));
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      run();
    }
  };

  return (
    <div className="stack-sm">
      <textarea
        className="editor"
        id="python-editor"
        spellCheck={false}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={onKeyDown}
        style={{ minHeight }}
        aria-label="Python code editor"
      />
      <div className="row">
        <button className="btn btn-primary" onClick={run} disabled={status !== 'idle'}>
          {status === 'idle' ? <Play /> : <Loader2 className="spin" />}
          {status === 'loading' ? 'Starting Python…' : status === 'running' ? 'Running…' : 'Run code'}
        </button>
        <button className="btn btn-secondary" onClick={() => { setCode(initialCode); setStdout(null); setError(null); }}>
          <RotateCcw /> Reset code
        </button>
        <span className="text-xs muted">Ctrl + Enter to run · Real Python 3 in your browser</span>
      </div>
      <div className="terminal" aria-live="polite">
        {stdout === null && error === null && status === 'idle' && <span className="t-dim">Output will appear here.</span>}
        {status === 'loading' && <span className="t-dim">Downloading Python (first run only, about 10 MB)…</span>}
        {stdout}
        {error && <span className="t-err">{error}</span>}
      </div>
      {error && (
        <Feedback kind="hint">
          <b>In simple words:</b> {explainError(error)}
        </Feedback>
      )}
    </div>
  );
}
