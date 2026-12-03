import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { MousePointerClick } from 'lucide-react';
import { Robot } from '@/components/learn/Robot';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { useProgress } from '@/lib/progress';
import type { LessonContentProps } from '../LessonPage';

const HELLO = ['#include <stdio.h>', '', 'int main() {', '    // Print a message on the screen', '    printf("Hello, World!\\n");', '    return 0;', '}'];

const NOTES: Record<number, { part: string; text: string }> = {
  0: {
    part: '#include <stdio.h>',
    text: 'Brings in the Standard Input Output library (stdio = standard input output). It tells the compiler about printf and scanf. Without it, C does not know what printf is.',
  },
  1: { part: '(empty line)', text: 'Blank lines are ignored by the compiler. Use them to make code easier to read.' },
  2: {
    part: 'int main() {',
    text: 'main is where every C program starts running. "int" means main gives back a whole number when it finishes. The { opens the body of main: everything until the matching } belongs to it.',
  },
  3: { part: '// Print a message…', text: 'A comment. The compiler skips everything after //. Comments are notes for humans explaining what the code does.' },
  4: {
    part: 'printf("Hello, World!\\n");',
    text: 'printf prints text on the screen. The text goes inside double quotes. \\n means "new line". The semicolon ; marks the end of this statement, like a full stop in English.',
  },
  5: { part: 'return 0;', text: 'Ends main and tells the operating system "the program finished successfully". 0 means success.' },
  6: { part: '}', text: 'Closes the body of main. Every { must have a matching }.' },
};

interface Break {
  id: string;
  label: string;
  code: string[];
  errorLine: number | null;
  compile: { kind?: 'cmd' | 'out' | 'err' | 'warn' | 'dim'; text: string }[];
  plain: string;
  runs: boolean;
}

const BREAKS: Break[] = [
  {
    id: 'ok',
    label: 'Correct program',
    code: HELLO,
    errorLine: null,
    compile: [],
    plain: 'No errors. The compiler builds the program, and running it prints the message.',
    runs: true,
  },
  {
    id: 'semi',
    label: 'Remove the ;',
    code: HELLO.map((l, i) => (i === 4 ? '    printf("Hello, World!\\n")' : l)),
    errorLine: 4,
    compile: [
      { kind: 'err', text: "hello.c:5:31: error: expected ';' before 'return'" },
      { kind: 'dim', text: '    5 |     printf("Hello, World!\\n")\n      |                               ^\n      |                               ;' },
    ],
    plain: 'Every statement must end with a semicolon. The compiler even shows where it expected the ; to be. Note: it reports the error near the next line, so always check the line above too.',
    runs: false,
  },
  {
    id: 'typo',
    label: 'Misspell printf',
    code: HELLO.map((l, i) => (i === 4 ? '    prinf("Hello, World!\\n");' : l)),
    errorLine: 4,
    compile: [
      { kind: 'err', text: "hello.c:5:5: error: implicit declaration of function 'prinf'; did you mean 'printf'?" },
      { kind: 'dim', text: '    5 |     prinf("Hello, World!\\n");\n      |     ^~~~~\n      |     printf' },
    ],
    plain: 'C has no function called prinf. Spelling must be exact. The compiler even suggests the right name.',
    runs: false,
  },
  {
    id: 'case',
    label: 'Write Printf',
    code: HELLO.map((l, i) => (i === 4 ? '    Printf("Hello, World!\\n");' : l)),
    errorLine: 4,
    compile: [{ kind: 'err', text: "hello.c:5:5: error: implicit declaration of function 'Printf'; did you mean 'printf'?" }],
    plain: 'C is case-sensitive. Printf and printf are completely different names. All C keywords and library functions are lowercase.',
    runs: false,
  },
  {
    id: 'include',
    label: 'Remove #include',
    code: HELLO.slice(2),
    errorLine: 2,
    compile: [
      { kind: 'err', text: "hello.c:3:5: error: implicit declaration of function 'printf'" },
      { kind: 'dim', text: "hello.c:1:1: note: include '<stdio.h>' or provide a declaration of 'printf'" },
    ],
    plain: 'Without #include <stdio.h>, the compiler has never heard of printf. The note tells you exactly which line to add back.',
    runs: false,
  },
  {
    id: 'brace',
    label: 'Remove the last }',
    code: HELLO.slice(0, 6),
    errorLine: 5,
    compile: [{ kind: 'err', text: 'hello.c:6:5: error: expected declaration or statement at end of input' }],
    plain: 'The { after main() was never closed. The compiler reached the end of the file still waiting for a }. Count your braces: every { needs a }.',
    runs: false,
  },
  {
    id: 'quote',
    label: 'Remove a quote',
    code: HELLO.map((l, i) => (i === 4 ? '    printf("Hello, World!\\n);' : l)),
    errorLine: 4,
    compile: [{ kind: 'err', text: 'hello.c:5:12: error: missing terminating " character' }],
    plain: 'Text in C starts and ends with a double quote. One is missing, so the compiler cannot tell where the text ends.',
    runs: false,
  },
];

