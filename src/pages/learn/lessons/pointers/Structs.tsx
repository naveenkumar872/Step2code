import { Callout, Quiz, Section } from '@/components/learn/LessonKit';
import { CheatSheet, Doubts, FillBlanks, Formula, StoryMode, type StoryPanel } from '@/components/learn/EasyKit';
import { BugHunt, FlashCards, PredictOutput, type Bug, type Flashcard, type PredictLevel } from '@/components/learn/ExtraKit';
import { AlgoGame } from '@/components/learn/DsaGames';
import { StructScene, TopperScene } from '@/components/learn/PointerScenes';
import { structSteps } from '@/components/learn/PointerGames';
import { MemRunner } from '@/components/learn/MemRunner';
import { MemTrace } from '@/components/learn/MemTrace';
import { CodeLab } from '@/components/learn/CodeLab';
import type { LessonContentProps } from '../../LessonPage';

const STORY: StoryPanel[] = [
  {
    mood: 'talk',
    title: 'One student, many details',
    text: <>A student has a roll number, a name and marks. Keeping them in three separate arrays is messy. A <b>struct</b> keeps them together, like one ID card.</>,
  },
  {
    mood: 'think',
    title: 'Design first, then make variables',
    text: (
      <>
        <code>struct student {'{'} … {'}'};</code> is only a <b>design</b> (a new type). <code>struct student s;</code> makes an actual variable with its own memory.
      </>
    ),
    visual: <div className="mini-code">{'struct student {\n    int roll;\n    char name[20];\n    float marks;\n};'}</div>,
  },
  {
    mood: 'work',
    title: 'Dot and arrow',
    text: (
      <>
        <b>s.marks</b> takes a field of a struct variable. With a pointer, <b>p-&gt;marks</b> follows the arrow first. p-&gt;marks is just a short way of writing (*p).marks.
      </>
    ),
  },
  {
    mood: 'happy',
    title: 'Arrays of structs',
    text: <>A whole class is an array of structs: <code>struct student c[60];</code> and c[i].marks is the marks of student i.</>,
  },
  {
    mood: 'think',
    title: 'Pass a pointer to change it',
    text: <>Like ints, a struct passed to a function is COPIED. To change the original (or to avoid copying a big struct), pass its address.</>,
  },
  {
    mood: 'celebrate',
    title: 'The key to linked lists',
    text: <>A linked list node is a struct that holds data AND a pointer to the next node. Structs + pointers = every data structure you'll meet.</>,
  },
];

const STUDENT = [
  '#include <stdio.h>',
  '#include <string.h>',
  '',
  'struct student {',
  '    int roll;',
  '    char name[12];',
  '    float marks;',
  '};',
  '',
  'void addBonus(struct student *s, float b) {',
  '    s->marks = s->marks + b;',
  '}',
  '',
  'int main() {',
  '    struct student a = {21, "Priya", 78.5};',
  '    struct student b;',
  '    b.roll = 22;',
  '    strcpy(b.name, "Arjun");',
  '    b.marks = 64.0;',
  '    addBonus(&b, 5);',
  '    printf("%d %s %.1f\\n", a.roll, a.name, a.marks);',
  '    printf("%d %s %.1f\\n", b.roll, b.name, b.marks);',
  '    return 0;',
  '}',
];

const BILL = [
  '#include <stdio.h>',
  '',
  'struct item {',
  '    int price;',
  '    int qty;',
  '};',
  '',
  'int main() {',
  '    struct item cart[3] = {{40, 2}, {15, 4}, {120, 1}};',
  '    int total = 0;',
  '    for (int i = 0; i < 3; i++) {',
  '        total += cart[i].price * cart[i].qty;',
  '    }',
  '    printf("Bill = Rs %d\\n", total);',
  '    return 0;',
  '}',
];

