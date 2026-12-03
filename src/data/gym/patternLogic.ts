import type { PatternSpec, Puzzle } from './types';

const star = (b: boolean) => (b ? '*' : '');
const letter = (k: number) => String.fromCharCode(64 + k);
const nCr = (n: number, r: number) => {
  let v = 1;
  for (let k = 0; k < r; k++) v = (v * (n - k)) / (k + 1);
  return Math.round(v);
};

// ---------------------------------------------------------------- shapes
const RIGHT: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(c <= r),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("* ");', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['stars'],
  rowSay: (r) => `Row ${r}: the inner loop runs j = 1 to ${r}, so ${r} star${r > 1 ? 's' : ''}.`,
};
const INVERTED: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(c <= 6 - r),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5 - i + 1; j++)', '        printf("* ");', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['stars'],
  rowSay: (r) => `Row ${r}: 5 − ${r} + 1 = ${6 - r} stars. One less every row.`,
};
const HOLLOW_SQ: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(r === 1 || r === 5 || c === 1 || c === 5),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5; j++) {', '        if (i == 1 || i == 5 || j == 1 || j == 5)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => (r === 1 || r === 5 ? `Row ${r} is the top or bottom edge: every cell is a star.` : `Row ${r} is in the middle: only the first and last columns (the side walls).`),
};
const PYRAMID: PatternSpec = {
  rows: 5,
  cols: 9,
  cell: (r, c) => star(c >= 6 - r && c <= 4 + r),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int s = 1; s <= 5 - i; s++)', '        printf(" ");', '    for (int j = 1; j <= 2 * i - 1; j++)', '        printf("*");', '    printf("\\n");', '}'],
  lit: { space: 2, cell: 4 },
  table: ['spaces', 'stars'],
  rowSay: (r) => `Row ${r}: ${5 - r} space${5 - r === 1 ? '' : 's'} (5 − ${r}), then ${2 * r - 1} stars (2 × ${r} − 1).`,
};
const RIGHT_ALIGN: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(c >= 6 - r),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int s = 1; s <= 5 - i; s++)', '        printf("  ");', '    for (int j = 1; j <= i; j++)', '        printf("* ");', '    printf("\\n");', '}'],
  lit: { space: 2, cell: 4 },
  table: ['spaces', 'stars'],
  rowSay: (r) => `Row ${r}: ${5 - r} spaces then ${r} stars. Spaces + stars always make 5.`,
};
const FLOYD: PatternSpec = {
  rows: 6,
  cols: 6,
  cell: (r, c) => (c <= r ? String((r * (r - 1)) / 2 + c) : ''),
  code: ['int k = 1;', 'for (int i = 1; i <= 6; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", k++);', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['count', 'first', 'last'],
  rowSay: (r) => `Row ${r} holds ${r} numbers. Before it come 1 + 2 + … + ${r - 1} = ${(r * (r - 1)) / 2} numbers, so it starts at ${(r * (r - 1)) / 2 + 1}.`,
};
const BINARY: PatternSpec = {
  rows: 8,
  cols: 8,
  cell: (r, c) => (c <= r ? String((r + c) % 2 === 0 ? 1 : 0) : ''),
  code: ['for (int i = 1; i <= 8; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", (i + j) % 2 == 0 ? 1 : 0);', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['first', 'last'],
  rowSay: (r) => `Row ${r}: a cell is 1 when row + column is even. Row ${r} starts with ${(r + 1) % 2 === 0 ? 1 : 0}.`,
};
const LETTERS: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => (c <= r ? letter((r * (r - 1)) / 2 + c) : ''),
  code: ["char ch = 'A';", 'for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%c ", ch++);', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['count', 'first', 'last'],
  rowSay: (r) => `Row ${r}: ${r} letters, starting with letter number ${(r * (r - 1)) / 2 + 1} (${letter((r * (r - 1)) / 2 + 1)}).`,
};
const HOLLOW_TRI: PatternSpec = {
  rows: 6,
  cols: 6,
  cell: (r, c) => star(c <= r && (c === 1 || c === r || r === 6)),
  code: ['for (int i = 1; i <= 6; i++) {', '    for (int j = 1; j <= i; j++) {', '        if (j == 1 || j == i || i == 6)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => (r === 6 ? 'The last row is the bottom edge: all stars.' : r <= 2 ? `Row ${r}: the first and last columns are the same cells.` : `Row ${r}: only column 1 and column ${r} (the two slanted edges).`),
};
const XSHAPE: PatternSpec = {
  rows: 7,
  cols: 7,
  cell: (r, c) => star(c === r || c === 8 - r),
  code: ['for (int i = 1; i <= 7; i++) {', '    for (int j = 1; j <= 7; j++) {', '        if (j == i || j == 7 - i + 1)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => (r === 4 ? 'Row 4: both diagonals meet in the middle, column 4.' : `Row ${r}: column ${r} (one diagonal) and column ${8 - r} (the other).`),
};
const CHECKER: PatternSpec = {
  rows: 6,
  cols: 6,
  cell: (r, c) => star((r + c) % 2 === 0),
  code: ['for (int i = 1; i <= 6; i++) {', '    for (int j = 1; j <= 6; j++) {', '        if ((i + j) % 2 == 0)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => `Row ${r}: stars where ${r} + column is even: columns ${r % 2 === 1 ? '1, 3, 5' : '2, 4, 6'}.`,
};
const PASCAL: PatternSpec = {
  rows: 7,
  cols: 7,
  cell: (r, c) => (c <= r ? String(nCr(r - 1, c - 1)) : ''),
  code: ['for (int i = 0; i < 7; i++) {', '    int v = 1;', '    for (int j = 0; j <= i; j++) {', '        printf("%d ", v);', '        v = v * (i - j) / (j + 1);', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['count', 'last'],
  rowSay: (r) => (r <= 2 ? `Row ${r}: the edges are always 1.` : `Row ${r}: each inside number = the number above it + the number above-left. E.g. ${nCr(r - 2, 0)} + ${nCr(r - 2, 1)} = ${nCr(r - 1, 1)}.`),
};
const PALIN: PatternSpec = {
  rows: 6,
  cols: 11,
  cell: (r, c) => (c <= 2 * r - 1 ? String(c <= r ? c : 2 * r - c) : ''),
  code: ['for (int i = 1; i <= 6; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", j);', '    for (int j = i - 1; j >= 1; j--)', '        printf("%d ", j);', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['count', 'last'],
  rowSay: (r) => `Row ${r}: count up 1 … ${r}, then back down to 1: ${2 * r - 1} numbers.`,
};
const DIAMOND: PatternSpec = {
  rows: 7,
  cols: 7,
  cell: (r, c) => {
    const k = r <= 4 ? r : 8 - r;
    return star(c >= 5 - k && c <= 3 + k);
  },
  code: ['for (int i = 1; i <= 7; i++) {', '    int k = (i <= 4) ? i : 8 - i;', '    for (int s = 1; s <= 4 - k; s++)', '        printf(" ");', '    for (int j = 1; j <= 2 * k - 1; j++)', '        printf("*");', '    printf("\\n");', '}'],
  lit: { space: 3, cell: 5 },
  table: ['spaces', 'stars'],
  rowSay: (r) => {
    const k = r <= 4 ? r : 8 - r;
    return r <= 4 ? `Row ${r}: the top half is a pyramid: k = ${k}, ${4 - k} spaces, ${2 * k - 1} stars.` : `Row ${r}: the bottom half mirrors the top: k = 8 − ${r} = ${k}, so it copies row ${k}.`;
  },
};

// ---------------------------------------------------------------- "why" steps: arrows and highlights
const span = (r: number, a: number, b: number): [number, number][] => Array.from({ length: b - a + 1 }, (_, k) => [r, a + k]);
const steps = (r: number, a: number, b: number, label: string | ((c: number) => string)) =>
  Array.from({ length: b - a }, (_, k) => ({ from: [r, a + k] as [number, number], to: [r, a + k + 1] as [number, number], label: typeof label === 'string' ? label : label(a + k) }));
const where = (spec: PatternSpec, test: (r: number, c: number) => boolean): [number, number][] => {
  const out: [number, number][] = [];
  for (let r = 1; r <= spec.rows; r++) for (let c = 1; c <= spec.cols; c++) if (spec.cell(r, c) && test(r, c)) out.push([r, c]);
  return out;
};

RIGHT.relations = [{ say: 'Look at row 4: the inner loop runs j = 1, 2, 3, 4. Row number = number of stars.', cells: span(4, 1, 4), tag: 'row 4 → 4 stars' }];
INVERTED.relations = [{ say: 'Row 2 has 4 stars and row 4 has 2: each row loses one star. Stars = 5 − i + 1.', cells: [...span(2, 1, 4), ...span(4, 1, 2)], tag: 'stars = n − i + 1' }];
HOLLOW_SQ.relations = [
  { say: 'The top and bottom rows are full: i == 1 or i == n.', cells: [...span(1, 1, 5), ...span(5, 1, 5)], tag: 'i == 1 || i == n' },
  { say: 'In between, only the side walls: j == 1 or j == n.', cells: [...span(2, 1, 1), ...span(3, 1, 1), ...span(4, 1, 1), [2, 5], [3, 5], [4, 5]], tag: 'j == 1 || j == n' },
];
PYRAMID.relations = [
  { say: 'Row 3 in detail: first 5 − 3 = 2 blanks…', cells: span(3, 1, 2), tag: 'spaces = n − i = 2' },
  { say: '…then 2 × 3 − 1 = 5 stars. Each row adds 2 stars: one on each side.', cells: span(3, 3, 7), tag: 'stars = 2i − 1 = 5' },
  { say: 'Every row grows by 2: 1 → 3 → 5 → 7 → 9.', arcs: [1, 2, 3, 4].map((r) => ({ from: [r, 5] as [number, number], to: [r + 1, 5] as [number, number], label: '+2' })) },
];
RIGHT_ALIGN.relations = [
  { say: 'Row 3: 2 blanks first…', cells: span(3, 1, 2), tag: 'spaces = 5 − 3 = 2' },
  { say: '…then 3 stars. Blanks + stars = 5 in every row, so spaces = n − i.', cells: span(3, 3, 5), tag: 'stars = i = 3' },
];
FLOYD.relations = [
  { say: 'Inside a row, every number is one more than the one before.', arcs: steps(4, 1, 4, '+1') },
  { say: 'The count continues into the next row: after 10 comes 11 at the start of row 5.', arcs: [{ from: [4, 4], to: [5, 1], label: '+1' }] },
  { say: 'Rows 1–5 use 1 + 2 + 3 + 4 + 5 = 15 numbers, so row 6 starts at 16: 16, 17, 18.', cells: span(6, 1, 3), tag: 'row 6: 16, 17, 18' },
];
BINARY.relations = [
  { say: 'Along a row the digits flip: 1 0 1 0 …', arcs: steps(5, 1, 5, 'flip') },
  { say: 'The 1s are exactly the cells where row + column is even.', cells: where(BINARY, (r, c) => (r + c) % 2 === 0 && r <= 5), tag: '(i + j) even → 1' },
];
LETTERS.relations = [
  { say: 'Each letter is the next one in the alphabet…', arcs: steps(4, 1, 4, 'next') },
  { say: '…and it carries on into the next row: after J comes K.', arcs: [{ from: [4, 4], to: [5, 1], label: 'next' }] },
];
HOLLOW_TRI.relations = [
  { say: 'Edge 1: the left side, j == 1.', cells: where(HOLLOW_TRI, (_, c) => c === 1), tag: 'j == 1' },
  { say: 'Edge 2: the slanted side, j == i.', cells: where(HOLLOW_TRI, (r, c) => c === r), tag: 'j == i' },
  { say: 'Edge 3: the bottom row, i == n.', cells: where(HOLLOW_TRI, (r) => r === 6), tag: 'i == n' },
  { say: 'A cell is a star if it is on ANY edge, so the three tests are joined with ||.', cells: where(HOLLOW_TRI, () => true), tag: 'j == 1 || j == i || i == n' },
];
XSHAPE.relations = [
  { say: 'One diagonal: column = row.', cells: where(XSHAPE, (r, c) => c === r), tag: 'j == i' },
  { say: 'The other: row 1 → column 7, row 2 → column 6 … column = n − i + 1.', cells: where(XSHAPE, (r, c) => c === 8 - r), tag: 'j == n − i + 1' },
];
CHECKER.relations = [
  { say: 'Add row + column for some stars: (1,1) → 2, (1,3) → 4, (2,2) → 4. All even!', cells: [[1, 1], [1, 3], [2, 2]], tag: 'i + j even → star' },
  { say: 'And the blanks: (1,2) → 3, (2,1) → 3. Odd. So test (i + j) % 2 == 0.', cells: [[1, 2], [2, 1]], tag: 'i + j odd → blank' },
];
PASCAL.relations = [
  { say: 'Every inside number is the two numbers above it added: 4 + 6 = 10.', arcs: [{ from: [5, 2], to: [6, 3], label: '4' }, { from: [5, 3], to: [6, 3], label: '+ 6' }] },
  { say: 'So row 7, column 3 = 5 + 10 = 15.', arcs: [{ from: [6, 2], to: [7, 3], label: '5' }, { from: [6, 3], to: [7, 3], label: '+ 10' }] },
];
PALIN.relations = [
  { say: 'Row 6 climbs up one at a time to the middle (6)…', arcs: steps(6, 1, 6, '+1') },
  { say: '…then walks back down. Column 9 is 3.', arcs: steps(6, 6, 9, '−1') },
];
DIAMOND.relations = [
  { say: 'The bottom half is a mirror: row 5 is a copy of row 3.', cells: [...where(DIAMOND, (r) => r === 3), ...where(DIAMOND, (r) => r === 5)], tag: 'row 5 = row 3' },
  { say: 'Row 6 = row 2 and row 7 = row 1. In code: k = (i <= 4) ? i : 8 − i.', cells: [...where(DIAMOND, (r) => r === 1), ...where(DIAMOND, (r) => r === 7)], tag: 'k = 8 − i' },
];

// ---------------------------------------------------------------- more patterns
const REPEAT: PatternSpec = {
  rows: 7,
  cols: 7,
  cell: (r, c) => (c <= r ? String(r) : ''),
  code: ['for (int i = 1; i <= 7; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", i);', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['count', 'first'],
  rowSay: (r) => `Row ${r}: print i (${r}), ${r} time${r > 1 ? 's' : ''}.`,
  relations: [{ say: 'Every cell prints the ROW number i, and row i has i of them.', cells: span(4, 1, 4), tag: 'row 4 → 4 4 4 4' }],
};
const COUNT_UP: PatternSpec = {
  rows: 8,
  cols: 8,
  cell: (r, c) => (c <= r ? String(c) : ''),
  code: ['for (int i = 1; i <= 8; i++) {', '    for (int j = 1; j <= i; j++)', '        printf("%d ", j);', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['count', 'last'],
  rowSay: (r) => `Row ${r}: count 1 to ${r}.`,
  relations: [
    { say: 'Look DOWN a column: column 3 always shows 3.', cells: where({ rows: 8, cols: 8, cell: (r, c) => (c <= r ? 'x' : '') } as PatternSpec, (_, c) => c === 3), tag: 'cell = j (the column)' },
  ],
};
const MULT: PatternSpec = {
  rows: 8,
  cols: 8,
  cell: (r, c) => String(r * c),
  code: ['for (int i = 1; i <= 8; i++) {', '    for (int j = 1; j <= 8; j++)', '        printf("%3d", i * j);', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['first', 'last'],
  rowSay: (r) => `Row ${r} is the ${r} times table.`,
  relations: [
    { say: 'Row 3 is the 3 times table: it grows by 3 each step.', arcs: steps(3, 1, 5, '+3') },
    { say: 'So any cell is row × column: row 7, column 8 = 7 × 8 = 56.', cells: [[7, 8]], tag: 'cell = i × j' },
  ],
};
const UPPER: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(c >= r),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5; j++) {', '        if (j >= i)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['spaces', 'stars'],
  rowSay: (r) => `Row ${r}: stars from column ${r} to the end.`,
  relations: [
    { say: 'The diagonal: column = row.', cells: [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]], tag: 'j == i' },
    { say: 'Everything to the RIGHT of the diagonal is also a star: j >= i.', cells: where({ rows: 5, cols: 5, cell: (r, c) => (c > r ? 'x' : '') } as PatternSpec, () => true), tag: 'j > i' },
  ],
};
const ANTI: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(r + c <= 6),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5; j++) {', '        if (i + j <= 5 + 1)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => `Row ${r}: stars while i + j ≤ 6, so up to column ${6 - r}.`,
  relations: [
    { say: 'The slanted edge: (1,5), (2,4), (3,3)… every one has i + j = 6.', cells: [[1, 5], [2, 4], [3, 3], [4, 2], [5, 1]], tag: 'i + j == n + 1' },
    { say: 'All stars are on or above that edge: i + j ≤ n + 1.', cells: where({ rows: 5, cols: 5, cell: (r, c) => (r + c <= 6 ? 'x' : '') } as PatternSpec, () => true), tag: 'i + j <= n + 1' },
  ],
};
const PLUS: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => star(r === 3 || c === 3),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5; j++) {', '        if (i == 3 || j == 3)', '            printf("* ");', '        else', '            printf("  ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['stars'],
  rowSay: (r) => (r === 3 ? 'Row 3 is the middle row: all stars.' : `Row ${r}: only the middle column.`),
  relations: [
    { say: 'The middle ROW: i == 3.', cells: span(3, 1, 5), tag: 'i == 3' },
    { say: 'The middle COLUMN: j == 3. Either one makes a star: ||.', cells: [[1, 3], [2, 3], [3, 3], [4, 3], [5, 3]], tag: 'j == 3' },
  ],
};
const ODD_TRI: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => (c <= r ? String(2 * ((r * (r - 1)) / 2 + c) - 1) : ''),
  code: ['int odd = 1;', 'for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= i; j++) {', '        printf("%d ", odd);', '        odd += 2;', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['count', 'first', 'last'],
  rowSay: (r) => `Row ${r}: the next ${r} odd numbers.`,
  relations: [
    { say: 'The odd numbers continue: +2 each step, across rows.', arcs: [...steps(3, 1, 3, '+2'), { from: [3, 3], to: [4, 1], label: '+2' }] },
    { say: 'Rows 1–4 use 10 odd numbers (up to 19). Row 5 starts at 21, so column 2 is 23.', cells: span(5, 1, 2), tag: 'row 5: 21, 23' },
  ],
};
const BORDER: PatternSpec = {
  rows: 5,
  cols: 5,
  cell: (r, c) => (r === 1 || r === 5 || c === 1 || c === 5 ? '1' : '0'),
  code: ['for (int i = 1; i <= 5; i++) {', '    for (int j = 1; j <= 5; j++) {', '        if (i == 1 || i == 5 || j == 1 || j == 5)', '            printf("1 ");', '        else', '            printf("0 ");', '    }', '    printf("\\n");', '}'],
  lit: { cell: 3 },
  table: ['first', 'last'],
  rowSay: (r) => (r === 1 || r === 5 ? `Row ${r} is a border row: all 1.` : `Row ${r}: 1 at both ends, 0 inside.`),
  relations: [
    { say: 'Top and bottom rows: i == 1 or i == n.', cells: [...span(1, 1, 5), ...span(5, 1, 5)], tag: 'i == 1 || i == n' },
    { say: 'Left and right columns: j == 1 or j == n. Any border cell → 1.', cells: [[2, 1], [3, 1], [4, 1], [2, 5], [3, 5], [4, 5]], tag: 'j == 1 || j == n' },
  ],
};
const SNAKE: PatternSpec = {
  rows: 6,
  cols: 4,
  cell: (r, c) => String(r % 2 === 1 ? (r - 1) * 4 + c : r * 4 - c + 1),
  code: ['for (int i = 1; i <= 6; i++) {', '    for (int j = 1; j <= 4; j++) {', '        if (i % 2 == 1) printf("%3d", (i - 1) * 4 + j);', '        else            printf("%3d", i * 4 - j + 1);', '    }', '    printf("\\n");', '}'],
  lit: { cell: 2 },
  table: ['first', 'last'],
  rowSay: (r) => (r % 2 === 1 ? `Row ${r} (odd): counts left → right.` : `Row ${r} (even): counts right ← left.`),
  relations: [
    { say: 'Odd rows count to the right…', arcs: steps(1, 1, 4, '+1') },
    { say: '…then the snake turns: even rows count to the LEFT, from 8 down to 5.', arcs: [{ from: [1, 4], to: [2, 4], label: '+1' }, { from: [2, 4], to: [2, 3], label: '+1' }, { from: [2, 3], to: [2, 2], label: '+1' }, { from: [2, 2], to: [2, 1], label: '+1' }] },
    { say: 'Row 6 is even: it holds 21–24 written backwards, 24 23 22 21. Column 2 is 23.', cells: span(6, 1, 2), tag: 'row 6: 24, 23' },
  ],
};

const MORE: Puzzle[] = [
  { id: 'pp-repeat', kind: 'pvalue', level: 1, title: 'Repeat the row number', spec: REPEAT, shown: 4, r: 7, c: 4, rule: 'Every cell in row i prints i. Row 7 is 7 7 7 7 7 7 7.', hints: ['Which number appears in row 3?', 'In row i, every number is i.'] },
  { id: 'pp-count-up', kind: 'pvalue', level: 1, title: 'Counting rows', spec: COUNT_UP, shown: 4, r: 8, c: 6, rule: 'Each row counts 1, 2, 3 … so the cell in column j is just j.', hints: ['Look down one column: is the number the same?', 'Column 6 always shows 6.'] },
  { id: 'pp-mult', kind: 'pvalue', level: 2, title: 'Times table grid', spec: MULT, shown: 4, r: 7, c: 8, rule: 'Cell (i, j) = i × j. 7 × 8 = 56.', hints: ['Row 2 is the 2 times table, row 3 the 3 times table.', 'Multiply the row by the column.'] },
  { id: 'pp-upper', kind: 'prule', level: 2, title: 'Upper triangle', spec: UPPER, shown: 5, question: 'A cell (i, j) is a star when…', options: ['j >= i', 'j <= i', 'i + j <= n', 'j == i'], answer: 0, rule: 'Stars are on the diagonal (j == i) and to its right (j > i): j >= i.', hints: ['Row 3 starts at column 3.', 'Compare the column with the row for each star.'] },
  { id: 'pp-anti', kind: 'prule', level: 3, title: 'Slanted the other way', spec: ANTI, shown: 5, question: 'With n = 5, a cell (i, j) is a star when…', options: ['i + j <= n + 1', 'j <= i', 'i + j >= n', 'j >= i'], answer: 0, rule: 'On the slanted edge i + j = 6; every star is on or above it: i + j ≤ n + 1.', hints: ['Add i + j for the last star in each row.', 'They all add up to 6.'] },
  { id: 'pp-plus', kind: 'prule', level: 3, title: 'Plus sign', spec: PLUS, shown: 5, question: 'A cell (i, j) is a star when…', options: ['i == 3 || j == 3', 'i == 3 && j == 3', 'i == j', 'i + j == 6'], answer: 0, rule: 'The middle row OR the middle column: i == 3 || j == 3. (&& would give only the centre cell.)', hints: ['Which row is full? Which column is full?', 'A star needs only ONE of the two: ||.'] },
  { id: 'pp-odd-tri', kind: 'pvalue', level: 4, title: 'Odd number triangle', spec: ODD_TRI, shown: 3, r: 5, c: 2, rule: 'The odd numbers continue across rows. Row 5 starts at the 11th odd number, 21; column 2 is 23.', hints: ['Row 4 will be 13 15 17 19.', 'Row 5 starts at 21. Next odd number?'] },
  { id: 'pp-floyd-first', kind: 'prule', level: 4, title: 'First number of a row', spec: FLOYD, shown: 4, question: "In Floyd's triangle, what is the FIRST number of row i?", options: ['i(i − 1)/2 + 1', 'i²', '2i − 1', 'i + 1'], answer: 0, rule: 'Before row i come 1 + 2 + … + (i − 1) = i(i − 1)/2 numbers, so row i starts one after: i(i − 1)/2 + 1.', hints: ['Rows start with 1, 2, 4, 7 …', 'Test each formula with i = 4: which gives 7?'] },
  { id: 'pp-border', kind: 'prule', level: 5, title: 'Border of ones', spec: BORDER, shown: 5, question: 'With n = 5, the cell (i, j) prints 1 when…', options: ['i == 1 || i == n || j == 1 || j == n', 'i == 1 && j == 1', 'i == j', 'i == n || j == n'], answer: 0, rule: 'Any of the four borders: first/last row or first/last column, joined with ||.', hints: ['Which cells are 1? Only the outside frame.', 'There are four edges to test.'] },
  { id: 'pp-snake', kind: 'pvalue', level: 5, title: 'Snake numbers', spec: SNAKE, shown: 3, r: 6, c: 2, rule: 'Odd rows count left → right, even rows right → left. Row 6 holds 21–24 backwards: 24 23 22 21, so column 2 is 23.', hints: ['Row 4 will be 16 15 14 13.', 'Row 6 holds 21 to 24, but it runs right to left.'] },
];

const BASE: Puzzle[] = [
  // ---------------- level 1: complete the shape
  {
    id: 'pp-right',
    kind: 'pdraw',
    level: 1,
    title: 'Finish the triangle',
    spec: RIGHT,
    shown: 3,
    rule: 'Row i has i stars: the inner loop runs from 1 to i.',
    hints: ['Count the stars in rows 1, 2, 3. What will row 4 have?', 'Row 4 has 4 stars, row 5 has 5, all starting from the left.'],
  },
  {
    id: 'pp-inverted',
    kind: 'pdraw',
    level: 1,
    title: 'Upside-down triangle',
    spec: INVERTED,
    shown: 2,
    rule: 'Row i has 5 − i + 1 stars: one fewer each row.',
    hints: ['Row 1 has 5 stars, row 2 has 4. Keep going.', 'Row 3 → 3 stars, row 4 → 2, row 5 → 1.'],
  },
  {
    id: 'pp-hollow-square',
    kind: 'pdraw',
    level: 1,
    title: 'Hollow square',
    spec: HOLLOW_SQ,
    shown: 3,
    rule: 'A cell is a star if it is on an edge: first/last row or first/last column.',
    hints: ['The middle rows only have the two side walls.', 'Row 5 is the bottom edge: all stars.'],
  },
  // ---------------- level 2: count the rule
  {
    id: 'pp-pyr-stars',
    kind: 'prule',
    level: 2,
    title: 'Stars in a pyramid',
    spec: PYRAMID,
    shown: 5,
    question: 'How many stars are in row i?',
    options: ['2i − 1', 'i', '2i', 'i + 2'],
    answer: 0,
    rule: 'Stars: 1, 3, 5, 7, 9 … the odd numbers, which is 2i − 1.',
    hints: ['Write the counts: row 1 → 1, row 2 → 3, row 3 → 5.', 'Try each formula with i = 3: which gives 5?'],
  },
  {
    id: 'pp-pyr-spaces',
    kind: 'prule',
    level: 2,
    title: 'Spaces in a pyramid',
    spec: PYRAMID,
    shown: 5,
    question: 'With n = 5 rows, how many spaces come before the stars in row i?',
    options: ['n − i', 'i − 1', 'n − 2i', 'i'],
    answer: 0,
    rule: 'Spaces: 4, 3, 2, 1, 0: they shrink by one each row, which is n − i.',
    hints: ['Row 1 has 4 spaces, row 5 has 0.', 'Test with i = 1: which formula gives 4 when n = 5?'],
  },
  {
    id: 'pp-right-align',
    kind: 'prule',
    level: 2,
    title: 'Scale it up',
    spec: RIGHT_ALIGN,
    shown: 5,
    question: 'The same shape with 10 rows. How many spaces before the stars in row 8?',
    options: ['2', '8', '10', '7'],
    answer: 0,
    rule: 'Spaces + stars = n in every row, so spaces = n − i = 10 − 8 = 2.',
    hints: ['In the 5-row picture, row 3 has 2 spaces and 3 stars. Together?', 'Spaces = n − i.'],
  },
  // ---------------- level 3: number patterns
  {
    id: 'pp-floyd',
    kind: 'pvalue',
    level: 3,
    title: "Floyd's triangle",
    spec: FLOYD,
    shown: 4,
    r: 6,
    c: 3,
    rule: 'Row r starts after 1 + 2 + … + (r − 1) numbers. Row 6 starts at 16, so column 3 is 18.',
    hints: ['Row 5 will be 11 12 13 14 15.', 'Row 6 starts with 16. Count to column 3.'],
  },
  {
    id: 'pp-binary',
    kind: 'pvalue',
    level: 3,
    title: '0-1 triangle',
    spec: BINARY,
    shown: 4,
    r: 8,
    c: 5,
    rule: 'A cell is 1 when (row + column) is even. 8 + 5 = 13 is odd, so it is 0.',
    hints: ['Look down a column, or try adding the row and column numbers of the 1s.', 'Every 1 has row + column even.'],
  },
  {
    id: 'pp-letters',
    kind: 'pvalue',
    level: 3,
    title: 'Letter triangle',
    spec: LETTERS,
    shown: 3,
    r: 5,
    c: 2,
    rule: 'Letters continue across rows. Rows 1–4 use 1 + 2 + 3 + 4 = 10 letters, so row 5 starts at the 11th letter (K): column 2 is L.',
    hints: ['Row 4 will be G H I J.', 'Row 5 starts with K.'],
  },
  // ---------------- level 4: which cells are stars?
  {
    id: 'pp-hollow-tri',
    kind: 'prule',
    level: 4,
    title: 'Hollow triangle',
    spec: HOLLOW_TRI,
    shown: 6,
    question: 'Inside the j loop (j = 1 to i), a cell is a star when…',
    options: ['j == 1 || j == i || i == n', 'j == 1 && i == n', 'j <= i', 'i == j'],
    answer: 0,
    rule: 'Stars on the left edge (j == 1), the slanted edge (j == i) or the bottom row (i == n). Any of them: use ||.',
    hints: ['Which three edges does the picture have?', 'A star needs ANY one of the conditions: OR (||).'],
  },
  {
    id: 'pp-x',
    kind: 'prule',
    level: 4,
    title: 'The X',
    spec: XSHAPE,
    shown: 7,
    question: 'With n = 7, a cell (i, j) is a star when…',
    options: ['j == i || j == n − i + 1', 'j == i', 'i + j == n', 'j == i && j == n − i + 1'],
    answer: 0,
    rule: 'One diagonal is j == i, the other is j == n − i + 1 (row 1 → column 7). A star on either: ||.',
    hints: ['Row 1 has stars in columns 1 and 7. Row 2 in columns 2 and 6.', 'The second diagonal: 1 → 7, 2 → 6 … that is 8 − i.'],
  },
  {
    id: 'pp-checker',
    kind: 'prule',
    level: 4,
    title: 'Checkerboard',
    spec: CHECKER,
    shown: 6,
    question: 'A cell (i, j) is a star when…',
    options: ['(i + j) % 2 == 0', 'i % 2 == 0', 'j % 2 == 0', 'i == j'],
    answer: 0,
    rule: 'Stars and blanks alternate in both directions: the star cells have i + j even.',
    hints: ['Cell (1, 1) is a star, (1, 2) is not, (2, 2) is.', 'Add the row and column of each star.'],
  },
  // ---------------- level 5: harder
  {
    id: 'pp-pascal',
    kind: 'pvalue',
    level: 5,
    title: "Pascal's triangle",
    spec: PASCAL,
    shown: 5,
    r: 7,
    c: 3,
    rule: 'Each inside number is the sum of the two above it. Row 6 is 1 5 10 10 5 1, so row 7, column 3 = 5 + 10 = 15.',
    hints: ['Build row 6 first: it starts 1 5 …', 'Row 7, column 3 = (row 6, column 2) + (row 6, column 3).'],
  },
  {
    id: 'pp-palin',
    kind: 'pvalue',
    level: 5,
    title: 'Mirror numbers',
    spec: PALIN,
    shown: 4,
    r: 6,
    c: 9,
    rule: 'Row 6 is 1 2 3 4 5 6 5 4 3 2 1. Column 9 is 3 (after the middle, the value is 2r − c).',
    hints: ['Write out row 6 completely.', 'Count to the 9th number.'],
  },
  {
    id: 'pp-diamond',
    kind: 'pdraw',
    level: 5,
    title: 'Diamond',
    spec: DIAMOND,
    shown: 4,
    rule: 'The bottom half mirrors the top: row 5 = row 3, row 6 = row 2, row 7 = row 1.',
    hints: ['The middle row (row 4) is the widest. After it the rows get narrower.', 'Row 5 looks exactly like row 3.'],
  },
];

/** All pattern puzzles, easy to hard (5 per level). */
export const PATTERN_LOGIC: Puzzle[] = [1, 2, 3, 4, 5].flatMap((lv) => [...BASE, ...MORE].filter((p) => p.level === lv));
