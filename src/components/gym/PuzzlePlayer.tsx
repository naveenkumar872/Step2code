import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, Lightbulb, RotateCcw } from 'lucide-react';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Confetti, Robot } from '@/components/learn/Robot';
import { useProgress } from '@/lib/progress';
import { markSolved, seeded, useGym } from '@/lib/gym';
import type { Puzzle, Track } from '@/data/gym/types';
import { Figure } from './Figure';
import { FigureExplain, FigureGrid, SeriesExplain } from './Explain';
import { cellKey, PatternExplain, PatternGrid, rowInfo, ThinkExplain } from './PatternGrid';

const norm = (s: string) => s.trim().toUpperCase().replace(/\s+/g, '').replace(/^'(.*)'$/, '$1');

/** The cells the student must draw in a draw puzzle. */
function drawTarget(p: Extract<Puzzle, { kind: 'pdraw' }>) {
  const t = new Set<string>();
  for (let r = p.shown + 1; r <= p.spec.rows; r++) rowInfo(p.spec, r).vals.forEach((v, k) => v && t.add(cellKey(r, k + 1)));
  return t;
}

/**
 * Plays one puzzle: answer it, get hints after mistakes, and see an animated explanation.
 * Solving it saves progress and gives XP.
 */
export function PuzzlePlayer({ p, track, onNext, nextLabel = 'Next puzzle' }: { p: Puzzle; track: Track; onNext?: () => void; nextLabel?: string }) {
  const { award } = useProgress();
  const gym = useGym();
  const [value, setValue] = useState('');
  const [pick, setPick] = useState<number | null>(null);
  const [cells, setCells] = useState<Set<string>>(new Set());
  const [bad, setBad] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [status, setStatus] = useState<'open' | 'wrong' | 'right'>('open');
  const [show, setShow] = useState(false);
  const solvedBefore = !!gym.solved[p.id];
  const right = status === 'right';

  const result = (ok: boolean) => {
    if (ok) {
      setStatus('right');
      setShow(true);
      setBad(new Set());
      markSolved(p.id, mistakes);
      award(`gym-${p.id}`, 5 + p.level * 5, `Logic gym: ${p.title}`);
    } else {
      setStatus('wrong');
      setMistakes((m) => m + 1);
      setHints((h) => Math.max(h, Math.min(p.hints.length, mistakes + 1)));
    }
  };
  const typed = (expected: string) => (
    <form
      className="gym-answer"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) result(norm(value) === norm(expected));
      }}
    >
      <input
        className={`input gym-input ${status}`}
        value={right ? expected : value}
        onChange={(e) => {
          setValue(e.target.value);
          if (status === 'wrong') setStatus('open');
        }}
        placeholder="Your answer"
        aria-label="Your answer"
        disabled={right}
        autoFocus
      />
      {!right && (
        <button className="btn btn-primary" type="submit" disabled={!value.trim()}>
          Check
        </button>
      )}
    </form>
  );
  // options are shown in a fixed shuffled order per puzzle, so the answer is not always first
  const rnd = seeded(p.id);
  const choices = (options: string[], answer: number, mono = false) => (
    <div className="gym-choices">
      {options
        .map((o, i) => ({ o, i, r: rnd() }))
        .sort((a, b) => a.r - b.r)
        .map(({ o, i }) => (
        <button
          key={o}
          className={`gym-choice ${mono ? 'mono' : ''} ${pick === i ? (right ? 'right' : status === 'wrong' ? 'wrong' : '') : ''}`}
          onClick={() => {
            if (right) return;
            setPick(i);
            result(i === answer);
          }}
        >
          {o}
        </button>
        ))}
    </div>
  );

  let ask: React.ReactNode = null;
  if (p.kind === 'series') {
    ask = (
      <>
        <p className="gym-q">What comes next?</p>
        <form
          className="gym-series"
          onSubmit={(e) => {
            e.preventDefault();
            if (value.trim()) result(norm(value) === norm(p.answer));
          }}
        >
          {p.terms.map((t, i) =>
            t === '?' ? (
              <input
                key={i}
                className={`gym-term input ${status}`}
                value={right ? p.answer : value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (status === 'wrong') setStatus('open');
                }}
                aria-label="Your answer"
                autoFocus
                disabled={right}
              />
            ) : (
              <span key={i} className="gym-term">
                {t}
              </span>
            ),
          )}
          {!right && (
            <button className="btn btn-primary" type="submit" disabled={!value.trim()}>
              Check
            </button>
          )}
        </form>
      </>
    );
  } else if (p.kind === 'figure') {
    ask = (
      <>
        <p className="gym-q">{p.prompt}</p>
        <FigureGrid p={p} filled={right} />
        <div className="gym-options">
          {p.options.map((o, i) => (
            <button
              key={i}
              className={`gym-option ${pick === i ? (right ? 'right' : status === 'wrong' ? 'wrong' : 'picked') : ''}`}
              onClick={() => {
                if (right) return;
                setPick(i);
                result(i === p.answer);
              }}
              aria-label={`Option ${i + 1}`}
            >
              <span className="gym-opt-n">{i + 1}</span>
              <Figure f={o} size={56} />
            </button>
          ))}
        </div>
      </>
    );
  } else if (p.kind === 'pdraw') {
    const target = drawTarget(p);
    ask = (
      <>
        <p className="gym-q">
          Rows 1–{p.shown} are given. <b>Click the cells</b> to draw rows {p.shown + 1}–{p.spec.rows}.
        </p>
        <PatternGrid
          spec={p.spec}
          rows={right ? p.spec.rows : p.spec.rows}
          fixed={right ? p.spec.rows : p.shown}
          picked={cells}
          bad={bad}
          onToggle={(k) => {
            if (right) return;
            setCells((prev) => {
              const n = new Set(prev);
              if (n.has(k)) n.delete(k);
              else n.add(k);
              return n;
            });
            setBad(new Set());
            if (status === 'wrong') setStatus('open');
          }}
        />
        {!right && (
          <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => setCells(new Set())} disabled={!cells.size}>
              Clear
            </button>
            <button
              className="btn btn-primary"
              disabled={!cells.size}
              onClick={() => {
                const wrong = new Set([...cells].filter((k) => !target.has(k)));
                const missing = [...target].filter((k) => !cells.has(k));
                setBad(wrong);
                result(wrong.size === 0 && missing.length === 0);
              }}
            >
              Check
            </button>
          </div>
        )}
      </>
    );
  } else if (p.kind === 'prule') {
    ask = (
      <>
        <PatternGrid spec={p.spec} rows={p.shown} />
        <p className="gym-q">{p.question}</p>
        {choices(p.options, p.answer, true)}
      </>
    );
  } else if (p.kind === 'pvalue') {
    ask = (
      <>
        <PatternGrid spec={p.spec} rows={p.shown} />
        <p className="gym-q">
          The pattern keeps going. What is printed at <b>row {p.r}, column {p.c}</b>?
        </p>
        {typed(p.spec.cell(p.r, p.c))}
      </>
    );
  } else {
    ask = (
      <>
        <p className="gym-story">{p.question}</p>
        {p.options ? choices(p.options, p.answer as number) : typed(String(p.answer))}
      </>
    );
  }

  const explain =
    p.kind === 'series' ? (
      <SeriesExplain p={p} />
    ) : p.kind === 'figure' ? (
      <FigureExplain p={p} />
    ) : p.kind === 'think' ? (
      <ThinkExplain p={p} />
    ) : (
      <PatternExplain spec={p.spec} rule={p.rule} focus={p.kind === 'pvalue' ? [p.r, p.c] : undefined} />
    );

  return (
    <div className={`gym-player ${right ? 'solved' : ''}`}>
      <div className="gym-player-head">
        <span className="badge badge-brand">
          {track.icon} {track.title}
        </span>
        <span className="badge">Level {p.level}</span>
        {p.kind === 'think' && <span className="badge badge-warning">🧠 {p.strategy}</span>}
        {solvedBefore && !right && <span className="badge badge-success">Solved before</span>}
        <b>{p.title}</b>
      </div>

      {ask}

      {status === 'wrong' && (
        <div className="gym-fb bad anim-fade-up">
          <Robot mood="think" size={36} />
          <span>
            Not yet.{p.kind === 'pdraw' && bad.size ? ` ${bad.size} cell${bad.size > 1 ? 's are' : ' is'} wrong (red).` : ''} {p.hints[Math.min(hints, p.hints.length) - 1] ?? 'Look again.'}
          </span>
        </div>
      )}
      {!right && (
        <div className="row" style={{ gap: 8 }}>
          {hints < p.hints.length && (
            <button className="btn btn-ghost btn-sm" onClick={() => setHints((h) => h + 1)}>
              <Lightbulb /> Hint ({p.hints.length - hints} left)
            </button>
          )}
          {mistakes >= 2 && !show && (
            <button className="btn btn-ghost btn-sm" onClick={() => setShow(true)}>
              <Eye /> Show me how
            </button>
          )}
        </div>
      )}
      {status === 'open' && hints > 0 && (
        <ul className="gym-hints">
          {p.hints.slice(0, hints).map((h) => (
            <li key={h}>💡 {h}</li>
          ))}
        </ul>
      )}

      {right && (
        <div className="gym-fb ok anim-pop" style={{ position: 'relative' }}>
          <Confetti count={12} />
          <Robot mood="celebrate" size={40} />
          <span>
            <b>{mistakes === 0 ? 'Perfect!' : 'Solved!'}</b> {p.rule}
          </span>
        </div>
      )}

      {show && (
        <div className="gym-explain-wrap">
          <span className="label">How it works</span>
          {explain}
        </div>
      )}

      {right && (p.kind === 'series' || p.kind === 'figure') && p.code && (
        <div className="gym-inc">
          <span className="label">The same pattern in C</span>
          <CodeBlock lang="c" lines={p.code} />
        </div>
      )}
      {right && (
        <span className="text-sm muted">
          {track.inC.text} <Link to={`/app/learn/${track.inC.slug}`}>Open the lesson →</Link>
        </span>
      )}

      <div className="row" style={{ gap: 8, justifyContent: 'flex-end' }}>
        {right && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setValue('');
              setPick(null);
              setCells(new Set());
              setStatus('open');
              setShow(false);
              setMistakes(0);
              setHints(0);
            }}
          >
            <RotateCcw /> Try again
          </button>
        )}
        {onNext && (
          <button className={`btn ${right ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={onNext}>
            {right ? nextLabel : 'Skip'} <ArrowRight />
          </button>
        )}
      </div>
    </div>
  );
}
