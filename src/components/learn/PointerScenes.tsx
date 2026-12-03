import { MemScene, SceneChooser, type SArrow, type SBox, type SFrame, type SGroup, type SText } from './MemScene';

const box = (id: string, x: number, y: number, text: string, more: Partial<SBox> = {}): SBox => ({ id, x, y, text, ...more });

// ===========================================================================
// Lesson 1: addresses, & and *
// ===========================================================================

const ADDR_CODE = ['int x = 10;', 'int *p;', 'p = &x;', '*p = 20;', 'printf("%d", *p);', 'int y = 5;', 'p = &y;'];

export function AddressScene() {
  const X = (text: string, hot = false) => box('x', 70, 70, text, { name: 'x', addr: '0x100', hot });
  const Y = (text: string, hot = false) => box('y', 290, 70, text, { name: 'y', addr: '0x104', hot });
  const P = (text: string, tone: SBox['tone'], hot = false) => box('p', 70, 230, text, { name: 'p (int *)', addr: '0x108', tone, hot, w: 84 });
  const legend: SText[] = [
    { id: 'l1', x: 420, y: 230, text: '&x = "address of x"', tone: 'big' },
    { id: 'l2', x: 420, y: 262, text: '*p = "the box p points to"', tone: 'big' },
  ];
  const frames: SFrame[] = [
    { boxes: [], texts: [{ id: 't0', x: 40, y: 120, text: 'Memory is a long street of boxes. Every box has an ADDRESS, like a house number.', tone: 'note' }], line: -1, say: <>Every variable lives in a box in memory, and every box has an <b>address</b> (a house number). Press Play.</>, out: '' },
    { boxes: [X('10', true)], line: 0, say: <><code>int x = 10;</code> makes a box called <b>x</b> at address <b>0x100</b> and puts 10 inside.</>, out: '' },
    { boxes: [X('10'), P('?', 'garbage', true)], line: 1, say: <><code>int *p;</code> makes a <b>pointer</b> p. A pointer is a box whose job is to hold an <b>address</b>. For now it holds garbage (red).</>, mood: 'think', out: '' },
    { boxes: [X('10'), P('0x100', 'ptr', true)], arrows: [{ from: 'p', to: 'x', tone: 'hot' }], texts: legend.slice(0, 1), line: 2, say: <><b>&x</b> means "the address of x" = 0x100. p stores it, so <b>p points to x</b>. We draw that as an arrow.</>, mood: 'happy', out: '' },
    { boxes: [X('20', true), P('0x100', 'ptr')], arrows: [{ from: 'p', to: 'x', tone: 'hot' }], texts: legend, line: 3, say: <><b>*p</b> means "the box p points to". <code>*p = 20</code> follows the arrow and writes 20 into <b>x</b>. We changed x without writing its name!</>, mood: 'work', out: '' },
    { boxes: [X('20', true), P('0x100', 'ptr')], arrows: [{ from: 'p', to: 'x', tone: 'hot' }], texts: legend, line: 4, say: <>To print *p, C follows the arrow and reads the box: <b>20</b>.</>, out: '20' },
    { boxes: [X('20'), Y('5', true), P('0x100', 'ptr')], arrows: [{ from: 'p', to: 'x' }], texts: legend, line: 5, say: <>A new box y at 0x104 holds 5.</>, out: '20' },
    { boxes: [X('20'), Y('5'), P('0x104', 'ptr', true)], arrows: [{ from: 'p', to: 'y', tone: 'hot' }], texts: legend, line: 6, say: <><code>p = &y</code>: now p holds y's address, so the arrow swings to <b>y</b>. One pointer can point to different boxes at different times.</>, mood: 'celebrate', out: '20' },
  ];
  return <MemScene id="ptr-address" code={ADDR_CODE} frames={frames} width={700} height={310} />;
}

// ===========================================================================
// Lesson 1: swap by value (fails) vs swap with pointers (works)
// ===========================================================================

export function SwapScene() {
  const mainG = (hot: boolean): SGroup => ({ id: 'main', x: 10, y: 30, w: 250, h: 150, title: 'main()', tone: hot ? 'running' : 'frame' });
  const swapG: SGroup = { id: 'swap', x: 330, y: 30, w: 330, h: 150, title: 'swap()', tone: 'running' };
  const xb = (v: string, hot = false) => box('x', 40, 90, v, { name: 'x', addr: '0x100', hot });
  const yb = (v: string, hot = false) => box('y', 160, 90, v, { name: 'y', addr: '0x104', hot });
  const ab = (v: string, ptr: boolean, hot = false) => box('a', 360, 90, v, { name: 'a', addr: '0x118', tone: ptr ? 'ptr' : 'val', hot, w: ptr ? 76 : 64 });
  const bb = (v: string, ptr: boolean, hot = false) => box('b', 460, 90, v, { name: 'b', addr: '0x120', tone: ptr ? 'ptr' : 'val', hot, w: ptr ? 76 : 64 });
  const tb = (v: string, hot = false) => box('t', 570, 90, v, { name: 't', addr: '0x128', hot });

  const valCode = ['void swap(int a, int b) {', '    int t = a;', '    a = b;', '    b = t;', '}', 'int main() {', '    int x = 5, y = 9;', '    swap(x, y);', '    printf("%d %d", x, y);', '}'];
  const valFrames: SFrame[] = [
    { boxes: [xb('5', true), yb('9', true)], groups: [mainG(true)], line: 6, say: <>main makes x = 5 and y = 9.</>, out: '' },
    { boxes: [xb('5'), yb('9'), ab('5', false, true), bb('9', false, true)], groups: [mainG(false), swapG], arrows: [{ from: 'x', to: 'a', tone: 'copy', via: 'top' }, { from: 'y', to: 'b', tone: 'copy', via: 'bottom' }], line: 7, say: <>swap(x, y) gets <b>COPIES</b>: new boxes a = 5 and b = 9 inside swap. They are NOT x and y.</>, mood: 'think', out: '' },
    { boxes: [xb('5'), yb('9'), ab('5', false), bb('9', false), tb('5', true)], groups: [mainG(false), swapG], line: 1, say: <>t = a: t = 5.</>, out: '' },
    { boxes: [xb('5'), yb('9'), ab('9', false, true), bb('9', false), tb('5')], groups: [mainG(false), swapG], line: 2, say: <>a = b: the COPY a becomes 9. x is still 5!</>, out: '' },
    { boxes: [xb('5'), yb('9'), ab('9', false), bb('5', false, true), tb('5')], groups: [mainG(false), swapG], line: 3, say: <>b = t: the copy b becomes 5. Inside swap, a and b ARE swapped…</>, out: '' },
    { boxes: [xb('5', true), yb('9', true)], groups: [mainG(true)], line: 8, texts: [{ id: 'f', x: 300, y: 100, text: '✗ x and y did not change', tone: 'bad' }], say: <>…but swap ends and its boxes are thrown away. <b>x and y never changed</b>: prints 5 9. Copies can't change the originals.</>, mood: 'sad', out: '5 9' },
  ];

  const ptrCode = ['void swap(int *a, int *b) {', '    int t = *a;', '    *a = *b;', '    *b = t;', '}', 'int main() {', '    int x = 5, y = 9;', '    swap(&x, &y);', '    printf("%d %d", x, y);', '}'];
  const arr = (hot: 'a' | 'b' | ''): SArrow[] => [
    { from: 'a', to: 'x', tone: hot === 'a' ? 'hot' : 'normal', via: 'top' },
    { from: 'b', to: 'y', tone: hot === 'b' ? 'hot' : 'normal', via: 'bottom' },
  ];
  const ptrFrames: SFrame[] = [
    { boxes: [xb('5', true), yb('9', true)], groups: [mainG(true)], line: 6, say: <>main makes x = 5 and y = 9.</>, out: '' },
    { boxes: [xb('5'), yb('9'), ab('0x100', true, true), bb('0x104', true, true)], groups: [mainG(false), swapG], arrows: arr(''), line: 7, say: <>swap(&x, &y) passes the <b>ADDRESSES</b>. a holds 0x100 so a points to x; b points to y. Now swap can reach main's boxes!</>, mood: 'happy', out: '' },
    { boxes: [xb('5', true), yb('9'), ab('0x100', true), bb('0x104', true), tb('5', true)], groups: [mainG(false), swapG], arrows: arr('a'), line: 1, say: <>t = *a: follow arrow a to x and read it: t = 5.</>, out: '' },
    { boxes: [xb('9', true), yb('9'), ab('0x100', true), bb('0x104', true), tb('5')], groups: [mainG(false), swapG], arrows: arr('a'), line: 2, say: <>*a = *b: read through b (9) and write through a. <b>x itself becomes 9!</b></>, mood: 'work', out: '' },
    { boxes: [xb('9'), yb('5', true), ab('0x100', true), bb('0x104', true), tb('5')], groups: [mainG(false), swapG], arrows: arr('b'), line: 3, say: <>*b = t: write 5 through b, so <b>y becomes 5</b>.</>, mood: 'work', out: '' },
    { boxes: [xb('9', true), yb('5', true)], groups: [mainG(true)], line: 8, texts: [{ id: 'f', x: 300, y: 100, text: '✓ x and y really swapped', tone: 'good' }], say: <>swap's boxes disappear, but the changes were made in main's own boxes. Prints <b>9 5</b>. That's why scanf needs &x too!</>, mood: 'celebrate', out: '9 5' },
  ];
  return (
    <SceneChooser
      id="ptr-swap"
      width={690}
      height={230}
      examples={[
        { name: '✗ swap(x, y): copies', code: valCode, frames: valFrames },
        { name: '✓ swap(&x, &y): pointers', code: ptrCode, frames: ptrFrames },
      ]}
    />
  );
}

// ===========================================================================
// Lesson 2: pointers and arrays
// ===========================================================================

const PA_CODE = ['int a[5] = {10, 20, 30, 40, 50};', 'int *p = a;', 'printf("%d ", *(p + 2));', 'int sum = 0;', 'for (int i = 0; i < 5; i++) {', '    sum += *p;', '    p++;', '}'];

export function PtrArrayScene() {
  const vals = [10, 20, 30, 40, 50];
  const cx = (i: number) => 40 + i * 92;
  const cells = (hot = -1, done = -1): SBox[] =>
    vals.map((v, i) => box(`a${i}`, cx(i), 90, String(v), { name: `a[${i}]`, addr: `0x${(0x100 + i * 4).toString(16)}`, hot: i === hot, tone: i <= done ? 'good' : 'val', w: 70 }));
  const P = (i: number, hot = false) => box('p', cx(Math.min(i, 5)), 220, `0x${(0x100 + i * 4).toString(16)}`, { name: 'p', tone: i >= 5 ? 'ghost' : 'ptr', hot, w: 70 });
  const S = (v: string, hot = false) => box('sum', 520, 220, v, { name: 'sum', hot });
  const frames: SFrame[] = [
    { boxes: cells(), line: 0, say: <>An array is a row of boxes <b>right next to each other</b>. Each int takes 4 bytes, so the addresses go 0x100, 0x104, 0x108…</>, out: '' },
    { boxes: [...cells(0), P(0, true)], arrows: [{ from: 'p', to: 'a0', tone: 'hot' }], line: 1, say: <>The array's name <b>a</b> is the address of its first box. So <code>p = a</code> means p = &a[0] = 0x100.</>, mood: 'happy', out: '' },
    {
      boxes: [...cells(2), P(0), box('g', cx(2), 220, '0x108', { name: 'p + 2', tone: 'ghost' })],
      arrows: [{ from: 'p', to: 'a0' }, { from: 'g', to: 'a2', tone: 'ghost' }],
      texts: [{ id: 'm', x: 40, y: 300, text: 'p + 2 = 0x100 + 2 × 4 bytes = 0x108   →   *(p + 2) is a[2]', tone: 'big' }],
      line: 2,
      say: <><b>p + 2</b> jumps 2 <b>ints</b> ahead (8 bytes), not 2 bytes. So *(p + 2) is exactly a[2] = 30. In fact C turns <b>a[i] into *(a + i)</b>.</>,
      mood: 'think',
      out: '30 ',
    },
    { boxes: [...cells(), P(0), S('0', true)], arrows: [{ from: 'p', to: 'a0' }], line: 3, say: <>sum = 0. Now walk the array with the pointer.</>, out: '30 ' },
  ];
  let sum = 0;
  for (let i = 0; i < 5; i++) {
    sum += vals[i];
    frames.push({ boxes: [...cells(i, i - 1), P(i), S(String(sum), true)], arrows: [{ from: 'p', to: `a${i}`, tone: 'hot' }], line: 5, say: <>sum += *p: follow the arrow, read {vals[i]}. sum = {sum}.</>, out: '30 ' });
    frames.push({
      boxes: [...cells(-1, i), P(i + 1, true), S(String(sum))],
      arrows: i + 1 < 5 ? [{ from: 'p', to: `a${i + 1}`, tone: 'hot' }] : [],
      line: 6,
      say: i + 1 < 5 ? <>p++ moves p by ONE int: {`0x${(0x100 + i * 4).toString(16)}`} → {`0x${(0x104 + i * 4).toString(16)}`}. The arrow slides to a[{i + 1}].</> : <>p++ moves p just past the end (0x114). Holding that address is fine, but never read *p there: it is outside the array.</>,
      mood: i + 1 < 5 ? 'work' : 'think',
      out: '30 ',
    });
  }
  frames.push({ boxes: [...cells(-1, 4), P(5), S(String(sum), true)], line: 7, say: <>The loop is over: sum = {sum}. Walking with p++ is how C library functions like strlen move through memory.</>, mood: 'celebrate', out: '30 ' });
  return <MemScene id="ptr-array" code={PA_CODE} frames={frames} width={620} height={330} ms={1600} />;
}

// ===========================================================================
// Lesson 3: structs
// ===========================================================================

const ST_CODE = ['struct student {', '    int roll;', '    char grade;', '    float marks;', '};', 'struct student s = {7, \'A\', 88.5};', 's.marks = 91.0;', 'struct student *p = &s;', 'p->marks = p->marks + 2;', 'printf("%d %c %.1f", p->roll, s.grade, s.marks);'];

export function StructScene() {
  const card = (hot = false, ghost = false): SGroup => ({ id: 's', x: 30, y: 40, w: 300, h: 236, title: ghost ? 'struct student (just a design)' : 'struct student s', addr: ghost ? undefined : '0x100 … 12 bytes', tone: ghost ? 'zone' : 'struct', hot });
  const f = (id: string, y: number, text: string, addr: string, more: Partial<SBox> = {}) => box(`s.${id}`, 150, y, text, { addr, w: 90, ...more });
  const labels = (show: boolean): SText[] =>
    show
      ? [
          { id: 'r', x: 50, y: 82, text: 'roll  (int)', tone: 'note' },
          { id: 'g', x: 50, y: 136, text: 'grade (char)', tone: 'note' },
          { id: 'd', x: 50, y: 178, text: 'padding', tone: 'muted' },
          { id: 'm', x: 50, y: 222, text: 'marks (float)', tone: 'note' },
        ]
      : [];
  const fields = (roll: string, grade: string, marks: string, hot = '') => [
    f('roll', 70, roll, '0x100 (+0)', { hot: hot === 'roll' }),
    f('grade', 124, grade, '0x104 (+4)', { hot: hot === 'grade' }),
    f('pad', 170, '3 bytes', '', { tone: 'pad', h: 26 }),
    f('marks', 210, marks, '0x108 (+8)', { hot: hot === 'marks' }),
  ];
  const P = (hot = false) => box('p', 470, 130, '0x100', { name: 'p (struct student *)', tone: 'ptr', hot, w: 80 });
  const frames: SFrame[] = [
    { boxes: fields('', '', ''), groups: [card(false, true)], texts: labels(true), line: 0, say: <>A <b>struct</b> is a design for a new type that groups related data: one student has a roll number, a grade and marks. Defining it makes <b>no memory</b> yet.</>, out: '' },
    { boxes: fields('7', "'A'", '88.5'), groups: [card(true)], texts: labels(true), line: 5, say: <><code>struct student s = {'{'}7, 'A', 88.5{'}'}</code>: ONE block of memory with all three fields, filled in order. The 3 grey bytes are padding: C keeps the float on a 4-byte boundary.</>, mood: 'happy', out: '' },
    { boxes: fields('7', "'A'", '91.0', 'marks'), groups: [card()], texts: labels(true), line: 6, say: <>The <b>dot</b> picks a field: <code>s.marks = 91.0</code> changes only that field.</>, mood: 'work', out: '' },
    { boxes: [...fields('7', "'A'", '91.0'), P(true)], groups: [card()], texts: labels(true), arrows: [{ from: 'p', to: 's', tone: 'hot' }], line: 7, say: <>A pointer to a struct holds the address of the whole block: p = &s = 0x100.</>, out: '' },
    {
      boxes: [...fields('7', "'A'", '93.0', 'marks'), P()],
      groups: [card()],
      texts: [...labels(true), { id: 'eq', x: 360, y: 230, text: 'p->marks  =  (*p).marks', tone: 'big' }],
      arrows: [{ from: 'p', to: 's', tone: 'hot' }],
      line: 8,
      say: <><b>p-&gt;marks</b> means: follow the arrow to the struct, then take the marks field. It is a short way of writing <b>(*p).marks</b>. 91 + 2 = 93.</>,
      mood: 'work',
      out: '',
    },
    { boxes: [...fields('7', "'A'", '93.0'), P()], groups: [card()], texts: labels(true), arrows: [{ from: 'p', to: 's' }], line: 9, say: <>Use <b>.</b> with a struct variable (s.grade) and <b>-&gt;</b> with a pointer (p-&gt;roll).</>, mood: 'celebrate', out: "7 A 93.0" },
  ];
  return <MemScene id="ptr-struct" code={ST_CODE} frames={frames} width={640} height={300} />;
}

const TOP_CODE = ['struct student c[3] = {{1, 72}, {2, 91}, {3, 85}};', 'struct student *best = &c[0];', 'for (int i = 1; i < 3; i++)', '    if (c[i].marks > best->marks)', '        best = &c[i];', 'printf("Topper: roll %d", best->roll);'];

export function TopperScene() {
  const data = [
    { roll: 1, marks: 72 },
    { roll: 2, marks: 91 },
    { roll: 3, marks: 85 },
  ];
  const cards = (hot = -1, best = -1): { boxes: SBox[]; groups: SGroup[] } => ({
    groups: data.map((_, i) => ({ id: `c${i}`, x: 20 + i * 200, y: 120, w: 170, h: 120, title: `c[${i}]`, addr: `0x${(0x100 + i * 8).toString(16)}`, tone: i === best ? ('found' as const) : ('struct' as const), hot: i === hot })),
    boxes: data.flatMap((d, i) => [
      box(`c${i}.roll`, 40 + i * 200, 150, String(d.roll), { name: 'roll', w: 56 }),
      box(`c${i}.marks`, 110 + i * 200, 150, String(d.marks), { name: 'marks', w: 60, hot: i === hot }),
    ]),
  });
  const B = (i: number, hot = false) => box('best', 70 + i * 200, 20, '●', { name: 'best', tone: 'ptr', hot });
  const frames: SFrame[] = [];
  const push = (hot: number, best: number, line: number, say: SFrame['say'], mood: SFrame['mood'] = 'think', out = '') => {
    const c = cards(hot, best);
    frames.push({ ...c, boxes: [...c.boxes, ...(best >= 0 ? [B(best, line === 1 || line === 4)] : [])], arrows: best >= 0 ? [{ from: 'best', to: `c${best}`, tone: line === 1 || line === 4 ? 'hot' : 'normal' }] : [], line, say, mood, out });
  };
  push(-1, -1, 0, <>An <b>array of structs</b>: three students side by side in memory, each card is one struct student.</>, 'talk');
  push(-1, 0, 1, <>best points to the first student, c[0] (72 marks).</>, 'happy');
  push(1, 0, 3, <>Compare c[1].marks (91) with best-&gt;marks (72): 91 is bigger.</>);
  push(1, 1, 4, <>best = &c[1]: the arrow moves to the new topper.</>, 'work');
  push(2, 1, 3, <>Compare c[2].marks (85) with best-&gt;marks (91): not bigger, best stays.</>);
  push(-1, 1, 5, <>best-&gt;roll is 2. We found the topper without copying any struct, just by moving a pointer.</>, 'celebrate', 'Topper: roll 2');
  return <MemScene id="ptr-topper" code={TOP_CODE} frames={frames} width={620} height={270} />;
}

// ===========================================================================
// Lesson 4: malloc, free, dangling pointers, leaks
// ===========================================================================

export function HeapScene() {
  const zones = (): SGroup[] => [
    { id: 'stack', x: 10, y: 20, w: 200, h: 270, title: 'STACK (main)', tone: 'stack' },
    { id: 'heap', x: 270, y: 20, w: 400, h: 270, title: 'HEAP (malloc)', tone: 'heap' },
  ];
  // example 1: malloc, use, free
  const code1 = ['int n = 3;', 'int *a = malloc(n * sizeof(int));', 'for (int i = 0; i < n; i++)', '    a[i] = (i + 1) * 10;', 'free(a);', 'a = NULL;'];
  const N = box('n', 40, 70, '3', { name: 'n', addr: '0x100' });
  const A = (text: string, tone: SBox['tone'], hot = false) => box('a', 40, 170, text, { name: 'a (int *)', addr: '0x108', tone, hot, w: 80 });
  const blk = (v: string[], tone: 'node' | 'freed' = 'node', hot = -1): { g: SGroup; b: SBox[] } => ({
    g: { id: 'blk', x: 310, y: 130, w: 320, h: 100, title: tone === 'freed' ? 'freed: given back' : 'malloc: 12 bytes', addr: '0x1000', tone, hot: hot >= 0 },
    b: v.map((x, i) => box(`blk.${i}`, 330 + i * 100, 165, x, { name: `a[${i}]`, tone: tone === 'freed' ? 'freed' : x === '?' ? 'garbage' : 'heap', hot: i === hot })),
  });
  const f1: SFrame[] = [
    { boxes: [N], groups: zones(), line: 0, say: <>Local variables live on the <b>stack</b>; they vanish when the function ends. Some memory we want to ask for at run time, in any size: that comes from the <b>heap</b>.</>, out: '' },
  ];
  {
    const b = blk(['?', '?', '?']);
    f1.push({ boxes: [N, A('0x1000', 'ptr', true), ...b.b], groups: [...zones(), b.g], arrows: [{ from: 'a', to: 'blk', tone: 'hot' }], line: 1, say: <><b>malloc(3 × 4)</b> reserves 12 bytes on the heap and returns their address. a points there. The boxes hold garbage until we fill them. (If malloc fails it returns NULL: always check!)</>, mood: 'happy', out: '' });
  }
  for (let i = 0; i < 3; i++) {
    const v = ['?', '?', '?'].map((x, k) => (k <= i ? String((k + 1) * 10) : x));
    const b = blk(v, 'node', i);
    f1.push({ boxes: [N, A('0x1000', 'ptr'), ...b.b], groups: [...zones(), b.g], arrows: [{ from: 'a', to: 'blk' }], line: 3, say: <>a[{i}] = {(i + 1) * 10}: a pointer to heap memory works exactly like an array.</>, out: '' });
  }
  {
    const b = blk(['', '', ''], 'freed');
    f1.push({ boxes: [N, A('0x1000', 'bad', true), ...b.b], groups: [...zones(), b.g], arrows: [{ from: 'a', to: 'blk', tone: 'dangling' }], line: 4, say: <><b>free(a)</b> gives the 12 bytes back. But a STILL holds 0x1000: it is now a <b>dangling pointer</b> (red). Using *a now is a bug.</>, mood: 'think', out: '' });
    f1.push({ boxes: [N, A('NULL', 'null', true), ...b.b], groups: [...zones(), b.g], line: 5, say: <>Good habit: set a = NULL after free. A NULL pointer is easy to check; a dangling one is not.</>, mood: 'celebrate', out: '' });
  }
  // example 2: a memory leak
  const code2 = ['int *p = malloc(sizeof(int));', '*p = 5;', 'p = malloc(sizeof(int));   // oops', '*p = 7;', 'free(p);'];
  const P2 = (text: string, hot = false) => box('p', 40, 140, text, { name: 'p (int *)', tone: 'ptr', hot, w: 80 });
  const b1 = (v: string, tone: 'node' | 'lost' = 'node', hot = false): { g: SGroup; b: SBox } => ({ g: { id: 'b1', x: 320, y: 70, w: 130, h: 80, title: tone === 'lost' ? 'LEAKED' : 'block 1', addr: '0x1000', tone, hot }, b: box('b1.v', 350, 100, v, { tone: v === '?' ? 'garbage' : tone === 'lost' ? 'bad' : 'heap' }) });
  const b2 = (v: string, tone: 'node' | 'freed' = 'node', hot = false): { g: SGroup; b: SBox } => ({ g: { id: 'b2', x: 500, y: 170, w: 130, h: 80, title: tone === 'freed' ? 'freed' : 'block 2', addr: '0x1010', tone, hot }, b: box('b2.v', 530, 200, v, { tone: tone === 'freed' ? 'freed' : v === '?' ? 'garbage' : 'heap' }) });
  const f2: SFrame[] = [];
  {
    const x = b1('?', 'node', true);
    f2.push({ boxes: [P2('0x1000', true), x.b], groups: [...zones(), x.g], arrows: [{ from: 'p', to: 'b1', tone: 'hot' }], line: 0, say: <>malloc gives block 1; p points to it.</>, out: '' });
    const y = b1('5');
    f2.push({ boxes: [P2('0x1000'), y.b], groups: [...zones(), y.g], arrows: [{ from: 'p', to: 'b1' }], line: 1, say: <>*p = 5 stores 5 in block 1.</>, out: '' });
    const l = b1('5', 'lost');
    const z = b2('?', 'node', true);
    f2.push({ boxes: [P2('0x1010', true), l.b, z.b], groups: [...zones(), l.g, z.g], arrows: [{ from: 'p', to: 'b2', tone: 'hot' }], texts: [{ id: 'lk', x: 290, y: 160, text: 'no pointer reaches block 1 any more!', tone: 'bad' }], line: 2, say: <>p is given a NEW block, but block 1 was never freed. Now <b>no pointer knows its address</b>, so it can never be freed: a <b>memory leak</b>.</>, mood: 'sad', out: '' });
    const z2 = b2('7');
    f2.push({ boxes: [P2('0x1010'), l.b, z2.b], groups: [...zones(), l.g, z2.g], arrows: [{ from: 'p', to: 'b2' }], line: 3, say: <>*p = 7 goes into block 2.</>, out: '' });
    const z3 = b2('', 'freed');
    f2.push({ boxes: [P2('0x1010'), l.b, z3.b], groups: [...zones(), l.g, z3.g], arrows: [{ from: 'p', to: 'b2', tone: 'dangling' }], line: 4, say: <>free(p) frees block 2 only. Block 1 stays lost until the program ends. Rule: <b>free a block before you lose its address</b>. Programs that leak in a loop slowly eat all memory.</>, mood: 'think', out: '' });
  }
  return (
    <SceneChooser
      id="ptr-heap"
      width={690}
      height={310}
      examples={[
        { name: 'malloc → use → free', code: code1, frames: f1 },
        { name: '✗ Memory leak', code: code2, frames: f2 },
      ]}
    />
  );
}