const LAB = {
  starter: ['struct student {', '    int roll;', '    int marks;', '};', '', 'int topper(struct student s[], int n) {', '    // return the roll number of the student with the highest marks', '    return 0;', '}'],
  sampleMain: ['int main() {', '    struct student c[3] = {{1, 72}, {2, 91}, {3, 85}};', '    printf("%d\\n", topper(c, 3));', '    return 0;', '}'],
  tests: [
    { name: 'middle student', main: ['int main() {', '    struct student c[3] = {{1, 72}, {2, 91}, {3, 85}};', '    printf("%d", topper(c, 3));', '    return 0;', '}'], expect: '2' },
    { name: 'first student', main: ['int main() {', '    struct student c[4] = {{10, 99}, {11, 50}, {12, 98}, {13, 20}};', '    printf("%d", topper(c, 4));', '    return 0;', '}'], expect: '10' },
    { name: 'last student', main: ['int main() {', '    struct student c[3] = {{7, 40}, {8, 41}, {9, 42}};', '    printf("%d", topper(c, 3));', '    return 0;', '}'], expect: '9', hidden: true },
    { name: 'only one', main: ['int main() {', '    struct student c[1] = {{5, 0}};', '    printf("%d", topper(c, 1));', '    return 0;', '}'], expect: '5', hidden: true },
  ],
  hints: ['Keep the index of the best student so far: int best = 0;', 'for (int i = 1; i < n; i++) if (s[i].marks > s[best].marks) best = i;', 'return s[best].roll;'],
  solution: ['struct student {', '    int roll;', '    int marks;', '};', '', 'int topper(struct student s[], int n) {', '    int best = 0;', '    for (int i = 1; i < n; i++) {', '        if (s[i].marks > s[best].marks) best = i;', '    }', '    return s[best].roll;', '}'],
};

const PREDICT: PredictLevel[] = [
  { code: ['struct pt { int x; int y; };', 'struct pt a = {3, 4};', 'a.x = a.x + a.y;', 'printf("%d", a.x);'], output: '7', explain: '3 + 4.' },
  { code: ['struct pt a = {1, 2};', 'struct pt *p = &a;', 'p->y = 9;', 'printf("%d %d", a.x, a.y);'], output: '1 9', explain: 'p->y is a.y.' },
  { code: ['struct pt a = {1, 2};', 'struct pt b = a;', 'b.x = 50;', 'printf("%d", a.x);'], output: '1', explain: 'b is a copy.' },
];

const BUGS: Bug[] = [
  {
    code: ['struct student *p = &s;', 'p.marks = 90;'],
    options: ['p is a pointer: use p->marks', 'Use *p->marks', 'Use &p.marks', 'Nothing wrong'],
    answer: 0,
    fix: ['p->marks = 90;'],
    explain: 'The dot is for struct variables; the arrow is for pointers to structs.',
  },
  {
    code: ['void addBonus(struct student s) {', '    s.marks += 5;', '}'],
    question: 'addBonus(a) does not change a. Why?',
    options: ['s is a copy: take struct student *s and use s->marks', 'Use return', 'marks must be int', 'Nothing wrong'],
    answer: 0,
    fix: ['void addBonus(struct student *s) {', '    s->marks += 5;', '}'],
    explain: 'Call it as addBonus(&a).',
  },
  {
    code: ['struct student s;', 's.name = "Asha";'],
    options: ['Arrays can’t be assigned with =: use strcpy(s.name, "Asha")', 'Use s->name', 'Use single quotes', 'Nothing wrong'],
    answer: 0,
    fix: ['strcpy(s.name, "Asha");'],
    explain: 'name is a char array inside the struct; copy text into it with strcpy.',
  },
];

const FLASH: Flashcard[] = [
  { front: 'What is a struct?', back: 'A new type that groups related fields of different types' },
  { front: 'Field of a struct variable?', back: 's.field' },
  { front: 'Field through a pointer?', back: 'p->field  (same as (*p).field)' },
  { front: 'Is struct a = b; a copy?', back: 'Yes, every field is copied' },
  { front: 'Why pass &s to a function?', back: 'To change the original and avoid copying' },
  { front: 'Why can sizeof(struct) be bigger than the fields?', back: 'Padding: C aligns fields for speed' },
];

