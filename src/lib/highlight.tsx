import type { ReactNode } from 'react';

export type Lang = 'c' | 'python';

const PY_TOKEN =
  /("[^"]*"|'[^']*')|(#.*$)|\b(if|else|elif|for|in|while|import|from|def|return|and|or|not|True|False|None)\b|\b(print|sum|len|int|str|float|range|input|round|max|min)\b|\b(\d+(?:\.\d+)?)\b/g;

const C_TOKEN =
  /("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?)|(\/\/.*$|\/\*.*?\*\/)|(^\s*#\s*\w+)|(<\w+\.h>)|\b(int|float|double|char|long|short|unsigned|signed|void|return|if|else|for|while|do|switch|case|break|continue|default|const|sizeof|struct)\b|\b(printf|scanf|main|puts|getchar|putchar)\b|\b(\d+(?:\.\d+)?[fFlL]?)\b/g;

/** Inside a C string, colour format specifiers (%d) and escapes (\n). */
function cString(text: string, key: number): ReactNode {
  const parts: ReactNode[] = [];
  const re = /(%[-+ 0#]*\d*(?:\.\d+)?(?:hh|h|ll|l|L)?[diufFeEgGxXocsp%])|(\\.)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <span key={m.index} className={m[1] ? 'tok-fmt' : 'tok-esc'}>
        {m[0]}
      </span>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return (
    <span key={key} className="tok-s">
      {parts}
    </span>
  );
}

/** Tiny syntax highlighter: returns React nodes for one line of code. */
export function highlight(line: string, lang: Lang = 'c'): ReactNode[] {
  const re = lang === 'c' ? C_TOKEN : PY_TOKEN;
  const out: ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  while ((m = re.exec(line))) {
    if (m[0] === '') {
      re.lastIndex++;
      continue;
    }
    if (m.index > last) out.push(line.slice(last, m.index));
    const text = m[0];
    if (lang === 'c') {
      const [, str, comment, pre, header, kw, fn] = m;
      if (str) out.push(cString(str, m.index));
      else {
        const cls = comment ? 'tok-c' : pre || header ? 'tok-p' : kw ? 'tok-k' : fn ? 'tok-f' : 'tok-n';
        out.push(
          <span key={m.index} className={cls}>
            {text}
          </span>,
        );
      }
    } else {
      const [, str, comment, kw, fn] = m;
      const cls = str ? 'tok-s' : comment ? 'tok-c' : kw ? 'tok-k' : fn ? 'tok-f' : 'tok-n';
      out.push(
        <span key={m.index} className={cls}>
          {text}
        </span>,
      );
    }
    last = m.index + text.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out.length ? out : [' '];
}

/** Kept for the Python pages. */
export const highlightPython = (line: string) => highlight(line, 'python');
