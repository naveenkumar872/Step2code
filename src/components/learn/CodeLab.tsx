import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CheckCircle2, Eye, FlaskConical, Lightbulb, Play, RotateCcw, XCircle } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { SaveCodeBar } from '@/components/ui/SaveCodeBar';
import { runProgram } from '@/lib/cprog';
import { useProgress } from '@/lib/progress';
import { ns } from '@/lib/userKey';
import { ProgramRunner } from './ProgramRunner';
import { MemRunner } from './MemRunner';
import { runMem } from '@/lib/cmem';
import { Confetti, Robot } from './Robot';

export interface LabTest {
  /** Shown to the student, e.g. "key in the middle". */
  name: string;
  /** main() lines that call the student's code for this test. */
  main: string[];
  input?: string;
  /** Exact expected output. */
  expect: string;
  /** Hidden tests show only pass/fail until the student passes them. */
  hidden?: boolean;
}

const norm = (s: string) =>
  s
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');

const show = (s: string) => (s === '' ? '(nothing)' : s);

/**
 * "Code it yourself": the student writes a function in a small editor, runs it line by line,
 * and checks it against sample and hidden test cases.
 */
export function CodeLab({
  id,
  title,
  task,
  starter,
  sampleMain,
  tests,
  hints = [],
  solution,
  prelude = ['#include <stdio.h>', ''],
  mem = false,
}: {
  id: string;
  title: string;
  task: ReactNode;
  starter: string[];
  sampleMain: string[];
  tests: LabTest[];
  hints?: string[];
  solution: string[];
  prelude?: string[];
  /** Use the pointer / struct / heap engine (Module 9). */
  mem?: boolean;
}) {
  const { award } = useProgress();
  // per account, so two students on the same browser never see each other's code
  const storeKey = ns(`s2c-codelab-${id}`);
  const [code, setCode] = useState(() => {
    try {
      return localStorage.getItem(storeKey) ?? starter.join('\n');
    } catch {
      return starter.join('\n');
    }
  });
  const [runKey, setRunKey] = useState(0);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<{ pass: boolean; got: string; error?: string }[] | null>(null);
  const [checks, setChecks] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [showSol, setShowSol] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(storeKey, code);
    } catch {
      /* storage blocked: the code just isn't remembered */
    }
  }, [code, storeKey]);

  const studentLines = code.replace(/\t/g, '    ').split('\n');
  const runLines = useMemo(() => [...prelude, ...studentLines, '', ...sampleMain], [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const allPass = !!results && results.every((r) => r.pass);

  const check = () => {
    const res = tests.map((t) => {
      const src = [...prelude, ...studentLines, '', ...t.main];
      const steps = mem ? runMem(src, t.input ?? '', 4000) : runProgram(src, t.input ?? '', 4000);
      const last = steps[steps.length - 1];
      const got = last?.out ?? '';
      const error = last?.kind === 'error' ? last.note.replace(/^Error: /, '') : undefined;
      return { pass: !error && norm(got) === norm(t.expect), got, error };
    });
    setResults(res);
    setChecks((c) => c + 1);
    setRunning(false);
    if (res.every((r) => r.pass)) award(`codelab-${id}`, 30, 'Solved a coding exercise');
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const { selectionStart: a, selectionEnd: b } = ta;
      const next = code.slice(0, a) + '    ' + code.slice(b);
      setCode(next);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = a + 4;
      });
    }
  };

  const lineCount = code.split('\n').length;
  const canSolve = checks >= 2 || hintsShown >= hints.length;

  return (
    <div className="codelab">
      <div className="codelab-head">
        <span className="badge badge-brand">
          <FlaskConical /> Code it yourself
        </span>
        <b>{title}</b>
      </div>
      <div className="codelab-task">{task}</div>
      <SaveCodeBar name={`Lesson: ${title}`} code={[...prelude, ...studentLines, '', ...sampleMain].join('\n')} from="Lesson exercise" />

      <div className="codelab-editor">
        <div className="codelab-fixed">
          {prelude.filter(Boolean).map((l, k) => (
            <div key={k}>{l}</div>
          ))}
        </div>
        <div className="codelab-area">
          <div className="codelab-gutter" ref={gutterRef} aria-hidden>
            {Array.from({ length: lineCount }, (_, k) => (
              <div key={k}>{k + 1}</div>
            ))}
          </div>
          <textarea
            ref={taRef}
            className="codelab-text"
            value={code}
            spellCheck={false}
            aria-label={`${title}: your code`}
            onChange={(e) => {
              setCode(e.target.value);
              setResults(null);
            }}
            onKeyDown={onKey}
            onScroll={(e) => {
              if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
            }}
            rows={Math.max(8, Math.min(22, lineCount + 1))}
          />
        </div>
        <div className="codelab-fixed">
          <div className="codelab-fixed-label">main() used by Run:</div>
          {sampleMain.map((l, k) => (
            <div key={k}>{l}</div>
          ))}
        </div>
      </div>

      <div className="row">
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setRunning(true);
            setRunKey((k) => k + 1);
          }}
        >
          <Play /> Run step by step
        </button>
        <button className="btn btn-primary btn-sm" onClick={check}>
          <CheckCircle2 /> Check with tests
        </button>
        {hints.length > 0 && (
          <button className="btn btn-ghost btn-sm" onClick={() => setHintsShown((h) => Math.min(hints.length, h + 1))} disabled={hintsShown >= hints.length}>
            <Lightbulb /> Hint {hintsShown < hints.length ? `(${hintsShown + 1}/${hints.length})` : ''}
          </button>
        )}
        {canSolve && (
          <button className="btn btn-ghost btn-sm" onClick={() => setShowSol((v) => !v)}>
            <Eye /> {showSol ? 'Hide' : 'Show'} solution
          </button>
        )}
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setCode(starter.join('\n'));
            setResults(null);
          }}
        >
          <RotateCcw /> Reset code
        </button>
      </div>

      {hintsShown > 0 && (
        <div className="codelab-hints">
          {hints.slice(0, hintsShown).map((h, k) => (
            <div key={k}>
              <Lightbulb /> {h}
            </div>
          ))}
        </div>
      )}

      {results && (
        <div className="codelab-results anim-fade-up" style={{ position: 'relative' }}>
          {allPass && <Confetti count={16} />}
          <div className="row" style={{ gap: 10, flexWrap: 'nowrap', alignItems: 'center' }}>
            <Robot mood={allPass ? 'celebrate' : 'think'} size={44} />
            <b>
              {allPass
                ? `All ${tests.length} tests passed! +30 XP`
                : `${results.filter((r) => r.pass).length} of ${tests.length} tests passed. Read the failing test, fix your code, and check again.`}
            </b>
          </div>
          <div className="codelab-tests">
            {tests.map((t, k) => {
              const r = results[k];
              const reveal = !t.hidden || r.pass || allPass;
              return (
                <div key={k} className={`codelab-test ${r.pass ? 'pass' : 'fail'}`}>
                  <div className="codelab-test-head">
                    {r.pass ? <CheckCircle2 /> : <XCircle />}
                    <b>{t.name}</b>
                    {t.hidden && <span className="frame-badge">hidden test</span>}
                  </div>
                  {reveal ? (
                    <>
                      <div className="codelab-io">
                        <span>calls:</span>
                        <code>{t.main.filter((l) => !/^\s*(int main|return 0|\}|\{)/.test(l)).map((l) => l.trim()).join('  ')}</code>
                      </div>
                      {t.input && (
                        <div className="codelab-io">
                          <span>input:</span>
                          <code>{t.input.trim()}</code>
                        </div>
                      )}
                      <div className="codelab-io">
                        <span>expected:</span>
                        <code>{show(t.expect.trim())}</code>
                      </div>
                      {!r.pass && (
                        <div className="codelab-io bad">
                          <span>{r.error ? 'error:' : 'your output:'}</span>
                          <code>{r.error ?? show(r.got.trim())}</code>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-sm muted">{r.error ? `Your code stopped with an error: ${r.error}` : 'Your output was not what this case expects. Think about edge cases: first/last position, missing value, size 1…'}</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showSol && <CodeBlock lang="c" title="one possible solution" lines={solution} />}

      {running && (
        <div className="codelab-run">
          {mem ? (
            <MemRunner key={runKey} id={`codelab-run-${id}`} file="your_code.c" lines={runLines} maxSteps={4000} goal="Your code, running line by line with the sample main()." />
          ) : (
            <ProgramRunner key={runKey} id={`codelab-run-${id}`} file="your_code.c" lines={runLines} maxSteps={4000} goal="Your code, running line by line with the sample main()." />
          )}
        </div>
      )}
    </div>
  );
}
