import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame, circularQueueSteps, ComplexityCard } from '@/components/learn/DsaGames';
import { CircularQueueScene, QueueLineScene } from '@/components/learn/DsaVisuals';
import { CodeLab } from '@/components/learn/CodeLab';
import { ProgramRunner } from '@/components/learn/ProgramRunner';
import { CallTrace } from '@/components/learn/TraceTable';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'The canteen line',
    text: (
      <>
        New people join at the <b>rear</b> (enqueue). The person at the <b>front</b> is served and leaves (dequeue). First come, first served: <b>FIFO</b>.
        Press Play.
      </>
    ),
    visual: <QueueLineScene />,
  },
  {
    mood: 'think',
    title: 'Two indexes: front and rear',
    text: (
      <>
        enqueue: rear moves forward and stores the item. dequeue: take q[front], front moves forward. Both are O(1).
      </>
    ),
  },
  {
    mood: 'sad',
    title: 'The wasted-space problem',
    text: (
      <>
        In a plain array queue, front and rear only move right. After a few dequeues the boxes at the start are empty but can never be used again: the queue
        says "full" while it isn't!
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Make it circular',
    text: (
      <>
        Let the indexes <b>wrap around</b>: rear = (rear + 1) % SIZE. After the last box comes box 0 again, so freed boxes are reused. That's a{' '}
        <b>circular queue</b>. Watch the green rear arrow travel round the ring and come back to box 0.
      </>
    ),
    visual: <CircularQueueScene />,
  },
  {
    mood: 'celebrate',
    title: 'Queues are everywhere',
    text: <>Printer jobs, CPU scheduling, ticket booking, keyboard buffers, and BFS in graphs (later). Wherever order of arrival matters.</>,
  },
];

const CQ = [
  '#include <stdio.h>',
  '',
  'int q[4];',
  'int front = 0, rear = -1, count = 0;',
  '',
  'void enqueue(int x) {',
  '    if (count == 4) {',
  '        printf("Queue full, %d rejected\\n", x);',
  '        return;',
  '    }',
  '    rear = (rear + 1) % 4;',
  '    q[rear] = x;',
  '    count++;',
  '}',
  '',
  'int dequeue() {',
  '    if (count == 0) {',
  '        printf("Queue empty\\n");',
  '        return -1;',
  '    }',
  '    int x = q[front];',
  '    front = (front + 1) % 4;',
  '    count--;',
  '    return x;',
  '}',
  '',
  'int main() {',
  '    enqueue(10);',
  '    enqueue(20);',
  '    enqueue(30);',
  '    printf("served %d\\n", dequeue());',
  '    printf("served %d\\n", dequeue());',
  '    enqueue(40);',
  '    enqueue(50);',
  '    enqueue(60);',
  '    enqueue(70);',
  '    printf("front %d, rear %d, count %d\\n", front, rear, count);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: [
    'int q[3];',
    'int front = 0, rear = -1, count = 0;',
    '',
    'void enqueue(int x) {',
    '    // circular: if full print "full" and do nothing',
    '}',
    '',
    'int dequeue() {',
    '    // return the front item, or -1 if empty',
    '    return -1;',
    '}',
  ],
  sampleMain: ['int main() {', '    enqueue(1);', '    enqueue(2);', '    printf("%d ", dequeue());', '    printf("%d\\n", dequeue());', '    return 0;', '}'],
  tests: [
    { name: 'first in, first out', main: ['int main() {', '    enqueue(1);', '    enqueue(2);', '    enqueue(3);', '    printf("%d %d %d", dequeue(), dequeue(), dequeue());', '    return 0;', '}'], expect: '1 2 3' },
    { name: 'empty queue', main: ['int main() {', '    printf("%d", dequeue());', '    return 0;', '}'], expect: '-1' },
    { name: 'full queue', main: ['int main() {', '    enqueue(1);', '    enqueue(2);', '    enqueue(3);', '    enqueue(4);', '    printf(" %d", dequeue());', '    return 0;', '}'], expect: 'full 1', hidden: true },
    { name: 'wrap around', main: ['int main() {', '    enqueue(1);', '    enqueue(2);', '    enqueue(3);', '    dequeue();', '    dequeue();', '    enqueue(4);', '    enqueue(5);', '    printf("%d %d %d", dequeue(), dequeue(), dequeue());', '    return 0;', '}'], expect: '3 4 5', hidden: true },
  ],
  hints: [
    'enqueue: if (count == 3) { printf("full"); return; } then rear = (rear + 1) % 3; q[rear] = x; count++;',
    'dequeue: if (count == 0) return -1;',
    'Otherwise: int x = q[front]; front = (front + 1) % 3; count--; return x;',
  ],
  solution: [
    'int q[3];',
    'int front = 0, rear = -1, count = 0;',
    '',
    'void enqueue(int x) {',
    '    if (count == 3) {',
    '        printf("full");',
    '        return;',
    '    }',
    '    rear = (rear + 1) % 3;',
    '    q[rear] = x;',
    '    count++;',
    '}',
    '',
    'int dequeue() {',
    '    if (count == 0) return -1;',
    '    int x = q[front];',
    '    front = (front + 1) % 3;',
    '    count--;',
    '    return x;',
    '}',
  ],
};

