import { useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronLeft, ChevronRight, Eye, RotateCcw, Shuffle, X } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { shuffle } from '@/lib/utils';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { Confetti, Robot } from './Robot';

// ---------------------------------------------------------------------------
// Flashcards: flip to reveal, mark "I knew it" or "Again".
// ---------------------------------------------------------------------------

export interface Flashcard {
  front: ReactNode;
  back: ReactNode;
}

export function FlashCards({ id, cards }: { id: string; cards: Flashcard[] }) {
  const { award } = useProgress();
  const [order, setOrder] = useState(() => cards.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const card = cards[order[pos]];
  const done = known.size === cards.length;

  const mark = (ok: boolean) => {
    const k = new Set(known);
    if (ok) k.add(order[pos]);
    else k.delete(order[pos]);
    setKnown(k);
    if (k.size === cards.length) award(`flash-${id}`, 10, 'Knew every flashcard');
    setFlipped(false);
    // move to the next card not yet known
    for (let step = 1; step <= cards.length; step++) {
      const n = (pos + step) % cards.length;
      if (!k.has(order[n])) {
        setPos(n);
        return;
      }
    }
  };

  return (
    <div className="flash">
      <div className="flash-top">
        <span className="text-sm muted tabular">
          Card {pos + 1} of {cards.length} · {known.size} known
        </span>
        <div className="flash-progress">
          {order.map((ci, i) => (
            <i key={ci} className={`${known.has(ci) ? 'k' : ''} ${i === pos ? 'cur' : ''}`} />
          ))}
        </div>
      </div>
      {done ? (
        <div className="flash-done anim-pop">
          <Confetti />
          <Robot mood="celebrate" size={64} />
          <div>
            <b>You know all {cards.length} cards!</b>
            <p className="text-sm muted">Come back tomorrow and try again. Repeating after a day makes it stick.</p>
          </div>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setKnown(new Set());
              setPos(0);
            }}
          >
            <RotateCcw /> Start again
          </button>
        </div>
      ) : (
        <>
          <button className={`flash-card ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Show question' : 'Show answer'}>
            <span className="flash-inner">
              <span className="flash-face front">
                <span className="flash-label">Question</span>
                <span className="flash-content">{card.front}</span>
                <span className="flash-tap">Tap to flip</span>
              </span>
              <span className="flash-face back">
                <span className="flash-label">Answer</span>
                <span className="flash-content">{card.back}</span>
              </span>
            </span>
          </button>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn btn-ghost btn-sm" onClick={() => { setFlipped(false); setPos((pos - 1 + cards.length) % cards.length); }} aria-label="Previous card">
              <ChevronLeft />
            </button>
            {flipped ? (
              <>
                <button className="btn btn-secondary" onClick={() => mark(false)}>
                  <X /> Again
                </button>
                <button className="btn btn-primary" onClick={() => mark(true)}>
                  <Check /> I knew it
                </button>
              </>
            ) : (
              <button className="btn btn-primary" onClick={() => setFlipped(true)}>
                <Eye /> Show answer
              </button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={() => { setFlipped(false); setPos((pos + 1) % cards.length); }} aria-label="Next card">
              <ChevronRight />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => { setOrder(shuffle(order)); setPos(0); setFlipped(false); }} aria-label="Shuffle cards">
              <Shuffle />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Predict the output: type what you think the program prints.
// ---------------------------------------------------------------------------

export interface PredictLevel {
  code: string[];
  output: string;
  explain: ReactNode;
}

const vis = (s: string) => s.replace(/ /g, '·').replace(/\t/g, '→');
const norm = (s: string) => s.replace(/\r/g, '').replace(/\n+$/, '');

export function PredictOutput({ id, levels }: { id: string; levels: PredictLevel[] }) {
  const { award } = useProgress();
  const [lv, setLv] = useState(0);
  const [guess, setGuess] = useState('');
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const [reveal, setReveal] = useState(false);
  const level = levels[lv];
  const expected = norm(level.output);
  const mine = norm(guess);
  const right = checked && mine === expected;

  const check = () => {
    setChecked(true);
    if (norm(guess) === expected) {
      const s = new Set(solved).add(lv);
      setSolved(s);
      if (s.size === levels.length) award(`predict-${id}`, 20, 'Predicted every output');
    }
  };
  const goto = (n: number) => {
    setLv(n);
    setGuess('');
    setChecked(false);
    setReveal(false);
  };

  const expLines = expected.split('\n');
  const myLines = mine.split('\n');

  return (
    <div className="predict">
      <div className="predict-levels">
        {levels.map((_, i) => (
          <button key={i} className={`${i === lv ? 'on' : ''} ${solved.has(i) ? 'done' : ''}`} onClick={() => goto(i)}>
            {solved.has(i) ? <Check /> : i + 1}
          </button>
        ))}
        <span className="text-sm muted">
          {solved.size} / {levels.length} solved
        </span>
      </div>
      <div className="grid-2" style={{ gap: 14 }}>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Program</span>
          <CodeBlock lang="c" lines={level.code} />
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">What will it print? Type it exactly</span>
          <textarea
            className="predict-input"
            id={`predict-${id}-${lv}`}
            value={guess}
            spellCheck={false}
            onChange={(e) => {
              setGuess(e.target.value);
              setChecked(false);
            }}
            placeholder="Type the output here. Press Enter for a new line."
          />
          <div className="row">
            <button className="btn btn-primary btn-sm" onClick={check} disabled={!guess.trim()}>
              <Check /> Check
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setReveal(true)}>
              <Eye /> Show answer
            </button>
          </div>
        </div>
      </div>
      {checked && (
        <div className={`predict-result anim-fade-up ${right ? 'ok' : 'bad'}`}>
          <Robot mood={right ? 'happy' : 'sad'} size={44} key={`${lv}-${right}-${guess}`} />
          <div className="stack-sm" style={{ gap: 8, flex: 1, minWidth: 0 }}>
            <b>{right ? 'Exactly right!' : 'Not quite. Compare line by line:'}</b>
            {!right && (
              <div className="diff">
                {Array.from({ length: Math.max(expLines.length, myLines.length) }, (_, i) => {
                  const ok = expLines[i] === myLines[i];
                  return (
                    <div key={i} className={`diff-row ${ok ? 'same' : 'differ'}`}>
                      <span className="diff-n">Line {i + 1}</span>
                      <span>
                        <small>Yours</small>
                        <code>{myLines[i] === undefined ? '(missing)' : vis(myLines[i]) || '(empty)'}</code>
                      </span>
                      <span>
                        <small>Real</small>
                        <code>{expLines[i] === undefined ? '(no line)' : vis(expLines[i]) || '(empty)'}</code>
                      </span>
                    </div>
                  );
                })}
                <span className="text-xs muted">· means a space, → means a tab</span>
              </div>
            )}
            {(right || reveal) && <div className="text-sm">{level.explain}</div>}
          </div>
        </div>
      )}
      {reveal && !checked && (
        <div className="predict-result anim-fade-up">
          <Robot mood="talk" size={44} />
          <div className="stack-sm" style={{ gap: 8 }}>
            <div className="out-screen">{level.output}</div>
            <div className="text-sm">{level.explain}</div>
          </div>
        </div>
      )}
      <div className="row">
        <button className="btn btn-secondary btn-sm" onClick={() => goto(Math.max(0, lv - 1))} disabled={lv === 0}>
          <ChevronLeft /> Previous
        </button>
        <button className="btn btn-secondary btn-sm" onClick={() => goto(Math.min(levels.length - 1, lv + 1))} disabled={lv === levels.length - 1}>
          Next level <ChevronRight />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Bug hunt: find what's wrong with each line.
// ---------------------------------------------------------------------------

export interface Bug {
  code: string[];
  question?: string;
  options: string[];
  answer: number;
  fix: string[];
  explain: ReactNode;
}

export function BugHunt({ id, bugs }: { id: string; bugs: Bug[] }) {
  const { award } = useProgress();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const order = useMemo(() => bugs.map((b) => shuffle(b.options.map((_, k) => k))), [bugs]);
  const bug = bugs[i];
  const p = picked[i];
  const right = p === bug.answer;
  const found = bugs.filter((b, k) => picked[k] === b.answer).length;

  const pick = (k: number) => {
    const next = { ...picked, [i]: k };
    setPicked(next);
    if (bugs.every((b, j) => next[j] === b.answer)) award(`bugs-${id}`, 20, 'Found every bug');
  };

  return (
    <div className="bughunt">
      <div className="predict-levels">
        {bugs.map((b, k) => (
          <button key={k} className={`${k === i ? 'on' : ''} ${picked[k] === b.answer ? 'done' : ''}`} onClick={() => setI(k)}>
            {picked[k] === b.answer ? <Check /> : k + 1}
          </button>
        ))}
        <span className="text-sm muted">
          {found} / {bugs.length} bugs found
        </span>
      </div>
      <div className="bug-card anim-fade-up" key={i}>
        <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
          <Robot mood={p === undefined ? 'think' : right ? 'happy' : 'sad'} size={44} key={`${i}-${p}`} />
          <b>{bug.question ?? 'This line has a bug. What is wrong?'}</b>
        </div>
        <CodeBlock lang="c" lines={bug.code} errorLine={right ? null : bug.code.length - 1} />
        <div className="options">
          {order[i].map((k) => (
            <button key={k} className={`option ${p === k ? (right ? 'correct' : 'wrong') : ''}`} onClick={() => pick(k)} disabled={right}>
              <span className="radio" />
              <span className="opt-text">{bug.options[k]}</span>
            </button>
          ))}
        </div>
        {p !== undefined && !right && <div className="quiz-explain bad anim-fade-up">That is not the problem here. Look at the line again carefully.</div>}
        {right && (
          <div className="stack-sm anim-fade-up" style={{ gap: 8 }}>
            <div className="quiz-explain ok">
              <Check aria-hidden />
              <div>{bug.explain}</div>
            </div>
            <span className="label">Fixed</span>
            <CodeBlock lang="c" lines={bug.fix} />
            {i < bugs.length - 1 && (
              <button className="btn btn-primary btn-sm" style={{ width: 'fit-content' }} onClick={() => setI(i + 1)}>
                Next bug <ChevronRight />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
