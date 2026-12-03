import { highlight, type Lang } from '@/lib/highlight';

interface CodeBlockProps {
  lines: string[];
  lang?: Lang;
  active?: number[];
  errorLine?: number | null;
  dimmed?: number[];
  skipped?: number[];
  onLineClick?: (index: number) => void;
  showNumbers?: boolean;
  title?: string;
}

export function CodeBlock({ lines, lang = 'python', active = [], errorLine = null, dimmed = [], skipped = [], onLineClick, showNumbers = true, title }: CodeBlockProps) {
  return (
    <div className="code-wrap">
      {title && (
        <div className="code-title">
          <span className="dots" aria-hidden>
            <i />
            <i />
            <i />
          </span>
          {title}
        </div>
      )}
      <div className={`code ${title ? 'has-title' : ''}`} role={onLineClick ? 'list' : undefined}>
        {lines.map((line, i) => {
          const cls = ['code-line'];
          if (active.includes(i)) cls.push('active');
          if (errorLine === i) cls.push('error');
          if (dimmed.includes(i)) cls.push('dim');
          if (skipped.includes(i)) cls.push('skipped');
          if (onLineClick) cls.push('clickable');
          return (
            <div
              key={i}
              className={cls.join(' ')}
              role={onLineClick ? 'listitem' : undefined}
              tabIndex={onLineClick ? 0 : undefined}
              onClick={onLineClick ? () => onLineClick(i) : undefined}
              onKeyDown={onLineClick ? (e) => (e.key === 'Enter' || e.key === ' ') && onLineClick(i) : undefined}
            >
              {showNumbers && <span className="ln">{i + 1}</span>}
              <span>{highlight(line, lang)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
