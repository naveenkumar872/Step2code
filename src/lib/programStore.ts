import { useSyncExternalStore } from 'react';
import { ns } from './userKey';

/**
 * The student's own C programs ("My programs"), kept in this browser for the signed-in account.
 * Used by the C playground, the Problems code step ("Save to My programs") and the My programs page.
 */
export interface Program {
  id: string;
  name: string;
  code: string;
  input: string;
  updatedAt: number;
  /** Where it came from, e.g. "Problem 3: Electricity bill". */
  from?: string;
}
export interface ProgramsData {
  current: string;
  programs: Program[];
}

export const MAX_PROGRAMS = 40;
export const BLANK_PROGRAM = '#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}';
const KEY = () => ns('s2c-c-programs');
const OLD_KEY = () => ns('s2c-c-playground');
export const newProgramId = () => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function read(firstCode: string, firstInput: string): ProgramsData {
  try {
    const s = JSON.parse(localStorage.getItem(KEY()) ?? 'null') as ProgramsData | null;
    if (s?.programs?.length) return s;
  } catch {
    /* fall through */
  }
  // first visit, or the older single-program save: turn it into "My first program"
  let code = firstCode;
  let input = firstInput;
  try {
    const old = JSON.parse(localStorage.getItem(OLD_KEY()) ?? 'null') as { code: string; input: string } | null;
    if (old?.code) ({ code, input } = old);
  } catch {
    /* ignore */
  }
  const p = { id: newProgramId(), name: 'My first program', code, input, updatedAt: Date.now() };
  return { current: p.id, programs: [p] };
}

let data: ProgramsData | null = null;
let dataKey = '';
let starter = { code: BLANK_PROGRAM, input: '' };
const subs = new Set<() => void>();

function get(): ProgramsData {
  if (!data || dataKey !== KEY()) {
    dataKey = KEY();
    data = read(starter.code, starter.input);
  }
  return data;
}
function commit(next: ProgramsData) {
  data = next;
  try {
    localStorage.setItem(KEY(), JSON.stringify(next));
  } catch {
    /* storage blocked: kept until the page closes */
  }
  subs.forEach((f) => f());
}

/** The code a brand-new student sees in the playground the first time. */
export function setFirstProgram(code: string, input: string) {
  starter = { code, input };
}

export function usePrograms(): ProgramsData {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    get,
    get,
  );
}

export function openProgram(id: string) {
  const d = get();
  if (d.programs.some((p) => p.id === id)) commit({ ...d, current: id });
}

export function updateProgram(id: string, patch: Partial<Program>) {
  const d = get();
  commit({ ...d, programs: d.programs.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: Date.now() } : p)) });
}

/** Adds a program and opens it. Returns its final name, or null when the list is full. */
export function createProgram(name: string, code = BLANK_PROGRAM, input = '', from?: string): string | null {
  const d = get();
  if (d.programs.length >= MAX_PROGRAMS) return null;
  const taken = new Set(d.programs.map((p) => p.name));
  let n = name.trim().slice(0, 40) || 'My program';
  for (let k = 2; taken.has(n); k++) n = `${name} ${k}`;
  const p: Program = { id: newProgramId(), name: n, code, input, updatedAt: Date.now(), ...(from ? { from } : {}) };
  commit({ current: p.id, programs: [p, ...d.programs] });
  return n;
}

/** Saves code under a name: updates the program with that name if it exists, else creates it. */
export function saveProgramAs(name: string, code: string, input = '', from?: string): { name: string; created: boolean } | null {
  const d = get();
  const same = d.programs.find((p) => p.name === name);
  if (same) {
    commit({ ...d, programs: d.programs.map((p) => (p.id === same.id ? { ...p, code, input, from: from ?? p.from, updatedAt: Date.now() } : p)) });
    return { name, created: false };
  }
  const n = createProgram(name, code, input, from);
  return n ? { name: n, created: true } : null;
}

export function deleteProgram(id: string) {
  const d = get();
  const rest = d.programs.filter((p) => p.id !== id);
  if (!rest.length) {
    const p = { id: newProgramId(), name: 'My program', code: BLANK_PROGRAM, input: '', updatedAt: Date.now() };
    commit({ current: p.id, programs: [p] });
    return;
  }
  commit({ current: d.current === id ? rest[0].id : d.current, programs: rest });
}

/** "Lab 3 — Q2!" → "lab-3-q2.c" */
export const cFileName = (name: string) => `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'program'}.c`;

/** Saves the code as a .c file on the student's device. */
export function downloadC(name: string, code: string) {
  const blob = new Blob([code.endsWith('\n') ? code : `${code}\n`], { type: 'text/x-csrc' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = cFileName(name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return cFileName(name);
}
