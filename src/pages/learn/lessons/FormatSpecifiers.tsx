import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Callout, Quiz, Section, Terminal, TryIt } from '@/components/learn/LessonKit';
import { CodeBlock } from '@/components/ui/CodeBlock';
import { formatPrintf, type CValue } from '@/lib/cprintf';
import { useProgress } from '@/lib/progress';
import { PrintfAnimator } from '@/components/learn/PrintfAnimator';
import { Robot } from '@/components/learn/Robot';
import { shuffle } from '@/lib/utils';
import type { LessonContentProps } from '../LessonPage';

const SPECS: { spec: string; type: string; value: CValue; decl: string; note?: string }[] = [
  { spec: '%d', type: 'int', value: { type: 'int', value: 19 }, decl: 'int age = 19;' },
  { spec: '%f', type: 'float, double', value: { type: 'float', value: Math.fround(8.5) }, decl: 'float cgpa = 8.5;', note: 'Shows 6 decimal places by default' },
  { spec: '%.2f', type: 'float, double', value: { type: 'float', value: Math.fround(49.99) }, decl: 'float price = 49.99;', note: '2 decimal places' },
  { spec: '%c', type: 'char', value: { type: 'char', value: 65 }, decl: "char grade = 'A';" },
  { spec: '%s', type: 'string (text)', value: { type: 'string', value: 'Aditi' }, decl: 'char name[] = "Aditi";' },
  { spec: '%ld', type: 'long', value: { type: 'long', value: 3000000000 }, decl: 'long views = 3000000000;' },
  { spec: '%u', type: 'unsigned int', value: { type: 'int', value: 40000 }, decl: 'unsigned int n = 40000;' },
  { spec: '%e', type: 'float, double', value: { type: 'double', value: 384400 }, decl: 'double km = 384400;', note: 'Scientific notation' },
  { spec: '%x', type: 'int (as hex)', value: { type: 'int', value: 255 }, decl: 'int n = 255;', note: 'Hexadecimal' },
  { spec: '%%', type: '—', value: { type: 'int', value: 0 }, decl: '', note: 'Prints a % sign' },
];

const VALUES: Record<string, { decl: string; v: CValue }> = {
  age: { decl: 'int age = 19;', v: { type: 'int', value: 19 } },
  price: { decl: 'float price = 49.99;', v: { type: 'float', value: Math.fround(49.99) } },
  grade: { decl: "char grade = 'A';", v: { type: 'char', value: 65 } },
  name: { decl: 'char name[] = "Aditi";', v: { type: 'string', value: 'Aditi' } },
};

const MATCH = [
  { decl: 'int roll = 23;', answer: '%d' },
  { decl: 'float cgpa = 8.5;', answer: '%f' },
  { decl: "char section = 'B';", answer: '%c' },
  { decl: 'char city[] = "Chennai";', answer: '%s' },
  { decl: 'double distance = 384400.5;', answer: '%f' },
];

export function FormatSpecifiers({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="The idea" title="A placeholder that says what kind of value goes here">
        <p>
          When you print a variable, C needs to know how to read the bits in its box: as a whole number, a decimal or a character. A{' '}
          <strong>format specifier</strong> is a placeholder starting with <code>%</code> that tells printf and scanf exactly that.
        </p>
        <CodeBlock lang="c" lines={['int age = 19;', 'printf("I am %d years old\\n", age);']} />
        <Terminal lines={[{ text: 'I am 19 years old' }]} />
        <Callout kind="analogy">
          A form says "Name: ______ Age: ___". Each blank expects a certain kind of answer. <code>%d</code> is a blank for a whole number, <code>%c</code> a blank
          for one character. printf fills each blank with the value you give after the comma.
        </Callout>
      </Section>

      <Section eyebrow="Reference" title="The format specifiers you'll use">
        <div className="card table-wrap spec-table">
          <table className="table">
            <thead>
              <tr>
                <th>Specifier</th>
                <th>Used for</th>
                <th>Example</th>
                <th>Prints</th>
              </tr>
            </thead>
            <tbody>
              {SPECS.map((s) => {
                const out = s.spec === '%%' ? '%' : formatPrintf(s.spec, [s.value]).output;
                return (
                  <tr key={s.spec}>
                    <td className="strong">
                      <code>{s.spec}</code>
                    </td>
                    <td>
                      {s.type}
                      {s.note && <div className="text-xs muted">{s.note}</div>}
                    </td>
                    <td>
                      <code style={{ fontWeight: 400, color: 'var(--gray-700)' }}>{s.decl || 'printf("100%%");'}</code>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)' }}>{s.spec === '%%' ? '100%' : out}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Callout kind="remember" title="The four you'll use most">
          <code>%d</code> int · <code>%f</code> float and double · <code>%c</code> char · <code>%s</code> text
        </Callout>
      </Section>

      <Section eyebrow="Order matters" title="Specifiers and values are matched in order">
        <p>The first specifier gets the first value after the format string, the second gets the second, and so on. Press Play and watch.</p>
        <PrintfAnimator
          format={'%s is %d years old, CGPA %.1f\n'}
          args={[
            { name: 'name', value: { type: 'string', value: 'Aditi' } },
            { name: 'age', value: { type: 'int', value: 19 } },
            { name: 'cgpa', value: { type: 'float', value: Math.fround(8.47) } },
          ]}
        />
        <Callout kind="mistake">
          Swapping the values gives the wrong output: <code>printf("%s is %d", age, name);</code> asks %s to print a number, which usually crashes the program.
        </Callout>
      </Section>

      <Section eyebrow="Practice" title="Pick the right specifier">
        <TryIt title="Match each variable to its specifier for printf">
          <MatchGame />
        </TryIt>
      </Section>

      <Section eyebrow="See the damage" title="What happens with the wrong specifier">
        <p>
          C does <strong>not</strong> convert the value for you. If the specifier doesn't match the type, printf reads the bits the wrong way and prints nonsense.
          The compiler warns you, but still builds the program.
        </p>
        <TryIt title="Mix and match" hint="Pick a variable and a specifier. Try the wrong ones on purpose.">
          <Mismatch />
        </TryIt>
        <Callout kind="tip" title="%f or %lf?">
          In <strong>printf</strong>, use <code>%f</code> for both float and double. In <strong>scanf</strong>, use <code>%f</code> for float and{' '}
          <code>%lf</code> for double. This difference catches many students in exams.
        </Callout>
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'Which specifier prints a char?',
            options: ['%d', '%c', '%s', '%ch'],
            answer: 1,
            explain: '%c is for a single character. %s is for text (a string).',
          },
          {
            q: 'What does this print?',
            code: <CodeBlock lang="c" lines={['float temp = 36.6;', 'printf("%.1f", temp);']} />,
            options: ['36', '36.6', '36.600000', '37'],
            answer: 1,
            explain: '%.1f prints one digit after the decimal point.',
          },
          {
            q: 'You want to read a double with scanf. Which specifier?',
            options: ['%f', '%d', '%lf', '%df'],
            answer: 2,
            explain: 'scanf needs %lf for double. printf accepts %f for both.',
          },
          {
            q: 'How many values must follow this format string?',
            code: <CodeBlock lang="c" lines={['printf("%s scored %d in %s", ...);']} showNumbers={false} />,
            options: ['1', '2', '3', '0'],
            answer: 2,
            explain: 'There are three specifiers, so printf needs three values, in the same order.',
          },
        ]}
      />
    </>
  );
}

