import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Download, FolderOpen, Save } from 'lucide-react';
import { cFileName, downloadC, saveProgramAs, usePrograms } from '@/lib/programStore';

/**
 * A small bar above a code editor: "saved automatically", Save to My programs, and Download .c.
 * Used in the Problems code step and the lessons' "Code it yourself" exercises.
 */
export function SaveCodeBar({ name, code, from, input = '' }: { name: string; code: string; from: string; input?: string }) {
  const { programs } = usePrograms();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const inList = programs.find((p) => p.name === name);
  const changedSinceSave = inList && inList.code !== code;

  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(null), 3000);
    return () => clearTimeout(t);
  }, [msg]);

  const save = () => {
    const r = saveProgramAs(name, code, input, from);
    setMsg(r ? { ok: true, text: r.created ? `Saved to My programs as "${r.name}"` : `Updated "${r.name}" in My programs` } : { ok: false, text: 'My programs is full (40). Delete an old program first.' });
  };

  return (
    <div className="savebar">
      <span className="savebar-auto" title="Your code here is remembered on this device even if you leave the page.">
        <CheckCircle2 /> Saved automatically
      </span>
      {msg && <span className={`savebar-msg ${msg.ok ? 'ok' : 'bad'}`}>{msg.text}</span>}
      <span className="savebar-actions">
        {inList && !msg && (
          <Link to="/app/programs" className="savebar-link">
            <FolderOpen /> {changedSinceSave ? 'Older copy in My programs' : 'In My programs'}
          </Link>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={save} title="Keep a copy in My programs (you can open it in the C playground)">
          <Save /> {inList ? 'Update copy' : 'Save to My programs'}
        </button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMsg({ ok: true, text: `Downloaded ${downloadC(name, code)}` })} title={`Download ${cFileName(name)}`}>
          <Download /> Download .c
        </button>
      </span>
    </div>
  );
}
