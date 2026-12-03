import type { Puzzle, Track } from './types';

// Puzzles are NOT imported here: each track's puzzles are a separate file, downloaded only when needed.
// On the live site the server sends a Premium track's file only to students whose plan includes it.
// count and prefix are public (for progress counts without downloading the puzzles).

/** Every skill track in the Logic gym. Tracks without puzzles are coming next. */
export const TRACKS: Track[] = [
  { id: 'patterns', title: 'Patterns: find the rule', blurb: 'Star, number and letter patterns: draw the next rows, find the formula for row i, and the condition for each cell.', skill: 'Pattern', icon: '✳️', inC: { text: 'Row rules and cell conditions are exactly what goes into nested loops.', slug: 'pattern-printing' }, count: 25, prefix: 'pp-', load: () => import('./patternLogic').then((m) => m.PATTERN_LOGIC) },
  { id: 'strategies', title: 'Thinking strategies', blurb: 'Try small cases, work backwards, break it into parts, find what never changes: the moves good problem solvers use.', skill: 'Strategy', icon: '🧠', inC: { text: 'Plan the solution with these moves before you write any code.', slug: 'what-is-dsa' }, count: 15, prefix: 'st-', load: () => import('./strategies').then((m) => m.STRATEGIES) },
  { id: 'challenges', title: 'Thinking challenges', blurb: '20 brain-teasers from easy to hard: read carefully, imagine the worst case, assume and check, think in binary.', skill: 'Strategy', icon: '🏆', inC: { text: 'Careful reading, edge cases and checking every condition are what hidden test cases demand.', slug: 'what-is-dsa' }, count: 20, prefix: 'tc-', load: () => import('./challenges').then((m) => m.CHALLENGES) },
  { id: 'odd-one-out', title: 'Odd one out & grouping', blurb: 'Find what does not belong, and sort things into groups by a rule.', skill: 'Compare', icon: '🧺', inC: { text: 'Deciding which group something belongs to is an if / else.', slug: 'if-else' } },
  { id: 'machines', title: 'Input → output machines', blurb: 'A machine turns 3 into 10 and 5 into 26. Work out what it does.', skill: 'Pattern', icon: '⚙️', inC: { text: 'A machine with a rule is a function with a return value.', slug: 'return-values' } },
  { id: 'trace', title: 'Follow the steps', blurb: 'Run flowcharts and step lists exactly like a computer would.', skill: 'Trace', icon: '🧭', inC: { text: 'Following steps by hand is a dry run (Trace it).', slug: 'tracing-loops' } },
  { id: 'order', title: 'Put the steps in order', blurb: 'From making tea to finding the biggest number: arrange the steps.', skill: 'Sequence', icon: '🪜', inC: { text: 'The order of statements decides what a program does.', slug: 'what-is-a-program' } },
  { id: 'robot', title: 'Guide Bit the robot', blurb: 'Give Bit commands (forward, turn, repeat, if wall) to reach the goal.', skill: 'Sequence', icon: '🤖', inC: { text: 'repeat and if wall are loops and conditions.', slug: 'what-is-a-loop' } },
  { id: 'true-false', title: 'True or false', blurb: 'AND, OR, NOT switches, truth tables and "who is lying?" puzzles.', skill: 'Deduce', icon: '💡', inC: { text: '&&, || and ! inside conditions.', slug: 'relational-logical' } },
  { id: 'numbers', title: 'Number sense', blurb: 'Remainders, even and odd, digits and divisibility: tricks programs use.', skill: 'Number', icon: '➗', inC: { text: '% and / are the tools for digits and divisibility.', slug: 'arithmetic-operators' } },
  { id: 'count', title: 'Count it', blurb: 'How many times does it happen? Handshakes, rows of seats, repeats inside repeats.', skill: 'Number', icon: '🧮', inC: { text: 'Counting how often something runs is the heart of Big-O.', slug: 'nested-loops' } },
  { id: 'search-sort', title: 'Search & sort smart', blurb: 'Fewest guesses, the heavy ball on a balance, fewest swaps.', skill: 'Deduce', icon: '⚖️', inC: { text: 'These are binary search and sorting in disguise.', slug: 'binary-search' } },
  { id: 'grids', title: 'Grid logic', blurb: 'Mini sudoku, magic squares and other rule-following grids.', skill: 'Deduce', icon: '🔲', inC: { text: 'Grids are 2D arrays; rules are conditions on rows and columns.', slug: '2d-arrays' } },
  { id: 'break-down', title: 'Break it down', blurb: 'Tower of Hanoi, stairs and other big problems made of smaller copies.', skill: 'Trace', icon: '🗼', inC: { text: 'Solving a problem with smaller copies of itself is recursion.', slug: 'recursion-basics' } },
  { id: 'series', title: 'Number & letter series', blurb: 'Placement aptitude: classic series questions (+3, ×2, squares, Fibonacci, letter skips, picture series).', skill: 'Aptitude', icon: '🔢', inC: { text: 'A rule repeated again and again is a loop.', slug: 'for-loop' }, count: 15, prefix: 'pat-', load: () => import('./series').then((m) => m.SERIES) },
  { id: 'binary', title: 'Binary & bits', blurb: 'On/off cards, counting in binary, and the secret number trick.', skill: 'Number', icon: '0️⃣', inC: { text: 'Every int is stored as bits.', slug: 'data-types' } },
];

export const findTrack = (id: string) => TRACKS.find((t) => t.id === id);
/** Tracks that have puzzles. */
export const OPEN_TRACKS = TRACKS.filter((t) => t.load);
/** How many puzzles of this track are solved (from the saved ids, without downloading the puzzles). */
export const solvedIn = (t: Track, solved: Record<string, unknown>) => (t.prefix ? Object.keys(solved).filter((id) => id.startsWith(t.prefix!)).length : 0);
export type { Puzzle };