export function StructureOfC({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="Your first program" title="Hello, World! line by line">
        <p>
          This is the classic first program in every language. It only prints one line, but it has every part a C program needs. <strong>Click any line</strong>{' '}
          to see what it does.
        </p>
        <AnnotatedHello />
      </Section>

      <Section eyebrow="Rules of C" title="Five rules to remember from day one">
        <div className="grid-2" style={{ gap: 12 }}>
          <Rule n="1" title="Statements end with ;">
            <code>printf("Hi");</code> The semicolon is like a full stop in a sentence.
          </Rule>
          <Rule n="2" title="C is case-sensitive">
            <code>printf</code>, <code>Printf</code> and <code>PRINTF</code> are three different names. Keywords are always lowercase.
          </Rule>
          <Rule n="3" title="Every program starts at main">
            The code inside <code>main() {'{ }'}</code> runs from top to bottom, one line after another.
          </Rule>
          <Rule n="4" title="Braces come in pairs">
            Every <code>{'{'}</code> needs a matching <code>{'}'}</code>. Indent the code inside so the pairs are easy to see.
          </Rule>
          <Rule n="5" title="Text goes in double quotes">
            <code>"Hello"</code> is text. A single character uses single quotes: <code>'A'</code>.
          </Rule>
          <Rule n="+" title="Comments are for humans">
            <code>// one line</code> or <code>/* many lines */</code>. The compiler ignores them.
          </Rule>
        </div>
      </Section>

      <Section eyebrow="Learn from errors" title="Break the program on purpose">
        <p>Errors are normal. The fastest way to stop fearing them is to cause them yourself and read what the compiler says.</p>
        <TryIt title="Pick a mistake and compile" hint="Each button breaks the program in a different way.">
          <BreakIt />
        </TryIt>
        <Callout kind="tip" title="How to read a compiler error">
          <code>hello.c:5:31: error: …</code> means file <strong>hello.c</strong>, line <strong>5</strong>, column <strong>31</strong>. Go to that line, read
          the message, and fix only the <strong>first</strong> error. One mistake often causes several errors after it.
        </Callout>
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'Where does a C program start running?',
            options: ['At the first line of the file', 'At #include', 'At the main() function', 'At the last line'],
            answer: 2,
            explain: 'Execution always begins at main(). Code inside it runs from top to bottom.',
          },
          {
            q: 'What is missing in this line?',
            code: <CodeBlock lang="c" lines={['printf("Good morning")']} showNumbers={false} />,
            options: ['A semicolon at the end', 'A # symbol', 'The word int', 'Nothing, it is correct'],
            answer: 0,
            explain: 'Every statement ends with ;. It should be printf("Good morning");',
          },
          {
            q: 'Why do we write #include <stdio.h>?',
            options: ['To start the main function', 'So the compiler knows about printf and scanf', 'To add comments', 'To make the program faster'],
            answer: 1,
            explain: 'stdio.h declares the standard input/output functions like printf and scanf.',
          },
          {
            q: 'What does return 0; at the end of main mean?',
            options: ['Print 0 on the screen', 'The program ended successfully', 'Restart the program', 'Set every variable to 0'],
            answer: 1,
            explain: 'return 0 tells the operating system the program finished without problems.',
          },
        ]}
      />
    </>
  );
}

