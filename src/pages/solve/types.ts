import type { Problem } from '@/data/problems';

export interface StepProps {
  problem: Problem;
  onPass: () => void;
}