const PREDICT: PredictLevel[] = [
  { code: ['enqueue 5, 6, 7; dequeue', '// which value is served?'], output: '5', explain: 'First in, first out.' },
  { code: ['// SIZE 5, rear = 4', '// next rear = (4 + 1) % 5 = ?'], output: '0', explain: 'Wrap around to the start.' },
  { code: ['// SIZE 4, front = 3: after one dequeue, front = ?'], output: '0', explain: '(3 + 1) % 4.' },
];

const BUGS: Bug[] = [
  {
    code: ['rear = rear + 1;', 'q[rear] = x;   // circular queue of SIZE'],
    options: ['Wrap around: rear = (rear + 1) % SIZE', 'Use rear--', 'Use front', 'Nothing wrong'],
    answer: 0,
    fix: ['rear = (rear + 1) % SIZE;', 'q[rear] = x;'],
    explain: 'Without % the index runs off the end of the array.',
  },
  {
    code: ['int dequeue() {', '    front = (front + 1) % SIZE;', '    return q[front];', '}'],
    question: 'It returns the second item instead of the first. Why?',
    options: ['Read q[front] BEFORE moving front', 'Use rear', 'Use % 2', 'Nothing wrong'],
    answer: 0,
    fix: ['int dequeue() {', '    int x = q[front];', '    front = (front + 1) % SIZE;', '    return x;', '}'],
    explain: 'Save the front item, then move on.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'Queue rule?', back: 'FIFO: first in, first out' },
  { front: 'enqueue adds at…', back: 'The rear' },
  { front: 'dequeue removes from…', back: 'The front' },
  { front: 'Circular step?', back: 'index = (index + 1) % SIZE' },
  { front: 'Why circular?', back: 'To reuse the boxes freed at the front' },
  { front: 'Full / empty check?', back: 'count == SIZE / count == 0' },
  { front: 'Time of enqueue / dequeue?', back: 'O(1)' },
];

export function QueueDS({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="queue-ds" panels={STORY} />
        <Formula
          label="Circular queue"
          code="enqueue: rear = (rear + 1) % N; q[rear] = x;      dequeue: x = q[front]; front = (front + 1) % N;"
          parts={[
            { text: 'rear', explain: 'where new items join', color: '#8fe3b4' },
            { text: 'front', explain: 'who is served next', color: '#ff9e6b' },
            { text: '% N', explain: 'wrap around', color: '#7cb7ff' },
          ]}
        />
      </Section>

      <Section eyebrow="Be the algorithm" title="Run a circular queue">
        <AlgoGame id="dsa-cq" title="Circular queue (size 5)" steps={circularQueueSteps(5, [10, 20, 30, 40, 'deq', 'deq', 50, 60, 'deq'])} finish="front and rear both wrap around: no box is ever wasted." />
      </Section>

      <Section eyebrow="See it in a real program" title="A circular queue of 4">
        <ProgramRunner id="dsa-cq" file="cqueue.c" goal="Enqueue and dequeue with wrap-around, and a full check." lines={CQ} />
        <CallTrace id="dsa-cq" lines={CQ} note="Watch which values dequeue returns: always the oldest still waiting." />
        <Callout kind="tip">Step through enqueue(50): rear becomes (3 + 1) % 4 = 0, reusing the box that 10 left free.</Callout>
      </Section>

      <Section eyebrow="Code it yourself" title="Build the queue">
        <CodeLab id="dsa-cqueue" title="enqueue and dequeue" task={<>Complete a circular queue of size <b>3</b>. <code>enqueue(x)</code> prints <code>full</code> when there's no room. <code>dequeue()</code> returns the front item, or <b>-1</b> when empty. The hidden tests check "full" and wrap-around.</>} {...LAB} />
      </Section>

      <Section eyebrow="Complexity" title="How fast is it?">
        <ComplexityCard name="Circular queue (array)" best="O(1)" avg="O(1)" worst="O(1)" space="O(n)" note="Both operations are a few steps. Capacity is fixed by the array size." />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="queue-ds"
          task={<>Complete enqueue for a circular queue of SIZE 6.</>}
          lines={[
            ['if (count == ', { id: 'q1', options: ['6', '5', '0', '-1'], answer: '6', hint: 'All boxes used.' }, ') return;'],
            ['rear = (rear + 1) ', { id: 'q2', options: ['% 6', '/ 6', '* 6', '- 6'], answer: '% 6', hint: 'Wrap around.' }, ';'],
            ['q[rear] = x;'],
            [{ id: 'q3', options: ['count++', 'count--', 'front++', 'rear = 0'], answer: 'count++', hint: 'One more item waiting.' }, ';'],
          ]}
          output={'x joins at the rear'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="queue-ds" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="queue-ds" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="queue-ds" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Queue"
          rows={[
            { left: 'Rule', right: 'FIFO' },
            { left: 'Start', right: 'front = 0, rear = −1, count = 0' },
            { left: 'enqueue', right: 'rear = (rear+1) % N; q[rear] = x' },
            { left: 'dequeue', right: 'x = q[front]; front = (front+1) % N' },
            { left: 'Full / empty', right: 'count == N / count == 0' },
            { left: 'Time', right: 'O(1)' },
          ]}
          trick={
            <>
              <b>"Join at the back, leave from the front, wrap with %".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'Why keep count?', a: <p>Without it, front and rear look the same for "full" and "empty". count makes the checks simple. (Another way: keep one box always empty.)</p> },
            { q: 'Stack vs queue?', a: <p>Stack: newest out first (undo). Queue: oldest out first (a line). Same O(1) operations, opposite order.</p> },
            { q: 'What is a deque?', a: <p>A double-ended queue: add and remove at BOTH ends. A stack and a queue in one.</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'Queue order?', options: ['LIFO', 'FIFO', 'Sorted', 'Random'], answer: 1, explain: 'First in, first out.' },
          { q: 'enqueue 1, 2, 3; dequeue twice → served?', options: ['3 2', '1 2', '2 3', '1 3'], answer: 1, explain: 'Oldest first.' },
          { q: 'SIZE 6, rear = 5. Next rear?', options: ['6', '0', '5', '-1'], answer: 1, explain: '(5 + 1) % 6.' },
          { q: 'Why use a circular queue?', options: ['It is faster to type', 'To reuse freed boxes at the front', 'To sort', 'To make it LIFO'], answer: 1, explain: 'No wasted space.' },
        ]}
      />
    </>
  );
}
