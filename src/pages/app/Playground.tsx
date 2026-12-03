import { Card, PageHeader } from '@/components/ui/Card';
import { PythonEditor } from '@/components/ui/PythonEditor';
import { useProgress } from '@/lib/progress';

const STARTER = `# Python playground: try anything here.
name = "Aditi"
marks = [78, 85, 92]

average = sum(marks) / len(marks)
print("Hi", name)
print("Your average is", round(average, 1))

if average >= 75:
    print("Distinction")
else:
    print("Keep going")
`;

export function PlaygroundPage() {
  const { award } = useProgress();
  return (
    <>
      <PageHeader
        crumbs={['Tools', 'Playground', 'Python (bonus)']}
        title="Python playground (bonus)"
        description="Write and run real Python in your browser. If you get an error, it is explained in simple words below the output."
      />
      <Card title="main.py" subtitle="Python 3 · runs on your device">
        <PythonEditor initialCode={STARTER} minHeight={320} onSuccess={() => award('playground', 10, 'Ran your own code')} />
      </Card>
    </>
  );
}
