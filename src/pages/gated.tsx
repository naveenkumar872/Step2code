import { useParams } from 'react-router-dom';
import { Gate } from '@/components/paywall/Paywall';
import { debugNeed, lessonNeed, logicNeed, mockNeed, practiceNeed, workedNeed } from '@/lib/access';
import { LessonPage } from '@/pages/learn/LessonPage';
import { WorkedPage } from '@/pages/solve/Worked';
import { PracticePage } from '@/pages/solve/Practice';
import { LogicTrackPage } from '@/pages/app/LogicTrack';
import { DebugWorkedPage, ZooBugPage } from '@/pages/debug/DebugLearn';
import { MockPage } from '@/pages/debug/DebugInterview';
import { DEBUG_WORKED } from '@/data/debug/worked';
import { ZOO } from '@/data/debug/zoo';

/** Route wrappers: each page opens only when the student's plan includes it (or paid content is off). */

export function GatedLesson() {
  const { slug = '' } = useParams();
  return (
    <Gate need={lessonNeed(slug)} what="This lesson">
      <LessonPage />
    </Gate>
  );
}
export function GatedWorked() {
  const { slug = '' } = useParams();
  return (
    <Gate need={workedNeed(slug)} what="This worked example">
      <WorkedPage />
    </Gate>
  );
}
export function GatedPractice() {
  const { slug = '' } = useParams();
  return (
    <Gate need={practiceNeed(slug)} what="This practice problem">
      <PracticePage />
    </Gate>
  );
}
export function GatedLogicTrack() {
  const { track = '' } = useParams();
  return (
    <Gate need={logicNeed(track)} what="This Logic gym track">
      <LogicTrackPage />
    </Gate>
  );
}
export function GatedDebugWorked() {
  const { slug = '' } = useParams();
  return (
    <Gate need={debugNeed(DEBUG_WORKED.findIndex((w) => w.slug === slug))} what="This debugging example">
      <DebugWorkedPage />
    </Gate>
  );
}
export function GatedZooBug() {
  const { id = '' } = useParams();
  return (
    <Gate need={debugNeed(ZOO.findIndex((b) => b.id === id))} what="This Bug Zoo bug">
      <ZooBugPage />
    </Gate>
  );
}
export function GatedMock() {
  return (
    <Gate need={mockNeed} what="The mock test">
      <MockPage />
    </Gate>
  );
}
