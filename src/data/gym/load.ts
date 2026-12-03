import { useEffect, useState } from 'react';
import type { Puzzle, Track } from './types';

/** Downloads a track's puzzles once, and checks they match the public count and id prefix. */
const cache = new Map<string, Promise<Puzzle[]>>();
export function loadTrack(t: Track): Promise<Puzzle[]> {
  if (!t.load) return Promise.resolve([]);
  let p = cache.get(t.id);
  if (!p) {
    p = t.load().then((ps) => {
      if (import.meta.env.DEV && (ps.length !== t.count || ps.some((x) => !x.id.startsWith(t.prefix ?? ''))))
        console.error(`Logic gym: update count/prefix of track "${t.id}" in tracks.ts (has ${ps.length} puzzles).`);
      return ps;
    });
    p.catch(() => cache.delete(t.id)); // a refused download (no plan) can be tried again after paying
    cache.set(t.id, p);
  }
  return p;
}

/** One track's puzzles: null while loading; failed when the server refused (plan) or the network failed. */
export function useTrackPuzzles(t?: Track) {
  const [state, setState] = useState<{ puzzles: Puzzle[] | null; failed: boolean }>({ puzzles: null, failed: false });
  useEffect(() => {
    let alive = true;
    setState({ puzzles: null, failed: false });
    if (t) loadTrack(t).then((puzzles) => alive && setState({ puzzles, failed: false }), () => alive && setState({ puzzles: null, failed: true }));
    return () => {
      alive = false;
    };
  }, [t]);
  return state;
}

/** Puzzles of several tracks together (for the daily workout). Tracks that fail to load are skipped. */
export function usePuzzlePool(tracks: Track[]) {
  const [pool, setPool] = useState<{ p: Puzzle; t: Track }[] | null>(null);
  const key = tracks.map((t) => t.id).join(',');
  useEffect(() => {
    let alive = true;
    Promise.all(tracks.map((t) => loadTrack(t).then((ps) => ps.map((p) => ({ p, t })), () => []))).then((all) => alive && setPool(all.flat()));
    return () => {
      alive = false;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return pool;
}
