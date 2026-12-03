import type { ReactNode } from 'react';
import { CheckCircle2, Lightbulb, XCircle } from 'lucide-react';

export type FeedbackKind = 'success' | 'error' | 'hint';

export interface FeedbackState {
  kind: FeedbackKind;
  message: ReactNode;
}

const ICONS = { success: CheckCircle2, error: XCircle, hint: Lightbulb };

export function Feedback({ kind, children }: { kind: FeedbackKind; children: ReactNode }) {
  const Icon = ICONS[kind];
  return (
    <div className={`feedback feedback-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <Icon aria-hidden />
      <div>{children}</div>
    </div>
  );
}

export function FeedbackSlot({ state }: { state: FeedbackState | null }) {
  if (!state) return null;
  return <Feedback kind={state.kind}>{state.message}</Feedback>;
}
