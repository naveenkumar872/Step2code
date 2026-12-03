import { lazy, Suspense, useState, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';
import { LESSON_FILES } from './lessonFiles';
import { ContentBoundary, ContentLoading } from '@/components/paywall/ContentBoundary';
import { lessonNeed } from '@/lib/access';
import { Confetti, Robot, RobotSays } from '@/components/learn/Robot';
import { CourseContents, LessonSidebar } from '@/components/learn/LessonSidebar';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, CircleCheck, Clock, PanelRightOpen } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { allLessons, course, findLesson } from '@/data/course';
import { useProgress } from '@/lib/progress';

const INTROS: Record<string, ReactNode> = {
  'pointers-arrays': (
    <>
      An array is a row of boxes side by side. With a pointer you can <b>walk</b> along them. Let's see why a[i] is really *(a + i).
    </>
  ),
  'structs': (
    <>
      One student has a roll number, a name and marks. A <b>struct</b> keeps them together like an ID card.
    </>
  ),
  'dynamic-memory': (
    <>
      What if you don't know how much memory you need until the program runs? Ask the <b>heap</b> with malloc, and give it back with free.
    </>
  ),
  'linked-list-basics': (
    <>
      Like a treasure hunt where each clue says where the next one is: a <b>linked list</b>. Let's build one node by node.
    </>
  ),
  'linked-list-insert': (
    <>
      Adding to a list means changing just a couple of arrows, but in the <b>right order</b>. Get it wrong and part of the list is lost.
    </>
  ),
  'linked-list-delete': (
    <>
      To remove a node, its neighbour simply skips over it, and then we free it. Let's delete and search.
    </>
  ),
  'linked-list-stack-queue': (
    <>
      The stack and queue from Module 8, rebuilt with nodes: no fixed size, no overflow. Plus lists you can walk <b>both ways</b>.
    </>
  ),
  'reverse-linked-list': (
    <>
      Welcome to Module 10! To reverse a list we do not move a single node: we just turn every arrow round, one node at a time. Let's see how.
    </>
  ),
  'fast-slow-pointers': (
    <>
      Two walkers on the same list: one takes 1 step, the other takes 2. That simple trick finds the <b>middle</b> and catches <b>loops</b>.
    </>
  ),
  'merge-sorted-lists': (
    <>
      Two sorted lists, one sorted result, and not a single new node: we just <b>re-link</b> the arrows in the right order.
    </>
  ),
  'circular-linked-list': (
    <>
      What if the last node pointed back to the first? A list with <b>no end</b>, perfect for things that go round and round.
    </>
  ),
  'postfix-evaluation': (
    <>
      Welcome to Module 11! How does a calculator know the order of operations? The trick is a stack and a different way of writing sums.
    </>
  ),
  'infix-to-postfix': (
    <>
      Last lesson used postfix. Now we make it: turn <b>a + b × c</b> into postfix using a stack for the operators.
    </>
  ),
  'next-greater-element': (
    <>
      For every number, find the first bigger one to its right. The slow way is O(n²); a clever stack makes it <b>O(n)</b>.
    </>
  ),
  'hash-table-chaining': (
    <>
      Find any key in about one step, however many keys there are. Meet the <b>hash table</b>.
    </>
  ),
  'hash-collisions-probing': (
    <>
      Another way to handle collisions: no linked lists, just <b>take the next free slot</b>, like parking a car.
    </>
  ),
  'tree-basics': (
    <>
      Lists go in a line. A <b>tree</b> branches out, like a family tree: one root at the top, children below.
    </>
  ),
  'binary-tree-c': (
    <>
      Each node gets two pointers, <b>left</b> and <b>right</b>. Let's build a small tree in C, node by node.
    </>
  ),
  'tree-traversals': (
    <>
      Three ways to visit every node: <b>pre</b>, <b>in</b> and <b>post</b> order. The only difference is when you print.
    </>
  ),
  'level-order-traversal': (
    <>
      Visit the tree <b>level by level</b>, top to bottom, using a queue to remember who is next.
    </>
  ),
  'bst-insert-search': (
    <>
      Smaller on the left, bigger on the right. That one rule makes search <b>skip half the tree</b> at every step.
    </>
  ),
  'bst-delete': (
    <>
      Deleting has <b>three cases</b>: a leaf, one child, two children. The last one borrows the next bigger value.
    </>
  ),
  'tree-height-count': (
    <>
      Height, count, leaves, sum: <b>ask both children, then combine</b>. One pattern answers them all.
    </>
  ),
  'tree-interview': (
    <>
      Three interview favourites: <b>mirror</b> a tree, check if it is <b>balanced</b>, and find a <b>common ancestor</b>.
    </>
  ),
  'hashing-interview': (
    <>
      Three interview favourites, each turned from O(n²) into <b>one pass</b> by remembering what we have seen.
    </>
  ),
  'linked-list-interview': (
    <>
      Two classic interview questions, solved with the tricks from this module: a <b>gap</b> between two pointers, and <b>reverse half, then compare</b>.
    </>
  ),
  'pointers-basics': (
    <>
      Welcome to <b>Module 9</b>! Every box in memory has an address. A <b>pointer</b> remembers an address, and we will draw it as an arrow. Let's follow the arrows.
    </>
  ),
  'what-is-dsa': (
    <>
      Welcome to <b>Module 8: DSA</b>! Same problem, two programs: one takes a second, the other takes an hour. Let's learn why, and how to write the fast one.
    </>
  ),
  'time-complexity': (
    <>
      How do we compare programs fairly? Not with a stopwatch: we <b>count steps</b> as n grows. That's Big-O.
    </>
  ),
  'binary-search': (
    <>
      Guess a number from 1 to 100 in 7 tries? Halve the range every time. Let's turn that game into <b>binary search</b>.
    </>
  ),
  'selection-sort': (
    <>
      Our first sorting algorithm: find the <b>smallest</b>, put it first, repeat. Simple and slow, but very clear.
    </>
  ),
  'insertion-sort': (
    <>
      Sorting cards in your hand? You already know <b>insertion sort</b>. Let's teach it to C.
    </>
  ),
  'merge-sort': (
    <>
      Divide and conquer: split the work, solve the small parts, <b>merge</b> the answers. Our first O(n log n) sort.
    </>
  ),
  'quick-sort': (
    <>
      Pick a pivot, smaller ones left, bigger ones right, repeat. <b>Quick sort</b> is the sort most libraries use.
    </>
  ),
  'stack-dsa': (
    <>
      A stack of plates: add on top, take from the top. You've already met one, the <b>call stack</b>! Now build your own.
    </>
  ),
  'queue-dsa': (
    <>
      The canteen line: join at the back, served from the front. Let's build a <b>queue</b> that never wastes a box.
    </>
  ),
  'two-pointers-window': (
    <>
      Two clever patterns that turn slow nested loops into <b>one pass</b>: squeeze from both ends, or slide a window.
    </>
  ),
  'prefix-sums-hashing': (
    <>
      Pre-compute once, answer instantly. <b>Prefix sums</b> and <b>count arrays</b> trade a little memory for a lot of speed.
    </>
  ),
  'interview-problems': (
    <>
      Four questions that appear in almost every placement test. Each has a slow answer and a smart <b>O(n)</b> one. Let's crack them.
    </>
  ),
  'what-is-a-function': (
    <>
      Welcome to <b>Module 7</b>! You've used printf and sqrt for ages. Now you'll write your <b>own</b> functions: write a job once, use it everywhere.
    </>
  ),
  'defining-calling-functions': (
    <>
      Write a recipe, then cook it. Watch me <b>jump</b> into a function, run it, and come <b>back</b> exactly where I left off.
    </>
  ),
  'parameters-arguments': (
    <>
      A function that prints "a" table needs to know <b>which</b> table. Let's hand it values: parameters and arguments.
    </>
  ),
  'return-values': (
    <>
      Some functions do a job; others <b>answer a question</b>. Let's send answers back with return.
    </>
  ),
  'function-prototypes': (
    <>
      Want main at the top and the details below? A <b>prototype</b> is a promise that tells me the function exists.
    </>
  ),
  'tracing-function-calls': (
    <>
      Let me show you my <b>call stack</b>: a pile of plates, one per call, each with its own boxes. Newest on top!
    </>
  ),
  'pass-by-value': (
    <>
      Why does swap() not swap? Because I hand functions a <b>photocopy</b> of your values, never the originals.
    </>
  ),
  'scope-lifetime': (
    <>
      Local, global, static: who can see a variable, and how long does it <b>live</b>? Let's count some calls.
    </>
  ),
  'arrays-to-functions': (
    <>
      Arrays and strings travel to functions differently: <b>no copy</b>, the same boxes. Let's build a toolkit.
    </>
  ),
  'recursion-basics': (
    <>
      A function that calls <b>itself</b>! It sounds like magic, but it's just plates stacking up and coming back down.
    </>
  ),
  'recursion-programs': (
    <>
      Fibonacci, power, digits, GCD: the classic recursion questions. Trust the smaller call and <b>stop at the base case</b>.
    </>
  ),
  'function-lab-programs': (
    <>
      Time to put it together: prime ranges, Armstrong numbers and a <b>menu-driven calculator</b>, all built from small functions.
    </>
  ),
  'what-is-a-string': (
    <>
      Welcome to <b>Module 6</b>! Names, messages, passwords: text is everywhere. In C, text is just an array of letters with a secret{' '}
      <b>stop sign</b> at the end.
    </>
  ),
  'strings-in-memory': (
    <>
      Let's look inside my memory again. Every letter is really a <b>number</b>, and the stop sign '\0' is the number <b>0</b>.
    </>
  ),
  'declaring-strings': (
    <>
      Four ways to create a string, and one rule to always remember: leave room for the <b>'\0'</b>.
    </>
  ),
  'read-print-strings': (
    <>
      Reading a word is easy. Reading a <b>full name with spaces</b> needs a different tool. And watch out for the leftover Enter key!
    </>
  ),
  'tracing-strings': (
    <>
      Time to trace again! This time the boxes hold letters, and every loop runs until it meets the <b>'\0'</b>.
    </>
  ),
  'characters-ascii': (
    <>
      Here's my secret: I don't know any letters. To me, 'A' is just <b>65</b>. Let's do maths with letters!
    </>
  ),
  'string-length-counting': (
    <>
      Vowels, digits, spaces, words: let's count them all in <b>one loop</b>, and build a password checker.
    </>
  ),
  'string-functions': (
    <>
      Tired of writing loops? <b>string.h</b> has ready-made tools: strlen, strcpy, strcat, strcmp. Let's open the toolbox.
    </>
  ),
  'string-programs': (
    <>
      Reverse, palindrome, change case: the <b>lab favourites</b>. You already know the tricks from arrays.
    </>
  ),
  'char-frequency': (
    <>
      Which letter appears most? Let each letter pick its own counter, and learn to <b>remove</b> characters cleanly.
    </>
  ),
  'array-of-strings': (
    <>
      One name is a row of letters. A whole class register is a <b>table</b> of letters: one row per name.
    </>
  ),
  'searching-strings': (
    <>
      Ctrl + F! Let's find a letter, then find a <b>whole word</b> by sliding it along the text.
    </>
  ),
  'what-is-an-array': (
    <>
      Welcome to <b>Module 5</b>! What if you need to store 60 marks? 60 variables? No way. Let me show you my favourite trick: <b>one name, many boxes</b>.
    </>
  ),
  'arrays-in-memory': (
    <>
      Let's look <b>inside my memory</b>. You'll see why arrays are so fast, and finally understand why counting starts at <b>0</b>.
    </>
  ),
  'declaring-arrays': (
    <>
      Booking boxes and filling them. Four ways to create an array, and one trap: <b>garbage</b> in empty boxes.
    </>
  ),
  'read-print-arrays': (
    <>
      One scanf, one printf, and a loop. That's all you need to read and print <b>any number</b> of values.
    </>
  ),
  'tracing-arrays': (
    <>
      Time to be the computer again! This time your trace table has a column for the <b>whole array</b>.
    </>
  ),
  'sum-max-min': (
    <>
      Total, average, topper, lowest. Every report card in the world is built from these <b>four patterns</b>.
    </>
  ),
  'searching-arrays': (
    <>
      Is my roll number on the list? Let's search box by box, and learn where to say <b>"not found"</b>.
    </>
  ),
  'array-programs': (
    <>
      Reverse, copy, count, second largest: four lab favourites. They all need one small skill: the <b>swap</b>.
    </>
  ),
  'insert-delete': (
    <>
      Someone joins the queue, someone leaves. Watch everyone <b>shift</b> to make room or fill the gap.
    </>
  ),
  'frequency-duplicates': (
    <>
      Counting votes and catching duplicates. My favourite trick: let the <b>value pick its own counter</b>.
    </>
  ),
  'bubble-sort': (
    <>
      Line up by height! Compare neighbours, swap, repeat. Watch the big numbers <b>bubble to the back</b>.
    </>
  ),
  '2d-arrays': (
    <>
      Rows and columns, like a theatre or a marksheet. Now each box needs <b>two numbers</b> to find it.
    </>
  ),
  'matrix-programs': (
    <>
      Matrices from your maths class: add, transpose, multiply. In C they're just <b>nested loops</b>.
    </>
  ),
  '3d-arrays': (
    <>
      Stack the tables! Classes × students × subjects. <b>Three indexes, three loops</b>.
    </>
  ),
  'what-is-a-loop': (
    <>
      Welcome to <b>Module 4</b>! Writing the same line 100 times? No way. I can <b>repeat</b> work for you, as many times as you need. That's a loop.
    </>
  ),
  'while-loop': (
    <>
      "<b>As long as</b> it's true, keep going." That's all a while loop is. Let's fill a tank, count down to liftoff and double some money.
    </>
  ),
  'do-while-loop': (
    <>
      Some things must happen <b>at least once</b>, like showing a menu. For that I <b>do</b> first and <b>ask</b> later.
    </>
  ),
  'for-loop': (
    <>
      When you know exactly how many times, use my favourite: the <b>for</b> loop. Start, stop and step, all on one line.
    </>
  ),
  'tracing-loops': (
    <>
      Want to never get a loop question wrong? Become the computer! Today we <b>trace</b> loops on paper, row by row.
    </>
  ),
  'loops-with-conditions': (
    <>
      A loop visits everything. An <b>if</b> picks what you want. Together they count passes, add bills and find the topper.
    </>
  ),
  'break-continue': (
    <>
      Two emergency buttons: <b>break</b> stops the loop, <b>continue</b> skips just this round. Let's press both.
    </>
  ),
  'nested-loops': (
    <>
      A loop <b>inside</b> a loop. Think rows and columns: for each row, fill every seat.
    </>
  ),
  'pattern-printing': (
    <>
      Stars, triangles, pyramids! The favourite lab question becomes easy with just <b>3 questions</b>.
    </>
  ),
  'loop-lab-programs': (
    <>
      The famous ones: <b>factorial, reverse, palindrome, prime, Fibonacci</b>. You already know every piece. Let's put them together.
    </>
  ),
  'what-is-a-condition': (
    <>
      Welcome to <b>Module 3</b>! Until now I ran every line, top to bottom. Now I'll learn to <b>decide</b>: check something, then choose what to do.
    </>
  ),
  'writing-conditions': (
    <>
      A decision needs a clear <b>yes/no question</b>. Let's see how to give me that question using the <b>operators</b> you already know.
    </>
  ),
  'if-else': (
    <>
      Time to write real decisions: <b>if</b> something is true do this, <b>else</b> do that. Watch out for two tiny traps that catch everyone.
    </>
  ),
  'else-if-nested': (
    <>
      Two roads are not always enough. Let's build a <b>ladder</b> of choices, and put a question <b>inside</b> a question.
    </>
  ),
  'switch-case': (
    <>
      When one number picks from a menu of choices, I can <b>jump straight</b> to the right one with <b>switch</b>. Just don't forget your <b>break</b>!
    </>
  ),
  'what-is-an-operator': (
    <>
      Welcome to <b>Module 2</b>! I can store values, but how do I <b>do things</b> with them? With <b>operators</b>. Let's see what they are and what happens inside me when I use one.
    </>
  ),
  'arithmetic-operators': (
    <>
      Now let's make me <b>calculate</b>: + − * / %. Watch out: my division has a surprise for you.
    </>
  ),
  'relational-logical': (
    <>
      Programs need to make decisions. Before that, I need to answer <b>yes/no questions</b>. In my world, yes is <b>1</b> and no is <b>0</b>.
    </>
  ),
  'assignment-operators': (
    <>
      The <b>=</b> sign in C is not "equals". It is an <b>arrow</b> that puts a value into a box. Let's see how it works, and learn the shortcuts that save typing.
    </>
  ),
  'increment-decrement': (
    <>
      Likes, lives, levels, loop counters: so much code just adds or takes away <b>1</b>. Meet <b>++</b> and <b>--</b>, and the famous <b>x++ vs ++x</b> puzzle.
    </>
  ),
  'operator-precedence': (
    <>
      When a line has many operators, which one do I do first? Get this wrong and your formula gives the wrong answer, <b>without any error</b>.
    </>
  ),
  'what-is-a-program': (
    <>
      Hi, I'm <b>Bit</b>, your coding robot. I do <b>exactly</b> what you tell me, nothing more. Let's see what that means.
    </>
  ),
  'how-a-computer-works': (
    <>
      Ever wondered what happens inside me when your program runs? Let's follow the numbers as they travel through my <b>CPU</b> and <b>memory</b>.
    </>
  ),
  'structure-of-c': (
    <>
      Time to write real C! We'll read Hello, World line by line, then <b>break it on purpose</b> to see what the compiler says.
    </>
  ),
  'data-types': (
    <>
      I keep every value in a box. But a whole number, a decimal and a letter need <b>different boxes</b>. Let's pick the right one.
    </>
  ),
  variables: (
    <>
      Variables are my <b>labelled boxes</b> in memory. Watch the values go in, change and get replaced.
    </>
  ),
  'format-specifiers': (
    <>
      When you ask me to print a box, I need to know <b>how to read it</b>. That's what %d, %f and %c are for.
    </>
  ),
  printf: (
    <>
      printf is how I <b>talk to you</b> on the screen. Let's make the output look exactly how you want.
    </>
  ),
  scanf: (
    <>
      Now it's your turn to talk to me! scanf lets me <b>listen to the keyboard</b>. Type something and watch where it goes.
    </>
  ),
};

