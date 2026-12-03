import { Component, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';
import { Paywall } from './Paywall';
import type { Need } from '@/lib/access';

/** Shown while a piece of content is being downloaded. */
export function ContentLoading({ what = 'content' }: { what?: string }) {
  return (
    <div className="content-loading" role="status">
      <span className="gate-spinner" />
      Loading the {what}…
    </div>
  );
}

/**
 * Wraps content that is downloaded on demand. On the live site the server refuses to send paid
 * content to a student whose plan does not include it: then the paywall is shown instead.
 */
export class ContentBoundary extends Component<{ need: Need; what: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.need !== 'free') return <Paywall need={this.props.need} what={this.props.what} />;
    return (
      <div className="content-failed">
        <b>Could not load this part.</b>
        <span className="muted">Check your internet connection and try again.</span>
        <button className="btn btn-secondary btn-sm" onClick={() => window.location.reload()}>
          <RotateCcw /> Try again
        </button>
      </div>
    );
  }
}
