import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { SceneStage, type SArrow, type SBox, type SFrame, type SGroup, type SText } from './MemScene';

/** One picture of a story animation: the same boxes and arrows as the lesson's big animation, plus a short caption. */
export interface StoryFrame {
  boxes: SBox[];
  arrows?: SArrow[];
  groups?: SGroup[];
  texts?: SText[];
  /** a few words under the picture: what changed in this frame */
  cap?: string;
}

/**
 * A small, calm animation for a story page: 2–5 frames on a loop, about 1.6 s each.
 * It crops itself to what the frames use and shrinks to fit narrow screens.
 */
export function StoryScene({ frames, ms = 1600, maxW = 760 }: { frames: StoryFrame[]; ms?: number; maxW?: number }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  useEffect(() => {
    if (!playing || reduce || frames.length < 2) return;
    // the last frame stays a little longer, so the result can be read before the loop starts again
    const id = window.setTimeout(() => setT((x) => (x + 1) % frames.length), t === frames.length - 1 ? ms * 1.6 : ms);
    return () => window.clearTimeout(id);
  }, [playing, t, frames.length, ms, reduce]);

  const box = useMemo(() => {
    let top = Infinity;
    let left = Infinity;
    let bottom = 0;
    let right = 0;
    for (const f of frames) {
      for (const b of f.boxes) {
        top = Math.min(top, b.y - (b.name ? 18 : 0));
        left = Math.min(left, b.x);
        bottom = Math.max(bottom, b.y + (b.h ?? 40) + (b.addr ? 18 : 0));
        right = Math.max(right, b.x + (b.w ?? 64));
      }
      for (const x of f.texts ?? []) {
        top = Math.min(top, x.y - 4);
        left = Math.min(left, x.x);
        bottom = Math.max(bottom, x.y + 22);
        right = Math.max(right, x.x + x.text.length * 8.5);
      }
      for (const g of f.groups ?? []) {
        top = Math.min(top, g.y - 4);
        left = Math.min(left, g.x);
        bottom = Math.max(bottom, g.y + g.h + 8);
        right = Math.max(right, g.x + g.w);
      }
      if ((f.arrows ?? []).some((a) => a.via === 'bottom')) bottom += 46;
      if ((f.arrows ?? []).some((a) => a.via === 'top')) top -= 46;
    }
    if (!isFinite(top)) return { top: 0, left: 0, w: 300, h: 120 };
    const tp = top - 10;
    const lf = left - 12;
    return { top: tp, left: lf, w: right - lf + 12, h: bottom - tp + 10 };
  }, [frames]);

  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, (Math.min(e.contentRect.width, maxW) - 4) / box.w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [box.w, maxW]);

  const f = frames[t];
  const frame: SFrame = { boxes: f.boxes, arrows: f.arrows, groups: f.groups, texts: f.texts, line: -1, say: '' };
  return (
    <div className="story-scene" ref={ref}>
      <div className="story-scene-stage" style={{ width: box.w * scale, height: box.h * scale }}>
        <div style={{ width: box.w, height: box.h, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden' }}>
          <div style={{ marginTop: -box.top, marginLeft: -box.left }}>
            <SceneStage f={frame} width={box.w + box.left} height={box.h + box.top} />
          </div>
        </div>
      </div>
      <div className="story-scene-foot">
        {frames.length > 1 && (
          <button type="button" className="story-scene-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause the picture' : 'Play the picture'}>
            {playing && !reduce ? <Pause /> : <Play />}
          </button>
        )}
        <span className="story-scene-cap" key={t} aria-live="polite">
          {f.cap}
        </span>
        {frames.length > 1 && (
          <span className="story-scene-dots" aria-hidden>
            {frames.map((_, k) => (
              <i key={k} className={k === t ? 'on' : ''} />
            ))}
          </span>
        )}
      </div>
    </div>
  );
}

/** Puts one StoryScene under each story page (frames[i] belongs to page i). */
export function withScenes<P extends { visual?: ReactNode }>(panels: P[], frames: StoryFrame[][]): P[] {
  return panels.map((p, i) => (frames[i]?.length ? { ...p, visual: <StoryScene frames={frames[i]} /> } : p));
}
