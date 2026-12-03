import { useState } from 'react';
import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { LoopFlow, StairsScene } from '@/components/learn/LoopScenes';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { Robot } from '@/components/learn/Robot';
import { TraceTable } from '@/components/learn/TraceTable';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'for = the counting loop',
    text: (
      <>
        When you know <b>how many times</b> to repeat ("print 1 to 10", "for each of 60 students"), use <b>for</b>. It puts all 3 parts of a loop on{' '}
        <b>one line</b>.
      </>
    ),
    visual: <div className="mini-code">{'for (i = 1;   i <= 10;   i++)\n     start     condition  update'}</div>,
  },
  {
    mood: 'work',
    title: 'Try it: climb the stairs',
    text: (
      <>
        Bit climbs one step per round. Change <b>n</b> and the step size and watch which parts of the for line light up: setup once, then check, body,
        update, check…
      </>
    ),
    visual: <StairsScene />,
  },
  {
    mood: 'think',
    title: 'The order is always the same',
    text: (
      <>
        1. <b>start</b> runs once. 2. <b>check</b> the condition. 3. run the <b>body</b>. 4. do the <b>update</b>. Then back to step 2 until the check is
        false.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Count up, down, or in steps',
    text: (
      <>
        <b>i++</b> counts up, <b>i--</b> counts down, <b>i += 2</b> jumps by two. Change the start, condition and update to get any sequence you want.
      </>
    ),
    visual: <div className="mini-code">{'for (i = 10; i >= 1; i--)   10 9 8 … 1\nfor (i = 0;  i <= 20; i += 5) 0 5 10 15 20'}</div>,
  },
  {
    mood: 'sad',
    title: 'Semicolons, not commas',
    text: (
      <>
        The three parts are separated by <b>;</b> not commas. And never put <b>;</b> after <b>for ( )</b>: that makes the loop repeat nothing.
      </>
    ),
  },
  {
    mood: 'celebrate',
    title: 'for and while do the same job',
    text: <>Any for loop can be written as a while loop and back. for is just tidier when you are counting.</>,
  },
];

const TABLE = [
  '#include <stdio.h>',
  '',
  'int main() {',
  '    int n;',
  '    printf("Table of: ");',
  '    scanf("%d", &n);',
  '    for (int i = 1; i <= 10; i++) {',
  '        printf("%d x %d = %d\\n", n, i, n * i);',
  '    }',
  '    return 0;',
  '}',
];

const SUMN = ['#include <stdio.h>', '', 'int main() {', '    int n = 5, sum = 0;', '    for (int i = 1; i <= n; i++) {', '        sum += i;', '    }', '    printf("Sum of 1 to %d = %d\\n", n, sum);', '    return 0;', '}'];

const STEPS = ['#include <stdio.h>', '', 'int main() {', '    for (int i = 10; i >= 0; i -= 2) {', '        printf("%d ", i);', '    }', '    printf("\\n");', '    return 0;', '}'];

