import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Code2, Download, FilePlus2, FolderOpen, Play, Puzzle, Search, SquareTerminal, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/Card';
import { highlight } from '@/lib/highlight';
import { createProgram, deleteProgram, downloadC, MAX_PROGRAMS, openProgram, usePrograms, type Program } from '@/lib/programStore';
import { usePractice } from '@/lib/practiceStore';
import { PRACTICE } from '@/data/practice';

const ago = (t: number) => {
  const s = (Date.now() - t) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
  return new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

/** The interesting lines of a program for a preview (no #include, no blank lines). */
function preview(code: string, n = 5) {
  return code
    .split('\n')
    .filter((l) => l.trim() && !/^\s*#\s*include/.test(l))
    .slice(0, n);
}

function Preview({ code }: { code: string }) {
  const lines = preview(code);
  return (
    <pre className="mp-preview" aria-hidden>
      {lines.map((l, k) => (
        <div key={k}>{highlight(l, 'c')}</div>
      ))}
      {code.split('\n').length > lines.length + 3 && <div className="mp-more">…</div>}
    </pre>
  );
}

const STEP_CODE = 4; // index of the "write the code" step in a problem

export function MyProgramsPage() {
  const nav = useNavigate();
  const { programs } = usePrograms();
  const practice = usePractice();
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [msg, setMsg] = useState('');
  const query = q.trim().toLowerCase();

  const mine = useMemo(() => [...programs].sort((a, b) => b.updatedAt - a.updatedAt).filter((p) => !query || `${p.name} ${p.from ?? ''} ${p.code}`.toLowerCase().includes(query)), [programs, query]);
  const problems = useMemo(
    () =>
      PRACTICE.map((m) => ({ m, st: practice[m.slug] }))
        .filter(({ st }) => st?.code)
        .filter(({ m, st }) => !query || `${m.title} ${st!.code}`.toLowerCase().includes(query)),
    [practice, query],
  );

  const openInPlayground = (p: Program) => {
    openProgram(p.id);
    nav('/app/playground');
  };
  const copyToPlayground = (name: string, code: string, from: string) => {
    const n = createProgram(name, code, '', from);
    if (!n) return setMsg(`My programs is full (${MAX_PROGRAMS}). Delete an old program first.`);
    nav('/app/playground');
  };
  const say = (t: string) => {
    setMsg(t);
    setTimeout(() => setMsg(''), 2500);
  };

  return (
    <div className="stack mp">
      <PageHeader
        crumbs={['You', 'My programs']}
        title="My programs"
        description="Every C program you wrote: in the playground, the ones you saved, and your code from Problems. Open, continue or download any of them."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => {
              if (createProgram('My program')) nav('/app/playground');
              else say(`My programs is full (${MAX_PROGRAMS}). Delete an old program first.`);
            }}
          >
            <FilePlus2 /> New program
          </button>
        }
      />

      <div className="mp-top">
        <label className="adm-search mp-search">
          <Search />
          <input placeholder="Search by name or code (e.g. scanf, for)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search your programs" />
        </label>
        <span className="mp-counts">
          <b>{programs.length}</b> saved · <b>{PRACTICE.filter((m) => practice[m.slug]?.code).length}</b> from Problems
        </span>
      </div>
      {msg && (
        <div className="ops-note" role="status">
          <CheckCircle2 /> {msg}
        </div>
      )}

      {/* ---------------- saved programs ---------------- */}
      <section className="stack-sm">
        <h2 className="mp-h">
          <SquareTerminal /> Saved programs <small>{mine.length}</small>
        </h2>
        {mine.length === 0 ? (
          <div className="mp-empty">{query ? 'No saved program matches your search.' : 'Nothing saved yet. Write something in the C playground, or press "Save to My programs" in a problem.'}</div>
        ) : (
          <div className="mp-grid">
            {mine.map((p) => (
              <article key={p.id} className="mp-card">
                <header>
                  <span className="mp-icon">
                    <Code2 />
                  </span>
                  <div className="mp-title">
                    <b title={p.name}>{p.name}</b>
                    <small>
                      {p.from ? `${p.from} · ` : ''}
                      {p.code.split('\n').length} lines · {ago(p.updatedAt)}
                    </small>
                  </div>
                </header>
                <button type="button" className="mp-preview-btn" onClick={() => openInPlayground(p)} aria-label={`Open ${p.name} in the C playground`}>
                  <Preview code={p.code} />
                </button>
                {confirm === p.id ? (
                  <footer className="mp-confirm">
                    <span>Delete this program?</span>
                    <button
                      className="btn btn-sm cpg-del-yes"
                      onClick={() => {
                        deleteProgram(p.id);
                        setConfirm(null);
                        say(`Deleted "${p.name}"`);
                      }}
                    >
                      Delete
                    </button>
                    <button className="btn btn-sm btn-ghost" onClick={() => setConfirm(null)}>
                      Keep
                    </button>
                  </footer>
                ) : (
                  <footer>
                    <button className="btn btn-sm btn-primary" onClick={() => openInPlayground(p)}>
                      <Play /> Open
                    </button>
                    <button className="btn btn-sm btn-ghost" onClick={() => say(`Downloaded ${downloadC(p.name, p.code)}`)} title="Download as a .c file">
                      <Download /> .c
                    </button>
                    <button className="icon-btn mp-del" onClick={() => setConfirm(p.id)} aria-label={`Delete ${p.name}`} title="Delete">
                      <Trash2 />
                    </button>
                  </footer>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {/* ---------------- problems ---------------- */}
      <section className="stack-sm">
        <h2 className="mp-h">
          <Puzzle /> From Problems <small>{problems.length}</small>
        </h2>
        <p className="muted text-sm" style={{ marginTop: -4 }}>
          Your code in each problem is saved by itself. Continue the problem, or copy the code to the playground to experiment freely.
        </p>
        {problems.length === 0 ? (
          <div className="mp-empty">
            {query ? 'No problem code matches your search.' : (
              <>
                No problem code yet. Reach step 5 (Write the C code) in any <Link to="/app/problems">problem</Link> and it shows here.
              </>
            )}
          </div>
        ) : (
          <div className="mp-grid">
            {problems.map(({ m, st }) => {
              const solved = st!.done.includes(STEP_CODE);
              const name = `Problem ${m.n}: ${m.title}`;
              return (
                <article key={m.slug} className="mp-card">
                  <header>
                    <span className={`mp-icon ${solved ? 'ok' : 'prob'}`}>{solved ? <CheckCircle2 /> : <Puzzle />}</span>
                    <div className="mp-title">
                      <b title={name}>{name}</b>
                      <small>
                        {m.level} · {solved ? 'all tests passed' : `${st!.done.length} of 6 steps done`}
                      </small>
                    </div>
                  </header>
                  <Link to={`/app/problems/practice/${m.slug}`} className="mp-preview-btn" aria-label={`Continue ${name}`}>
                    <Preview code={st!.code!} />
                  </Link>
                  <footer>
                    <Link className="btn btn-sm btn-primary" to={`/app/problems/practice/${m.slug}`}>
                      <FolderOpen /> {solved ? 'Open' : 'Continue'}
                    </Link>
                    <button className="btn btn-sm btn-ghost" onClick={() => copyToPlayground(name, st!.code!, `Problem ${m.n}`)} title="Copy into the C playground">
                      <SquareTerminal /> Playground
                    </button>
                    <button className="btn btn-sm btn-ghost" onClick={() => say(`Downloaded ${downloadC(name, st!.code!)}`)} title="Download as a .c file">
                      <Download /> .c
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <p className="muted text-xs">Programs are kept in this browser for your account. Download the .c file of anything important to keep a copy (for example to submit or run in your college lab).</p>
    </div>
  );
}