export interface LessonContentProps {
  /** Call when the end-of-lesson quiz is passed. */
  complete: () => void;
}

/** Every lesson file, loaded only when it is opened. On the live site the server sends a paid lesson only to students whose plan includes it. */
const LESSON_MODULES = import.meta.glob<Record<string, ComponentType<LessonContentProps>>>(['./lessons/**/*.tsx', '!./lessons/extras/**']);
const lessonCache = new Map<string, LazyExoticComponent<ComponentType<LessonContentProps>>>();
function lessonComponent(slug: string) {
  const f = LESSON_FILES[slug];
  const load = f && LESSON_MODULES[`./lessons/${f.file}.tsx`];
  if (!f || !load) return null;
  let c = lessonCache.get(slug);
  if (!c) {
    c = lazy(() => load().then((m) => ({ default: m[f.name] })));
    lessonCache.set(slug, c);
  }
  return c;
}

const PANEL_KEY = 's2c-lesson-panel';

export function LessonPage() {
  const { slug = '' } = useParams();
  const found = findLesson(slug);
  const { award, isDone } = useProgress();
  // The right-hand panel (module progress + lesson list) starts hidden so lessons get the full width.
  const [panelOpen, setPanelOpen] = useState(() => {
    try {
      return localStorage.getItem(PANEL_KEY) === 'open';
    } catch {
      return false;
    }
  });
  const togglePanel = (open: boolean) => {
    setPanelOpen(open);
    try {
      localStorage.setItem(PANEL_KEY, open ? 'open' : 'closed');
    } catch {
      /* storage blocked: keep it for this visit only */
    }
  };

  const Content = lessonComponent(slug);
  if (!found || !Content) {
    return (
      <Card title="Lesson not found">
        <Link to="/app/learn" className="btn btn-primary" style={{ width: 'fit-content' }}>
          Back to course
        </Link>
      </Card>
    );
  }

  const { lesson, prev, next } = found;
  const completed = isDone(`lesson-${slug}`);
  const lessonNo = allLessons.filter((l) => l.module.id === lesson.module.id).findIndex((l) => l.slug === slug) + 1;
  const complete = () => award(`lesson-${slug}`, 30, `Lesson ${lessonNo} complete`);
  const moduleLessons = allLessons.filter((l) => l.module.id === lesson.module.id);

  return (
    <div className={`lesson-layout ${panelOpen ? 'panel-open' : 'panel-closed'}`}>
      <article className="lesson" key={slug}>
        <details className="mobile-contents">
          <summary>
            <span>
              Module {lesson.module.number}: {lesson.module.title} · Lesson {lessonNo}
            </span>
            <span className="text-xs muted">Lessons in this module</span>
          </summary>
          <CourseContents currentSlug={slug} currentModule={lesson.module.id} onlyCurrent />
        </details>
        <header className="lesson-header">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/app/learn">C course</Link>
            <span aria-hidden>/</span>
            <span>
              Module {lesson.module.number}: {lesson.module.title}
            </span>
          </nav>
          <div className="meta">
            <span className="badge badge-brand">Module {lesson.module.number} · Lesson {lessonNo}</span>
            <span className="badge">
              <Clock /> {lesson.minutes} min
            </span>
            {completed && (
              <span className="badge badge-success">
                <CircleCheck /> Completed
              </span>
            )}
          </div>
          <h1>{lesson.title}</h1>
          <p className="lead">{lesson.summary}</p>
          <div className="outcomes">
            <b>By the end of this lesson you can:</b>
            <ul>
              {lesson.outcomes.map((o) => (
                <li key={o}>
                  <Check aria-hidden /> {o}
                </li>
              ))}
            </ul>
          </div>
        </header>

        {INTROS[slug] && <RobotSays mood="talk">{INTROS[slug]}</RobotSays>}

        <ContentBoundary key={slug} need={lessonNeed(slug)} what="This lesson">
          <Suspense fallback={<ContentLoading what="lesson" />}>
            <Content complete={complete} />
          </Suspense>
        </ContentBoundary>

        {completed && (
          <div className="complete-banner anim-pop">
            <Confetti />
            <Robot mood="celebrate" size={56} />
            <div style={{ flex: 1 }}>
              <b>Lesson complete. +30 XP</b>
              <div className="text-sm muted">
                {next
                  ? next.module.id !== lesson.module.id
                    ? `Module ${lesson.module.number} finished! Next: Module ${next.module.number}, ${next.module.title}.`
                    : `Next up: ${next.title}`
                  : `You finished Module ${lesson.module.number}! Coming next: Module ${lesson.module.number + 1}, ${course.find((m) => m.number === lesson.module.number + 1)?.title ?? 'more lessons'}.`}
              </div>
            </div>
          </div>
        )}

        <footer className="lesson-footer">
          {prev ? (
            <Link to={`/app/learn/${prev.slug}`} className="btn btn-secondary">
              <ArrowLeft /> {prev.title}
            </Link>
          ) : (
            <Link to="/app/learn" className="btn btn-secondary">
              <ArrowLeft /> Course overview
            </Link>
          )}
          {next ? (
            <Link to={`/app/learn/${next.slug}`} className={`btn ${completed ? 'btn-primary' : 'btn-secondary'}`}>
              Next: {next.title} <ArrowRight />
            </Link>
          ) : (
            <Link to="/app/learn" className="btn btn-primary">
              Back to course <ArrowRight />
            </Link>
          )}
        </footer>
      </article>

      {panelOpen ? (
        <LessonSidebar
          slug={slug}
          moduleId={lesson.module.id}
          moduleNumber={lesson.module.number}
          moduleTitle={lesson.module.title}
          done={moduleLessons.filter((l) => isDone(`lesson-${l.slug}`)).length}
          total={moduleLessons.length}
          onClose={() => togglePanel(false)}
        />
      ) : (
        <button className="panel-tab" onClick={() => togglePanel(true)} title="Show lessons and contents" aria-label="Show lessons in this module and page contents">
          <PanelRightOpen />
          <span>Lessons · Contents</span>
        </button>
      )}
    </div>
  );
}