function MatchGame() {
  const { award } = useProgress();
  const items = useMemo(() => shuffle(MATCH), []);
  const [ans, setAns] = useState<Record<string, string>>({});
  const choose = (decl: string, spec: string) => {
    const next = { ...ans, [decl]: spec };
    setAns(next);
    if (items.every((it) => next[it.decl] === it.answer)) award('spec-match', 15, 'Matched every specifier');
  };
  return (
    <div className="sort-game">
      {items.map((it) => {
        const a = ans[it.decl];
        const state = a ? (a === it.answer ? 'right' : 'wrong') : '';
        return (
          <div key={`${it.decl}-${a ?? ''}`} className={`sort-item ${state} ${state === 'wrong' ? 'anim-shake' : state === 'right' ? 'anim-pop' : ''}`}>
            <code style={{ background: 'transparent', border: 0, fontSize: 'var(--text-sm)' }}>{it.decl}</code>
            <div className="seg" role="radiogroup" aria-label={`Specifier for ${it.decl}`}>
              {['%d', '%f', '%c', '%s'].map((s) => (
                <button key={s} role="radio" aria-checked={a === s} className={a === s ? 'on' : ''} onClick={() => choose(it.decl, s)}>
                  {s}
                </button>
              ))}
            </div>
            {state && (
              <div className="why row" style={{ gap: 8 }}>
                {state === 'right' ? <CheckCircle2 style={{ width: 18, color: 'var(--success-600)' }} /> : <XCircle style={{ width: 18, color: 'var(--error-600)' }} />}
                {state === 'right'
                  ? it.decl.startsWith('double')
                    ? 'Right. printf uses %f for double too.'
                    : 'Correct.'
                  : 'Look at the type at the start of the line, then pick the matching specifier.'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Mismatch() {
  const { award } = useProgress();
  const [name, setName] = useState('price');
  const [spec, setSpec] = useState('%d');
  const v = VALUES[name];
  const res = formatPrintf(`${spec}\n`, [v.v]);
  const ok = res.diagnostics.length === 0;
  return (
    <div className="stack-sm" style={{ gap: 14 }}>
      <div className="row">
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Variable</span>
          <div className="seg">
            {Object.keys(VALUES).map((k) => (
              <button key={k} className={name === k ? 'on' : ''} onClick={() => { setName(k); award('mismatch', 5, 'Tested a specifier'); }}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="stack-sm" style={{ gap: 6 }}>
          <span className="label">Specifier</span>
          <div className="seg">
            {['%d', '%f', '%c', '%s'].map((s) => (
              <button key={s} className={spec === s ? 'on' : ''} onClick={() => { setSpec(s); award('mismatch', 5, 'Tested a specifier'); }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <CodeBlock lang="c" lines={[v.decl, `printf("${spec}\\n", ${name});`]} errorLine={ok ? null : 1} />
      <Terminal
        lines={[
          { kind: 'cmd', text: 'gcc demo.c -o demo' },
          ...res.diagnostics.map((d) => ({ kind: d.kind === 'error' ? ('err' as const) : ('warn' as const), text: `demo.c:2:12: ${d.kind}: ${d.message}` })),
          { kind: 'cmd', text: './demo' },
          { kind: res.output.includes('(crash)') ? 'err' : 'out', text: res.output.includes('(crash)') ? 'Segmentation fault (core dumped)' : res.output },
        ]}
      />
      <div className={`callout anim-fade-up ${ok ? 'callout-tip' : 'callout-mistake'}`} style={{ fontSize: 'var(--text-sm)', alignItems: 'center' }} key={`${name}-${spec}`}>
        <Robot mood={ok ? 'happy' : 'sad'} size={44} />
        <div>
          <b>{ok ? 'Correct match' : 'Wrong specifier'}</b>
          {ok ? `${spec} is the right specifier for a ${v.v.type === 'string' ? 'string' : v.v.type}.` : res.diagnostics[0].help}
        </div>
      </div>
    </div>
  );
}
