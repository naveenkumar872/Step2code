import { useEffect, useState } from 'react';
import { Heart, Minus, Play, Plus, RotateCcw } from 'lucide-react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, MemBox, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { ExprStepper, ResultTable } from '@/components/learn/OpKit';
import { Robot } from '@/components/learn/Robot';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { mk, type Env } from '@/lib/cexpr';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const STEP_ENV: Env = { x: mk('int', 5), y: mk('int', 0) };
const SAME_ENV: Env = { x: mk('int', 5) };

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: '++ adds 1, -- takes 1 away',
    text: (
      <>
        Counting up or down by one is everywhere: likes on a post, lives in a game, students entering a class. <b>x++</b> adds 1 to x and <b>x--</b>{' '}
        subtracts 1.
      </>
    ),
    visual: (
      <>
        <MemBox type="int" name="likes" value="10" note="before" />
        <span className="arrow-big">likes++ →</span>
        <MemBox type="int" name="likes" value="11" note="after" />
      </>
    ),
  },
  {
    mood: 'work',
    title: 'Four ways to add 1',
    text: (
      <>
        On a line by itself, all four of these do exactly the same thing. ++ is just the shortest.
      </>
    ),
    visual: <div className="mini-code">{'x = x + 1;\nx += 1;\nx++;\n++x;'}</div>,
  },
  {
    mood: 'happy',
    title: "You'll use ++ in every loop",
    text: (
      <>
        Loops repeat work and count with <b>i++</b>: "do this 10 times". That's why ++ is one of the most used operators in C.
      </>
    ),
    visual: <div className="mini-code">{'for (i = 1; i <= 10; i++)\n    printf("%d ", i);'}</div>,
  },
  {
    mood: 'think',
    title: 'Before or after? x++ vs ++x',
    text: (
      <>
        At a token counter showing <b>7</b>: with <b>x++</b> you get token 7, <i>then</i> the counter moves to 8. With <b>++x</b> the counter moves to 8{' '}
        <i>first</i>, and you get 8.
      </>
    ),
    visual: <div className="mini-code">{'x = 7;  y = x++;   →  y = 7, x = 8\nx = 7;  y = ++x;   →  y = 8, x = 8'}</div>,
  },
  {
    mood: 'sad',
    title: 'Never twice in one line',
    text: (
      <>
        <b>x = x++</b> or <b>i++ + i++</b> change the same variable twice in one statement. C doesn't define what happens, so different compilers give
        different answers. Keep it simple.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'One rule to remember',
    text: (
      <>
        <b>++ in front: add first, then use.</b> <b>++ behind: use first, then add.</b> On its own line, both just add 1.
      </>
    ),
  },
];

// ------------- Like counter -------------

