import { Link } from 'react-router-dom';
import { CodeBlock } from '@/components/ui/CodeBlock';

export function NotFoundPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
      <div className="stack" style={{ maxWidth: 480, width: '100%' }}>
        <span className="overline">404</span>
        <h1 style={{ fontSize: 'var(--display-sm)' }}>This page does not exist</h1>
        <CodeBlock lines={['page = find(url)', '# NameError: page not found']} errorLine={1} />
        <div className="row">
          <Link to="/" className="btn btn-primary">
            Go to home page
          </Link>
          <Link to="/app" className="btn btn-secondary">
            Open dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
