import { Callout, Quiz, Section, TryIt } from '@/components/learn/LessonKit';
import { TeaRobot } from '@/components/learn/TeaRobot';
import { CodeBlock } from '@/components/ui/CodeBlock';
import type { LessonContentProps } from '../LessonPage';

export function WhatIsProgram({ complete }: LessonContentProps) {
  return (
    <>
      <Section eyebrow="The idea" title="A program is a list of instructions">
        <p>
          A <strong>program</strong> is a set of instructions that tells a computer what to do, step by step. Every app you use, from WhatsApp to the college
          result portal, is a program someone wrote.
        </p>
        <Callout kind="analogy">
          Think of Google Maps directions: "Go straight 200 m, turn left, take the second exit." Each instruction is small and clear, and the order matters. A
          program works exactly like that, but for a computer.
        </Callout>
      </Section>

      <Section eyebrow="Key point" title="Computers are fast, but not smart">
        <p>
          A computer can do billions of steps every second, but it never guesses what you meant. It does <strong>exactly</strong> what you say, in{' '}
          <strong>exactly</strong> the order you say it. If a step is missing or in the wrong place, the result is wrong.
        </p>
        <TryIt title="Teach the robot to make chai" hint="Put the instructions in the right order, then run the robot.">
          <TeaRobot />
        </TryIt>
        <Callout kind="remember">Wrong order means wrong output, even if every single step is correct. Most beginner bugs are about order.</Callout>
      </Section>

      <Section eyebrow="Two words you will hear a lot" title="Algorithm and program">
        <p>
          An <strong>algorithm</strong> is the solution written as plain steps, in any language you like. A <strong>program</strong> is the same algorithm
          written in a programming language, such as C, so the computer can run it.
        </p>
        <div className="grid-2" style={{ gap: 16 }}>
          <div className="stack-sm">
            <span className="label">Algorithm (plain English)</span>
            <div className="seq">
              {['Read the first number', 'Read the second number', 'Add them', 'Show the sum'].map((s, i) => (
                <div className="seq-item" key={s}>
                  <span className="num">{i + 1}</span>
                  {s}
                </div>
              ))}
            </div>
          </div>
          <div className="stack-sm">
            <span className="label">Program (C)</span>
            <CodeBlock
              lang="c"
              lines={['int a, b, sum;', 'scanf("%d", &a);', 'scanf("%d", &b);', 'sum = a + b;', 'printf("%d", sum);']}
            />
          </div>
        </div>
        <p className="text-sm muted">You don't need to understand the C code yet. Notice that each English step became one line of code.</p>
        <Callout kind="tip">Always write the algorithm first. If you can't explain the steps in English, you won't be able to write them in C.</Callout>
      </Section>

      <Section eyebrow="Why this language" title="Why start with C?">
        <ul className="bullets">
          <li>
            <strong>It shows how the computer really works.</strong> You see memory, sizes of values and addresses, things other languages hide.
          </li>
          <li>
            <strong>It is everywhere.</strong> Operating systems like Windows and Linux, and the chips in washing machines and cars, use C.
          </li>
          <li>
            <strong>Other languages are built on it.</strong> C++, Java, Python and JavaScript all borrow C's ideas and syntax.
          </li>
          <li>
            <strong>It is in your syllabus.</strong> Most first-year engineering courses in India teach programming in C.
          </li>
        </ul>
      </Section>

      <Quiz
        onComplete={complete}
        questions={[
          {
            q: 'What is a program?',
            options: ['A set of instructions that tells a computer what to do', 'A computer part that stores files', 'Any app downloaded from the internet', 'A list of website links'],
            answer: 0,
            explain: 'A program is a set of step-by-step instructions for a computer.',
          },
          {
            q: 'The robot followed every step correctly, but in the wrong order. What happens?',
            options: ['The robot fixes the order itself', 'The result is wrong', 'The robot asks you what you meant', 'Nothing, order does not matter'],
            answer: 1,
            explain: 'Computers follow your order exactly. Correct steps in the wrong order still give a wrong result.',
          },
          {
            q: 'What is the difference between an algorithm and a program?',
            options: [
              'There is no difference',
              'An algorithm is the steps in plain language; a program is those steps in a programming language',
              'A program is always shorter than an algorithm',
              'An algorithm only works on computers',
            ],
            answer: 1,
            explain: 'The algorithm is the plan. The program is the plan written in a language like C.',
          },
        ]}
      />
    </>
  );
}