function LikeCounter() {
  const { award } = useProgress();
  const [likes, setLikes] = useState(10);
  const [liked, setLiked] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const bump = (d: 1 | -1) => {
    setLikes((cur) => {
      setLog((l) => [`${d > 0 ? 'likes++;' : 'likes--;'}   // ${cur} → ${cur + d}`, ...l].slice(0, 6));
      return cur + d;
    });
    award('like-counter', 5, 'Used ++ and --');
  };
  const toggle = () => {
    bump(liked ? -1 : 1);
    setLiked(!liked);
  };
  return (
    <div className="compare-2" style={{ alignItems: 'start' }}>
      <div className="like-card">
        <button className="btn btn-ghost" onClick={toggle} aria-pressed={liked} aria-label={liked ? 'Unlike' : 'Like'} style={{ height: 'auto', padding: 6 }}>
          <Heart className={`like-heart ${liked ? 'on' : ''}`} key={String(liked)} />
        </button>
        <span className="like-count anim-pop" key={likes}>
          {likes}
        </span>
        <span className="text-sm muted">likes</span>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => bump(1)}>
            <Plus /> likes++
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => bump(-1)}>
            <Minus /> likes--
          </button>
        </div>
      </div>
      <div className="stack-sm" style={{ gap: 6 }}>
        <span className="label">The C code running behind the button</span>
        <div className="op-log">
          {log.length === 0 && <span className="c">Tap the heart. Liking runs likes++; unliking runs likes--;</span>}
          {log.map((l, i) => (
            <div key={log.length - i} className={i === 0 ? 'anim-fade-up' : ''} style={{ opacity: i === 0 ? 1 : 0.6 }}>
              {l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ------------- Token machine (x++ vs ++x) -------------

function TicketMachine() {
  const { award } = useProgress();
  const [mode, setMode] = useState<'post' | 'pre'>('post');
  const [phase, setPhase] = useState(0);
  const [playing, setPlaying] = useState(false);
  const x0 = 7;
  const post = mode === 'post';
  const xNow = phase === 0 ? x0 : post ? (phase >= 2 ? x0 + 1 : x0) : x0 + 1;
  const y = phase === 0 ? null : post ? x0 : phase >= 2 ? x0 + 1 : null;
  const steps = post
    ? ['Copy the current value of x (7) into y. You get ticket 7.', 'Now x goes up by 1. The counter shows 8.']
    : ['First x goes up by 1. The counter shows 8.', 'Now copy the NEW value of x (8) into y. You get ticket 8.'];

  useEffect(() => {
    if (!playing) return;
    if (phase >= 2) {
      setPlaying(false);
      award('ticket', 10, 'Understood x++ vs ++x');
      return;
    }
    const t = window.setTimeout(() => setPhase((p) => p + 1), phase === 0 ? 300 : 1400);
    return () => window.clearTimeout(t);
  }, [playing, phase, award]);

  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="seg">
        <button className={post ? 'on' : ''} onClick={() => { setMode('post'); setPhase(0); setPlaying(false); }}>
          y = x++;
        </button>
        <button className={!post ? 'on' : ''} onClick={() => { setMode('pre'); setPhase(0); setPlaying(false); }}>
          y = ++x;
        </button>
      </div>
      <div className="ticket-stage">
        <div className="machine-box">
          <small>counter x</small>
          <span className="screen anim-pop" key={xNow}>
            {xNow}
          </span>
          <small>{post ? 'x++' : '++x'}</small>
        </div>
        <Robot mood={phase === 2 ? 'happy' : playing ? 'work' : 'idle'} size={70} />
        <div style={{ minWidth: 100, display: 'grid', justifyItems: 'center' }}>
          {y !== null ? (
            <span className="ticket" key={`${mode}-${y}`}>
              <small>your ticket y</small>
              <b>{y}</b>
            </span>
          ) : (
            <span className="text-sm muted">y is waiting…</span>
          )}
        </div>
      </div>
      <div className="order-steps">
        {steps.map((s, i) => (
          <div key={s} className={`order-step ${phase >= i + 1 ? 'on' : ''}`}>
            <span className="num">{i + 1}</span>
            {s}
          </div>
        ))}
      </div>
      <div className="row">
        <button className="btn btn-primary btn-sm" onClick={() => { setPhase(0); setPlaying(true); }} disabled={playing}>
          {phase === 2 ? <RotateCcw /> : <Play />} {phase === 2 ? 'Play again' : 'Play'}
        </button>
        <span className="text-sm">
          {phase === 2 && (
            <>
              Result: <b>y = {y}</b>, <b>x = {xNow}</b>. {post ? 'x++ gave the OLD value.' : '++x gave the NEW value.'}
            </>
          )}
        </span>
      </div>
    </div>
  );
}

const PROGRAM = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int likes = 10;',
  '    likes++;              // someone likes',
  '    likes++;              // another like',
  '    likes--;              // one unlike',
  '    int shown = likes++;  // show OLD value, then add',
  '    int now = ++likes;    // add first, then use',
  '    printf("shown=%d now=%d likes=%d\\n", shown, now, likes);',
  '    return 0;',
  '}',
];

const PREDICT: PredictLevel[] = [
  { code: ['int x = 5;', 'x++;', 'printf("%d\\n", x);'], output: '6\n', explain: 'x++ on its own just adds 1.' },
  { code: ['int lives = 3;', 'lives--;', 'lives--;', 'printf("%d\\n", lives);'], output: '1\n', explain: 'Two -- take away 2.' },
  { code: ['int x = 5;', 'printf("%d\\n", x++);', 'printf("%d\\n", x);'], output: '5\n6\n', explain: 'x++ gives the old value 5 to printf, then x becomes 6.' },
  { code: ['int x = 5;', 'printf("%d\\n", ++x);', 'printf("%d\\n", x);'], output: '6\n6\n', explain: '++x makes x 6 first, so printf gets 6.' },
  { code: ['int a = 3, b;', 'b = a++ * 2;', 'printf("%d %d\\n", a, b);'], output: '4 6\n', explain: 'a++ uses 3 (b = 3 × 2 = 6), then a becomes 4.' },
  { code: ['int a = 3, b;', 'b = --a + 10;', 'printf("%d %d\\n", a, b);'], output: '2 12\n', explain: '--a makes a 2 first, then b = 2 + 10 = 12.' },
  { code: ['int i = 0;', 'i++;', 'i++;', '++i;', 'printf("%d\\n", i);'], output: '3\n', explain: 'On their own lines, i++ and ++i both just add 1. Three times → 3.' },
  { code: ['float f = 1.5;', 'f++;', 'printf("%.1f\\n", f);'], output: '2.5\n', explain: '++ works on decimals too: it adds exactly 1.' },
];

const BUGS: Bug[] = [
  {
    code: ['int count;', 'count++;'],
    options: ['count was never given a starting value', '++ only works on float', 'Missing &', 'Use count + 1 instead'],
    answer: 0,
    fix: ['int count = 0;', 'count++;'],
    explain: 'count starts with garbage, so garbage + 1 is still garbage. Always start counters at 0.',
  },
  {
    code: ['int x = 5;', 'x = x++;'],
    options: ['Changing x twice in one statement is undefined; just write x++;', 'x must be ++x', '5 must be 6', 'Missing brackets'],
    answer: 0,
    fix: ['int x = 5;', 'x++;'],
    explain: 'x = x++ changes x two times in one statement. Different compilers give different answers.',
  },
  {
    code: ['int total = 5++;'],
    options: ['++ needs a variable; a number cannot change', 'Use 5 + +', 'total must be float', 'Nothing is wrong'],
    answer: 0,
    fix: ['int total = 5 + 1;'],
    explain: '++ changes a variable. 5 is a fixed number, so the compiler gives an error.',
  },
  {
    code: ['int i = 1;', 'int r = i++ + i++;'],
    options: ['i changes twice in one statement: undefined behaviour', '+ + is not allowed', 'r must be float', 'Missing semicolon'],
    answer: 0,
    fix: ['int i = 1;', 'int r = i + (i + 1);', 'i += 2;'],
    explain: 'Never use ++ on the same variable twice in one statement. Write it in separate, clear steps.',
  },
  {
    code: ['int lives = 3;', 'lives - -;'],
    options: ['-- is one operator, written without a space', 'Use -= instead only', 'lives must be char', '3 must be 3.0'],
    answer: 0,
    fix: ['int lives = 3;', 'lives--;'],
    explain: '-- and ++ are single operators. A space breaks them.',
  },
];

const FLASH: Flashcard[] = [
  { front: <>What does <code>x++</code> do?</>, back: 'Adds 1 to x' },
  { front: <>What does <code>x--</code> do?</>, back: 'Subtracts 1 from x' },
  { front: <>x is 7. After <code>y = x++;</code></>, back: 'y = 7, x = 8' },
  { front: <>x is 7. After <code>y = ++x;</code></>, back: 'y = 8, x = 8' },
  { front: <>Is <code>x++;</code> on its own the same as <code>++x;</code>?</>, back: 'Yes. The difference only matters when the value is used in the same statement.' },
  { front: <>Same as <code>x++</code>?</>, back: <code>x += 1 and x = x + 1</code> },
  { front: <>Is <code>x = x++;</code> OK?</>, back: 'No. It is undefined behaviour. Write x++; alone.' },
  { front: <>Can you write <code>5++</code>?</>, back: 'No. ++ needs a variable.' },
  { front: 'Where will you use ++ the most?', back: 'In loops: for (i = 0; i < n; i++)' },
];

export function Increment({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="increment" panels={STORY} />
        <Formula
          label="The patterns"
          code="x++;   x--;   y = x++;   y = ++x;"
          parts={[
            { text: 'x++', explain: 'use, then add 1', color: '#8fe3b4' },
            { text: '++x', explain: 'add 1, then use', color: '#ff9e6b' },
            { text: 'x--', explain: 'use, then subtract 1', color: '#7cb7ff' },
            { text: '--x', explain: 'subtract 1, then use', color: '#ffd98f' },
          ]}
        />
      </Section>

      <Section eyebrow="Real life" title="The like button">
        <p>Every like button in every app runs code like this. Tap the heart, or use the buttons, and watch the C code that runs behind it.</p>
        <TryIt title="Like counter" hint="Like, unlike, like again. Each tap is one ++ or --.">
          <LikeCounter />
        </TryIt>
      </Section>

      <Section eyebrow="Same result" title="Four ways to add 1">
        <p>
          Here <code>x</code> starts at 5 each time. On their own, all of these give 6.
        </p>
        <ResultTable
          env={SAME_ENV}
          rows={[
            { expr: 'x = x + 1', note: 'The long way' },
            { expr: 'x += 1', note: 'Assignment shortcut' },
            { expr: 'x++', note: 'Gives 5 (old value), but x becomes 6' },
            { expr: '++x', note: 'Gives 6 (new value), x becomes 6' },
          ]}
        />
        <Callout kind="remember">
          Look at the Result column for <code>x++</code>: the <b>value of the expression</b> is the old 5, even though x itself becomes 6. That difference is the
          whole x++ vs ++x story.
        </Callout>
      </Section>

      <Section eyebrow="The tricky part" title="x++ or ++x? The token counter">
        <p>
          The difference only appears when you <b>use</b> the value in the same statement, like <code>y = x++</code>. Play both versions and watch the order of
          the two steps.
        </p>
        <TryIt title="Token machine" hint="Play y = x++ first, then switch to y = ++x.">
          <TicketMachine />
        </TryIt>
      </Section>

      <Section eyebrow="Watch inside" title="Step through ++ and -- in expressions">
        <TryIt title="Expression stepper" hint="x starts at 5 each time. Compare the first two.">
          <ExprStepper id="incdec" env={STEP_ENV} initial="y = x++ * 2" presets={['y = x++ * 2', 'y = ++x * 2', 'y = x-- + 10', 'y = --x + 10', 'x++', '--x']} />
        </TryIt>
        <Callout kind="mistake" title="Never change the same variable twice in one statement">
          Lines like <code>x = x++;</code> or <code>y = i++ + i++;</code> are <b>undefined behaviour</b>: the C rules don't say what happens, and different
          compilers give different answers.
        </Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="A complete C program">
        <p>A like counter as a full program. Lines 8 and 9 show the difference between likes++ and ++likes. Predict them before you press Next.</p>
        <ProgramRunner id="increment" file="likes.c" goal="Count likes with ++ and --, and see what x++ and ++x give." lines={PROGRAM} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the game program">
        <FillBlanks
          id="increment"
          task={<>A player starts at level 1 with 3 lives. They finish a level, then get hit twice. The program must print "Level 2, lives 1".</>}
          lines={[
            ['int level = 1, lives = 3;'],
            ['level', { id: 'i1', options: ['++', '--', ' += 2', ' =+ 1'], answer: '++', hint: 'Go up exactly one level: ++' }, ';     // next level'],
            ['lives', { id: 'i2', options: ['--', '++', ' -= 2', ' = 1'], answer: '--', hint: 'Lose exactly one life: --' }, ';     // hit'],
            ['lives', { id: 'i3', options: ['--', '++', ' == 1', ' - 1'], answer: '--', hint: 'Another hit, another life lost: --' }, ';     // hit again'],
            ['printf("Level %d, lives %d\\n", level, lives);'],
          ]}
          output={'Level 2, lives 1\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="increment" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="increment" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="increment" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Increment and decrement"
          rows={[
            { left: <code>x++</code>, right: 'Use the old value, then add 1 (postfix)' },
            { left: <code>++x</code>, right: 'Add 1 first, then use the new value (prefix)' },
            { left: <code>x--</code>, right: 'Use the old value, then subtract 1' },
            { left: <code>--x</code>, right: 'Subtract 1 first, then use the new value' },
            { left: <code>x++;</code>, right: 'On its own line: same as ++x; and x += 1;' },
            { left: <code>x = x++;</code>, right: 'Never! Undefined behaviour' },
          ]}
          trick={
            <>
              Read it out loud: <b>x++</b> → "x, then plus". <b>++x</b> → "plus, then x". Whatever comes <b>first</b> happens first.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I use ++ on a float?', a: <p>Yes. <code>float f = 1.5; f++;</code> makes f 2.5.</p> },
            { q: 'Can I write 5++?', a: <p>No. ++ needs a variable to change. A number cannot change, so the compiler gives an error.</p> },
            { q: 'Which should I use in loops, i++ or ++i?', a: <p>In a for loop like <code>for (i = 0; i &lt; n; i++)</code>, both work the same. i++ is the most common style.</p> },
            { q: 'Is there a ** or +++ operator?', a: <p>No. C has only ++ and --. There is no power operator either; use x * x or pow().</p> },
            { q: 'Why is x = x++ dangerous?', a: <p>It changes x twice in one statement, which C calls undefined behaviour. One compiler may give 5, another 6. Just write x++.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'x is 4. What does printf("%d", x++); print?', options: ['5', '4', '3', 'Error'], answer: 1, explain: 'x++ gives the old value (4), then x becomes 5.' },
          { q: 'a is 2. After b = ++a * 3; what are a and b?', options: ['a = 3, b = 9', 'a = 2, b = 6', 'a = 3, b = 6', 'a = 2, b = 9'], answer: 0, explain: '++a makes a 3 first, then b = 3 × 3 = 9.' },
          { q: 'Which line does NOT add 1 to x?', options: ['x++;', 'x += 1;', 'x =+ 1;', '++x;'], answer: 2, explain: 'x =+ 1 means x = +1, which sets x to 1.' },
          { q: 'lives is 3. After lives--; lives--; what is lives?', options: ['1', '2', '3', '5'], answer: 0, explain: 'Each -- subtracts 1: 3 → 2 → 1.' },
        ]}
      />
    </>
  );
}
