import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BookOpenCheck, Check, ChevronLeft, ChevronRight, HelpCircle, Plus, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { highlight } from '@/lib/highlight';
import { useProgress } from '@/lib/progress';
import { Confetti, Robot, type RobotMood } from './Robot';

// ---------------------------------------------------------------------------
// Story mode: a short picture story that explains the idea in plain words.
// ---------------------------------------------------------------------------

export interface StoryPanel {
  mood: RobotMood;
  title: string;
  text: ReactNode;
  visual?: ReactNode;
}

export function StoryMode({ id, panels }: { id: string; panels: StoryPanel[] }) {
  const { award } = useProgress();
  const [i, setI] = useState(0);
  const p = panels[i];
  const last = i === panels.length - 1;
  const bubbleRef = useRef<HTMLDivElement>(null);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stop = () => {
    if (canSpeak) window.speechSynthesis.cancel();
    setSpeaking(false);
  };
  useEffect(() => stop, []); // stop talking when leaving the page
  useEffect(() => {
    if (speaking) speak();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  function speak() {
    if (!canSpeak || !bubbleRef.current) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(bubbleRef.current.innerText.replace(/^\d+\.\s*/, ''));
    u.rate = 0.92;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang === 'en-IN') ?? window.speechSynthesis.getVoices().find((v) => v.lang.startsWith('en'));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  }

  const go = (n: number) => {
    setI(n);
    if (n === panels.length - 1) award(`story-${id}`, 10, 'Finished the story');
  };
  return (
    <div className="story">
      <div className="story-head">
        <span className="badge badge-brand">
          <BookOpenCheck /> Easy story · 1 minute
        </span>
        {canSpeak && (
          <button className="btn btn-ghost btn-sm" onClick={() => (speaking ? stop() : speak())} aria-pressed={speaking}>
            {speaking ? <VolumeX /> : <Volume2 />} {speaking ? 'Stop' : 'Listen'}
          </button>
        )}
        <div className="story-dots" role="tablist" aria-label="Story pages">
          {panels.map((_, k) => (
            <button key={k} role="tab" aria-selected={k === i} aria-label={`Page ${k + 1}`} className={k === i ? 'on' : k < i ? 'seen' : ''} onClick={() => go(k)} />
          ))}
        </div>
      </div>
      <div className="story-body anim-fade-up" key={i}>
        <div className="story-talk">
          <Robot mood={speaking ? 'talk' : p.mood} size={80} />
          <div className="bubble" ref={bubbleRef}>
            <b className="story-title">
              {i + 1}. {p.title}
            </b>
            <div>{p.text}</div>
          </div>
        </div>
        {p.visual && <div className="story-visual">{p.visual}</div>}
      </div>
      <div className="story-foot">
        <button className="btn btn-secondary btn-sm" onClick={() => go(Math.max(0, i - 1))} disabled={i === 0}>
          <ChevronLeft /> Back
        </button>
        <span className="text-sm muted tabular">
          {i + 1} / {panels.length}
        </span>
        {last ? (
          <button className="btn btn-secondary btn-sm" onClick={() => go(0)}>
            <RotateCcw /> Read again
          </button>
        ) : (
          <button className="btn btn-primary btn-sm" onClick={() => go(i + 1)}>
            Next <ChevronRight />
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Fill in the blanks: guided code writing with instant feedback.
// ---------------------------------------------------------------------------

export interface Blank {
  id: string;
  options: string[];
  answer: string;
  hint: string;
}

export type CodeSeg = string | Blank;

export function FillBlanks({
  id,
  task,
  lines,
  output,
  outputNode,
}: {
  id: string;
  task: ReactNode;
  lines: CodeSeg[][];
  /** Output to show when everything is correct. */
  output?: string;
  outputNode?: ReactNode;
}) {
  const { award } = useProgress();
  const blanks = lines.flat().filter((s): s is Blank => typeof s !== 'string');
  const [vals, setVals] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const allFilled = blanks.every((b) => vals[b.id]);
  const wrong = blanks.filter((b) => vals[b.id] && vals[b.id] !== b.answer);
  const allRight = checked && blanks.every((b) => vals[b.id] === b.answer);

  const check = () => {
    setChecked(true);
    if (blanks.every((b) => vals[b.id] === b.answer)) award(`blanks-${id}`, 15, 'Completed the code');
  };

  return (
    <div className="blanks">
      <div className="blanks-task">
        <Robot mood={allRight ? 'celebrate' : checked && wrong.length ? 'sad' : 'think'} size={48} key={`${checked}-${wrong.length}-${allRight}`} />
        <div>{task}</div>
      </div>
      <div className="code blanks-code">
        {lines.map((segs, li) => (
          <div className="code-line" key={li}>
            <span className="ln">{li + 1}</span>
            <span>
              {segs.map((seg, si) =>
                typeof seg === 'string' ? (
                  <span key={si}>{highlight(seg, 'c')}</span>
                ) : (
                  <select
                    key={si}
                    id={`blank-${id}-${seg.id}`}
                    aria-label={`Blank ${seg.id}`}
                    className={`blank ${checked && vals[seg.id] ? (vals[seg.id] === seg.answer ? 'ok' : 'bad') : ''} ${vals[seg.id] ? '' : 'empty'}`}
                    value={vals[seg.id] ?? ''}
                    onChange={(e) => {
                      setVals((v) => ({ ...v, [seg.id]: e.target.value }));
                      setChecked(false);
                    }}
                  >
                    <option value="" disabled>
                      ?
                    </option>
                    {seg.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ),
              )}
            </span>
          </div>
        ))}
      </div>
      <div className="row">
        <button className="btn btn-primary" onClick={check} disabled={!allFilled}>
          <Check /> Check my code
        </button>
        <span className="text-sm muted">{allFilled ? '' : `Fill all ${blanks.length} blanks first.`}</span>
      </div>
      {checked && wrong.length > 0 && (
        <div className="stack-sm anim-fade-up" style={{ gap: 6 }}>
          {wrong.map((b) => (
            <div className="diag error" key={b.id}>
              <span>
                <b>{vals[b.id]}</b> is not right here. {b.hint}
              </span>
            </div>
          ))}
        </div>
      )}
      {allRight && (
        <div className="blanks-done anim-pop">
          <Confetti />
          <b>Perfect! Your program compiles and runs.</b>
          {output !== undefined && <div className="out-screen">{output}</div>}
          {outputNode}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cheat sheet and doubts
// ---------------------------------------------------------------------------

export function CheatSheet({ title, rows, trick }: { title: string; rows: { left: ReactNode; right: ReactNode }[]; trick?: ReactNode }) {
  return (
    <div className="cheat">
      <div className="cheat-head">
        <b>{title}</b>
        <span className="badge">Screenshot this</span>
      </div>
      <div className="cheat-rows">
        {rows.map((r, i) => (
          <div className="cheat-row" key={i}>
            <div className="cheat-left">{r.left}</div>
            <div className="cheat-right">{r.right}</div>
          </div>
        ))}
      </div>
      {trick && (
        <div className="cheat-trick">
          <Robot mood="wave" size={44} />
          <div>
            <b>Memory trick</b>
            <div>{trick}</div>
          </div>
        </div>
      )}
    </div>
  );
}

export function Doubts({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className="doubts">
      {items.map((d) => (
        <details key={d.q}>
          <summary>
            <HelpCircle aria-hidden />
            <span>{d.q}</span>
            <Plus aria-hidden className="plus" />
          </summary>
          <div className="doubt-a anim-fade-up">{d.a}</div>
        </details>
      ))}
    </div>
  );
}

/** A simple labelled memory box used in story visuals. */
export function MemBox({ type, name, value, size = 1, note, bad }: { type: string; name?: string; value: string; size?: number; note?: string; bad?: boolean }) {
  return (
    <div className={`membox ${bad ? 'bad' : ''}`} style={{ minWidth: 70 + size * 22 }}>
      <span className="membox-type">{type}</span>
      <span className="membox-val anim-drop">{value}</span>
      {name && <span className="membox-name">{name}</span>}
      {note && <span className="membox-note">{note}</span>}
    </div>
  );
}

/** Formula card: the one pattern to remember. */
export function Formula({ label, code, parts }: { label: string; code: string; parts?: { text: string; explain: string; color: string }[] }) {
  return (
    <div className="formula">
      <span className="overline">{label}</span>
      <div className="formula-code">{highlight(code, 'c')}</div>
      {parts && (
        <div className="formula-parts">
          {parts.map((p) => (
            <div key={p.text} className="formula-part">
              <code style={{ borderColor: p.color, color: p.color }}>{p.text}</code>
              <span>{p.explain}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