/** Build a for loop from three dropdowns and see the numbers it produces. */
function ForBuilder() {
  const { award } = useProgress();
  const [start, setStart] = useState(1);
  const [cond, setCond] = useState('i <= 10');
  const [upd, setUpd] = useState('i++');
  const vals: number[] = [];
  let infinite = false;
  for (let i = start, k = 0; ; k++) {
    const ok = cond === 'i <= 10' ? i <= 10 : cond === 'i < 10' ? i < 10 : cond === 'i >= 1' ? i >= 1 : i != 0;
    if (!ok) break;
    if (k > 40) {
      infinite = true;
      break;
    }
    vals.push(i);
    i = upd === 'i++' ? i + 1 : upd === 'i--' ? i - 1 : upd === 'i += 2' ? i + 2 : upd === 'i += 3' ? i + 3 : i * 2;
  }
  const touch = () => award('for-builder', 10, 'Built a for loop');
  const sel = (v: string | number, set: (x: string) => void, opts: (string | number)[], label: string) => (
    <select className="select" aria-label={label} value={v} onChange={(e) => { set(e.target.value); touch(); }} style={{ fontFamily: 'var(--font-mono)', height: 36 }}>
      {opts.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="builder-row" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
        for (i = {sel(start, (x) => setStart(Number(x)), [0, 1, 2, 5, 10], 'start')}; {sel(cond, setCond, ['i <= 10', 'i < 10', 'i >= 1', 'i != 0'], 'condition')}; {sel(upd, setUpd, ['i++', 'i--', 'i += 2', 'i += 3', 'i *= 2'], 'update')})
      </div>
      <div className="stamps" key={`${start}${cond}${upd}`}>
        {vals.map((v, k) => (
          <span key={k} className="stamp anim-drop" style={{ animationDelay: `${k * 40}ms` }}>
            {v}
          </span>
        ))}
        {vals.length === 0 && <span className="stamp none">runs 0 times</span>}
        {infinite && <span className="stamp" style={{ background: 'var(--error-600)' }}>… never stops!</span>}
      </div>
      <div className="row" style={{ gap: 10, flexWrap: 'nowrap' }}>
        <Robot mood={infinite ? 'sad' : vals.length ? 'happy' : 'think'} size={44} key={`${start}${cond}${upd}`} />
        <span className="text-sm">
          {infinite
            ? 'Infinite loop: the update moves i away from the end (or stays stuck at 0), so the condition is always true.'
            : vals.length
              ? `${vals.length} round${vals.length === 1 ? '' : 's'}: i takes the values shown.`
              : 'The condition is false at the very first check, so the body never runs.'}
        </span>
      </div>
    </div>
  );
}

const PREDICT: PredictLevel[] = [
  { code: ['for (int i = 1; i <= 5; i++)', '    printf("%d ", i);'], output: '1 2 3 4 5 ', explain: 'Counts 1 to 5.' },
  { code: ['for (int i = 5; i >= 1; i--)', '    printf("%d ", i);'], output: '5 4 3 2 1 ', explain: 'Counts down.' },
  { code: ['for (int i = 0; i < 10; i += 3)', '    printf("%d ", i);'], output: '0 3 6 9 ', explain: 'Steps of 3. 12 < 10 is false.' },
  { code: ['int s = 0;', 'for (int i = 1; i <= 4; i++)', '    s += i * i;', 'printf("%d", s);'], output: '30', explain: '1 + 4 + 9 + 16 = 30.' },
  { code: ['for (int i = 1; i <= 3; i++);', 'printf("Hi");'], output: 'Hi', explain: 'The ; after for ( ) is an empty body. The loop runs 3 times doing nothing, then Hi prints once.' },
  { code: ['for (int i = 1; i <= 16; i *= 2)', '    printf("%d ", i);'], output: '1 2 4 8 16 ', explain: 'The update can be any change, like doubling.' },
];

const BUGS: Bug[] = [
  {
    code: ['for (i = 1, i <= 5, i++)', '    printf("%d", i);'],
    options: ['Use ; between the 3 parts, not commas', 'Use while', 'Missing braces', 'i must start at 0'],
    answer: 0,
    fix: ['for (i = 1; i <= 5; i++)', '    printf("%d", i);'],
    explain: 'The three parts of a for header are separated by semicolons.',
  },
  {
    code: ['for (i = 1; i <= 5; i++);', '{', '    printf("%d", i);', '}'],
    question: 'This prints 6 only once. Why?',
    options: ['The ; after for ( ) is the whole loop body', 'Missing i--', 'Use <', 'printf needs &'],
    answer: 0,
    fix: ['for (i = 1; i <= 5; i++)', '{', '    printf("%d", i);', '}'],
    explain: 'The loop runs 5 empty rounds. Then the block runs once with i = 6.',
  },
  {
    code: ['for (i = 10; i >= 1; i++)', '    printf("%d", i);'],
    options: ['Counting down needs i--', 'Use > instead of >=', 'Start at 1', 'Nothing is wrong'],
    answer: 0,
    fix: ['for (i = 10; i >= 1; i--)', '    printf("%d", i);'],
    explain: 'i++ moves away from 1, so i >= 1 stays true forever.',
  },
  {
    code: ['for (i = 1; i < 10; i++)', '    printf("%d ", i);', '// expected 1 to 10'],
    options: ['Off by one: use i <= 10', 'Use i--', 'Start at 0', 'Missing ;'],
    answer: 0,
    fix: ['for (i = 1; i <= 10; i++)', '    printf("%d ", i);'],
    explain: 'i < 10 stops at 9. To include 10, use <=. This "off-by-one" bug is very common.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'The 3 parts of a for header?', back: 'start; condition; update' },
  { front: 'Which part runs only once?', back: 'The start (initialisation)' },
  { front: 'Order of a for loop?', back: 'start → check → body → update → check → …' },
  { front: 'What separates the 3 parts?', back: 'Semicolons ;' },
  { front: 'Count down from 10 to 1?', back: <code>for (i = 10; i &gt;= 1; i--)</code> },
  { front: 'Even numbers 2 to 20?', back: <code>for (i = 2; i &lt;= 20; i += 2)</code> },
  { front: 'What is an off-by-one bug?', back: 'Looping one time too many or too few (< vs <=)' },
  { front: 'When is for the best choice?', back: 'When you know how many rounds are needed' },
];

export function ForLoop({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="for-loop" panels={STORY} />
        <Formula
          label="The pattern"
          code="for (start; condition; update) { body }"
          parts={[
            { text: 'start', explain: 'runs once', color: '#7cb7ff' },
            { text: 'condition', explain: 'checked before each round', color: '#ffd98f' },
            { text: 'update', explain: 'after each round', color: '#ff9e6b' },
            { text: 'body', explain: 'the work', color: '#8fe3b4' },
          ]}
        />
      </Section>

      <Section eyebrow="How it runs" title="The for cycle">
        <TryIt title="for flowchart" hint="See how the update comes AFTER the body, every round.">
          <LoopFlow kind="for" rounds={3} setup="i = 1  (once)" cond="i <= 3" body='printf("%d", i)' update="i++" />
        </TryIt>
      </Section>

      <Section eyebrow="Build your own" title="Make any sequence">
        <TryIt title="for builder" hint="Try start 10 with i--, then start 1 with i *= 2. Can you make an infinite loop?">
          <ForBuilder />
        </TryIt>
      </Section>

      <Section eyebrow="Same job" title="for and while side by side">
        <div className="grid-2" style={{ gap: 12 }}>
          <CodeBlock lang="c" title="while" lines={['int i = 1;            // start', 'while (i <= 5) {      // condition', '    printf("%d ", i);', '    i++;              // update', '}']} />
          <CodeBlock lang="c" title="for" lines={['for (int i = 1; i <= 5; i++) {', '    printf("%d ", i);', '}']} />
        </div>
        <Callout kind="tip">Both print 1 2 3 4 5. for keeps the start, condition and update together, so it's harder to forget the update.</Callout>
      </Section>

      <Section eyebrow="See it in a real program" title="Multiplication table">
        <ProgramRunner
          id="for-table"
          file="table.c"
          goal="Print the multiplication table of any number."
          lines={TABLE}
          input={'7\n'}
          inputPresets={[
            { label: '7', value: '7\n' },
            { label: '12', value: '12\n' },
            { label: '3', value: '3\n' },
          ]}
        />
      </Section>

      <Section eyebrow="Trace it" title="Dry run: sum of 1 to n">
        <ProgramRunner id="for-sum" file="sum.c" goal="Add 1 + 2 + 3 + 4 + 5." lines={SUMN} />
        <TraceTable id="for-sum" lines={SUMN} loopLine={4} watch={['i', 'sum']} note="Each row shows i and sum when the condition is checked, before that round's sum += i." />
      </Section>

      <Section eyebrow="Counting down in steps" title="10, 8, 6, 4, 2, 0">
        <ProgramRunner id="for-steps" file="evens.c" goal="Count down in steps of 2." lines={STEPS} />
        <TraceTable id="for-steps" lines={STEPS} loopLine={3} watch={['i']} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="for-loop"
          task={<>Print the 5 times table from 5 x 1 to 5 x 3.</>}
          lines={[
            ['for (int i = ', { id: 'f1', options: ['1', '0', '5', '3'], answer: '1', hint: 'Start from 5 x 1, so i starts at 1.' }, '; i ', { id: 'f2', options: ['<= 3', '< 3', '>= 3', '== 3'], answer: '<= 3', hint: 'Include 3: <= 3' }, '; ', { id: 'f3', options: ['i++', 'i--', 'i += 5', 'i = 1'], answer: 'i++', hint: 'Next row: i++' }, ') {'],
            ['    printf("5 x %d = %d\\n", i, 5 * i);'],
            ['}'],
          ]}
          output={'5 x 1 = 5\n5 x 2 = 10\n5 x 3 = 15\n'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="for-loop" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="for-loop" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="for-loop" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="for loop"
          rows={[
            { left: <code>for (s; c; u)</code>, right: 's once, then c → body → u → c …' },
            { left: <code>i = 1; i &lt;= n; i++</code>, right: 'Counts 1 to n (n rounds)' },
            { left: <code>i = 0; i &lt; n; i++</code>, right: 'Counts 0 to n − 1 (also n rounds)' },
            { left: <code>i = n; i &gt;= 1; i--</code>, right: 'Counts down' },
            { left: <code>for (…);</code>, right: 'Bug: empty loop' },
            { left: 'Off by one', right: 'Check < vs <= carefully' },
          ]}
          trick={
            <>
              <b>"Start, Stop, Step"</b>: the for line answers where to start, when to stop and how to step.
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Can I declare i inside the for?', a: <p>Yes (C99 and later): <code>for (int i = 1; …)</code>. Then i only exists inside the loop.</p> },
            { q: 'Can I leave parts empty?', a: <p>Yes. <code>for (;;)</code> is an infinite loop, usually stopped with break.</p> },
            { q: 'Can I use two counters?', a: <p>Yes, with commas inside a part: <code>for (i = 0, j = 10; i &lt; j; i++, j--)</code>.</p> },
            { q: 'What is i after the loop ends?', a: <p>The first value that made the condition false, e.g. 11 after counting 1 to 10.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'How many times does for (i = 0; i < 5; i++) run?', options: ['4', '5', '6', 'Infinite'], answer: 1, explain: 'i = 0, 1, 2, 3, 4.' },
          { q: 'In a for loop, when does the update run?', options: ['Before the check', 'After the body, every round', 'Only once', 'Before the start'], answer: 1, explain: 'start → check → body → update → check …' },
          { q: 'Which prints 2 4 6 8?', options: ['for (i=2;i<8;i+=2)', 'for (i=2;i<=8;i+=2)', 'for (i=2;i<=8;i++)', 'for (i=0;i<=8;i+=2)'], answer: 1, explain: 'Start 2, include 8, step 2.' },
          { q: 'What is wrong with for (i=1, i<=5, i++)?', options: ['Nothing', 'Commas must be semicolons', 'i must be 0', 'Needs a while'], answer: 1, explain: 'The parts are separated by ;.' },
        ]}
      />
    </>
  );
}
