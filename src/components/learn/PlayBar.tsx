import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, StepBack, StepForward } from 'lucide-react';

export interface Player {
  t: number;
  total: number;
  playing: boolean;
  atEnd: boolean;
  speed: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  reset: () => void;
  setSpeed: (s: number) => void;
  goTo: (t: number) => void;
}

/**
 * Frame player for step animations. Frames are 0 … total − 1 (frame 0 is the starting picture).
 * Play / pause / step back / step forward / reset, with a speed setting.
 */
export function usePlayer(total: number, baseMs = 1300, onEnd?: () => void, autoPlay = false): Player {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const last = Math.max(0, total - 1);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;

  // a new frame list (other example) starts again from the beginning
  useEffect(() => {
    setT(0);
    setPlaying(autoPlay);
  }, [total]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!playing) return;
    if (t >= last) {
      setPlaying(false);
      endRef.current?.();
      return;
    }
    const id = window.setTimeout(() => setT((x) => Math.min(last, x + 1)), baseMs / speed);
    return () => window.clearTimeout(id);
  }, [playing, t, last, baseMs, speed]);

  return {
    t: Math.min(t, last),
    total,
    playing,
    atEnd: t >= last,
    speed,
    play: () => {
      if (t >= last) setT(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    toggle: () => {
      if (playing) setPlaying(false);
      else {
        if (t >= last) setT(0);
        setPlaying(true);
      }
    },
    next: () => {
      setPlaying(false);
      setT((x) => Math.min(last, x + 1));
    },
    prev: () => {
      setPlaying(false);
      setT((x) => Math.max(0, x - 1));
    },
    reset: () => {
      setPlaying(false);
      setT(0);
    },
    setSpeed,
    goTo: (x: number) => {
      setPlaying(false);
      setT(Math.max(0, Math.min(last, x)));
    },
  };
}

/** Play / pause, step back, step forward, reset, speed, and a clickable progress bar. */
export function PlayBar({ p, label = 'Step' }: { p: Player; label?: string }) {
  const pct = p.total > 1 ? (p.t / (p.total - 1)) * 100 : 100;
  return (
    <div className="playbar">
      <div className="playbar-btns">
        <button className="pb-btn" onClick={p.reset} title="Reset to the start" aria-label="Reset">
          <RotateCcw />
        </button>
        <button className="pb-btn" onClick={p.prev} disabled={p.t === 0} title="One step back" aria-label="Step back">
          <StepBack />
        </button>
        <button className={`pb-btn pb-main ${p.playing ? 'on' : ''}`} onClick={p.toggle} aria-label={p.playing ? 'Pause' : 'Play'}>
          {p.playing ? <Pause /> : <Play />}
          <span>{p.playing ? 'Pause' : p.atEnd && p.t > 0 ? 'Replay' : p.t > 0 ? 'Resume' : 'Play'}</span>
        </button>
        <button className="pb-btn" onClick={p.next} disabled={p.atEnd} title="One step forward" aria-label="Step forward">
          <StepForward />
        </button>
      </div>
      <div
        className="pb-track"
        role="slider"
        aria-label="Progress"
        aria-valuemin={0}
        aria-valuemax={p.total - 1}
        aria-valuenow={p.t}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          p.goTo(Math.round(((e.clientX - r.left) / r.width) * (p.total - 1)));
        }}
      >
        <span className="pb-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="pb-count">
        {label} <b>{p.t}</b> / {p.total - 1}
      </span>
      <div className="seg pb-speed" title="Speed">
        {[0.5, 1, 2].map((s) => (
          <button key={s} className={p.speed === s ? 'on' : ''} onClick={() => p.setSpeed(s)}>
            {s === 0.5 ? 'Slow' : s === 1 ? '1×' : 'Fast'}
          </button>
        ))}
      </div>
    </div>
  );
}