export function Structs({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Start here" title="The easy version first">
        <StoryMode id="structs" panels={STORY} />
        <Formula
          label="Structs"
          code="struct student s;   s.marks = 90;   p = &s;   p->marks = 95;"
          parts={[
            { text: 'struct student s', explain: 'one variable, many fields', color: '#c9a7ff' },
            { text: 's.marks', explain: 'dot: field of a variable', color: '#8fe3b4' },
            { text: 'p->marks', explain: 'arrow: field through a pointer', color: '#ff9e6b' },
          ]}
        />
      </Section>

      <Section eyebrow="Watch it" title="A struct in memory, dot and arrow">
        <StructScene />
      </Section>

      <Section eyebrow="Be the algorithm" title="Dot or arrow?">
        <AlgoGame id="structs" title="Using structs" steps={structSteps()} finish="Dot for struct variables, arrow for pointers, and struct = struct makes a copy." />
      </Section>

      <Section eyebrow="See it in a real program" title="Students with a bonus function">
        <MemRunner id="structs-students" file="students.c" goal="Two students; addBonus() changes b through a pointer." lines={STUDENT} />
        <Callout kind="tip">Step into addBonus(): s is a pointer whose arrow goes to main's b, so s-&gt;marks changes b itself.</Callout>
      </Section>

      <Section eyebrow="Watch it" title="Array of structs: find the topper">
        <TopperScene />
      </Section>

      <Section eyebrow="Trace it" title="A shopping bill">
        <MemRunner id="structs-bill" file="bill.c" goal="An array of items; add price × qty for each." lines={BILL} />
        <MemTrace lines={BILL} watch={['i', 'total']} note="cart[i].price picks box i of the array, then the price field inside it." />
      </Section>

      <Section eyebrow="Code it yourself" title="Who is the topper?">
        <CodeLab mem id="structs-topper" title="topper" task={<>Write <code>topper(s, n)</code> that returns the <b>roll number</b> of the student with the highest marks. Keep the struct definition in your code.</>} {...LAB} />
      </Section>

      <Section eyebrow="Guided practice" title="Complete the program">
        <FillBlanks
          id="structs"
          task={<>Define a point, make one, and move it through a pointer.</>}
          lines={[
            ['struct point { int x; int y; };'],
            ['struct point a = ', { id: 's1', options: ['{2, 5}', '(2, 5)', '[2, 5]', '2, 5'], answer: '{2, 5}', hint: 'Braces.' }, ';'],
            ['struct point *p = ', { id: 's2', options: ['&a', 'a', '*a', 'a.x'], answer: '&a', hint: 'An address.' }, ';'],
            [{ id: 's3', options: ['p->x', 'p.x', '*p.x', 'a->x'], answer: 'p->x', hint: 'Through the pointer.' }, ' = 10;'],
            ['printf("%d %d", a.x, a.y);'],
          ]}
          output={'10 5'}
        />
      </Section>

      <Section eyebrow="Think like the computer" title="Predict the output">
        <PredictOutput id="structs" levels={PREDICT} />
      </Section>

      <Section eyebrow="Debugging" title="Bug hunt">
        <BugHunt id="structs" bugs={BUGS} />
      </Section>

      <Section eyebrow="Remember it" title="Flashcards">
        <FlashCards id="structs" cards={FLASH} />
      </Section>

      <Section eyebrow="Revise in 30 seconds" title="Cheat sheet and common doubts">
        <CheatSheet
          title="Structs"
          rows={[
            { left: 'Design', right: 'struct T { int a; float b; };' },
            { left: 'Variable', right: 'struct T s = {1, 2.5};' },
            { left: 'Field', right: 's.a' },
            { left: 'Pointer field', right: 'p->a  ==  (*p).a' },
            { left: 'Array', right: 'struct T arr[10];  arr[i].a' },
            { left: 'Change in function', right: 'void f(struct T *p)  +  f(&s)' },
          ]}
          trick={
            <>
              <b>"Dot for the thing, arrow for the address".</b>
            </>
          }
        />
        <Doubts
          items={[
            { q: 'What is typedef?', a: <p>A nickname for a type: typedef struct student Student; then you can write Student s; instead of struct student s;. Many books use it; this course writes struct in full so you always see it is a struct.</p> },
            { q: 'Can a struct contain another struct?', a: <p>Yes: struct date dob; inside struct student. Access it with s.dob.year.</p> },
            { q: 'Can a struct contain a pointer to its own type?', a: <p>Yes, and that is exactly a linked list node: struct node {'{'} int data; struct node *next; {'}'};</p> },
          ]}
        />
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          { q: 'struct student s; how do you read its marks?', options: ['s->marks', 's.marks', '*s.marks', 'marks(s)'], answer: 1, explain: 'Dot for a variable.' },
          { q: 'struct student *p = &s; then p->marks is…', options: ['(*p).marks', '*p.marks', '&s.marks', 'p.marks'], answer: 0, explain: 'Follow the arrow, then take the field.' },
          { q: 'Defining struct student { … }; creates…', options: ['a variable', 'a new type (design only)', 'an array', 'a pointer'], answer: 1, explain: 'No memory until you declare a variable.' },
          { q: 'To let a function change a struct, pass…', options: ['the struct', 'its address', 'its size', 'nothing'], answer: 1, explain: 'f(&s) with a pointer parameter.' },
        ]}
      />
    </>
  );
}