function AnnotatedHello() {
  const { award } = useProgress();
  const [line, setLine] = useState<number | null>(null);
  const [seen, setSeen] = useState<Set<number>>(new Set());
  const click = (i: number) => {
    setLine(i);
    const next = new Set(seen).add(i);
    setSeen(next);
    if ([0, 2, 4, 5].every((k) => next.has(k))) award('annotated-hello', 10, 'Explored Hello, World');
  };
  const note = line !== null ? NOTES[line] : null;
  return (
    <div className="annotated">
      <CodeBlock lang="c" title="hello.c" lines={HELLO} onLineClick={click} active={line !== null ? [line] : []} />
      <div className="explain-card" aria-live="polite">
        {note ? (
          <div className="row anim-fade-up" key={line} style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            <Robot mood="talk" size={40} />
            <div className="stack-sm" style={{ gap: 4 }}>
              <span className="part">
                Line {line! + 1}: {note.part}
              </span>
              <p>{note.text}</p>
            </div>
          </div>
        ) : (
          <div className="row muted" style={{ gap: 10 }}>
            <MousePointerClick aria-hidden style={{ width: 20, height: 20 }} />
            Click a line of code to see what it means.
          </div>
        )}
        <span className="text-xs muted">
          {seen.size} of {HELLO.length} lines explored
        </span>
      </div>
    </div>
  );
}

function Rule({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <div className="unit" style={{ gap: 6 }}>
      <h4>
        <span className="quiz-num" style={{ background: 'var(--brand-50)', color: 'var(--brand-700)' }}>
          {n}
        </span>
        {title}
      </h4>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--gray-600)' }}>{children}</p>
    </div>
  );
}

const LINE_H = 22.75; // 13px * 1.75 line height
const CODE_TOP = 42; // title bar + padding

function BreakIt() {
  const { award } = useProgress();
  const [id, setId] = useState('ok');
  const [tried, setTried] = useState<Set<string>>(new Set(['ok']));
  const [scanning, setScanning] = useState(false);
  const [scanKey, setScanKey] = useState(0);
  const br = BREAKS.find((b) => b.id === id)!;
  const stopAt = br.errorLine ?? br.code.length;
  const scanMs = 300 + stopAt * 160;

  useEffect(() => {
    if (!scanning) return;
    const t = window.setTimeout(() => setScanning(false), scanMs + 150);
    return () => window.clearTimeout(t);
  }, [scanning, scanKey, scanMs]);

  const pick = (k: string) => {
    setId(k);
    setScanning(true);
    setScanKey((n) => n + 1);
    const next = new Set(tried).add(k);
    setTried(next);
    if (next.size >= 4) award('break-it', 10, 'Read 3 compiler errors');
  };
  return (
    <>
      <div className="toggle-row">
        {BREAKS.map((b) => (
          <button key={b.id} className={`chip ${id === b.id && !scanning ? (b.runs ? 'correct' : 'wrong') : ''}`} onClick={() => pick(b.id)}>
            {b.label}
          </button>
        ))}
      </div>
      <div className="scan-wrap">
        <CodeBlock lang="c" title="hello.c" lines={br.code} errorLine={scanning ? null : br.errorLine} />
        {scanning && (
          <span
            key={scanKey}
            className="scan-beam"
            style={{ '--scan-from': `${CODE_TOP - 26}px`, '--scan-to': `${CODE_TOP + stopAt * LINE_H - 2}px`, '--scan-dur': `${scanMs}ms` } as CSSProperties}
          />
        )}
      </div>
      <div className="row" style={{ gap: 12, alignItems: 'center' }}>
        <Robot key={`${id}-${scanning}`} mood={scanning ? 'think' : br.runs ? 'happy' : 'sad'} size={44} />
        <span className="text-sm muted">{scanning ? 'The compiler is reading your code, line by line…' : br.runs ? 'No problems found.' : `Stopped at line ${stopAt + 1}.`}</span>
      </div>
      {scanning ? (
        <Terminal lines={[{ kind: 'cmd', text: 'gcc hello.c -o hello' }, { kind: 'dim', text: 'compiling…' }]} />
      ) : (
        <>
          <Terminal
            lines={[
              { kind: 'cmd', text: 'gcc hello.c -o hello' },
              ...br.compile,
              ...(br.runs ? [{ kind: 'cmd' as const, text: './hello' }, { text: 'Hello, World!' }] : [{ kind: 'dim' as const, text: '(program was not created)' }]),
            ]}
          />
          <div className={`callout anim-fade-up ${br.runs ? 'callout-tip' : 'callout-mistake'}`} style={{ fontSize: 'var(--text-sm)' }}>
            <div>
              <b>{br.runs ? 'Compiled successfully' : 'In simple words'}</b>
              {br.plain}
            </div>
          </div>
        </>
      )}
    </>
  );
}
