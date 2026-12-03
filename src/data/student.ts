// Sample data used by the prototype. Replace with API data later.

export const currentStudent = {
  name: 'Aditi Kumar',
  initials: 'AK',
  course: 'B.Tech CSE · Year 1',
  section: 'CSE-A',
};

export const curriculum = [
  { week: 1, title: 'Why code? The robot that makes chai', topics: 'Programs, instructions, order', status: 'done' },
  { week: 2, title: 'Logic puzzles and flowcharts', topics: 'Patterns, decisions, tracing', status: 'done' },
  { week: 3, title: 'The 4-step method on real problems', topics: 'Input, output, plan, edge cases', status: 'current' },
  { week: 4, title: 'If / else decisions', topics: 'Conditions, comparisons', status: 'locked' },
  { week: 5, title: 'Loops: counting and patterns', topics: 'for, while, range', status: 'locked' },
  { week: 6, title: 'Debugging week', topics: 'Reading errors, dry runs', status: 'locked' },
  { week: 7, title: 'Lists, max/min, searching', topics: 'Lists, len, indexing', status: 'locked' },
  { week: 8, title: 'Mini project and class contest', topics: 'Build and present', status: 'locked' },
] as const;

export const skills = [
  { name: 'Logical thinking', value: 72 },
  { name: 'Variables and input', value: 88 },
  { name: 'If / else', value: 80 },
  { name: 'Loops', value: 35 },
  { name: 'Debugging', value: 54 },
];

export const leaderboard = [
  { name: 'Karthik Raman', initials: 'KR', xp: 520, streak: 12, solved: 34 },
  { name: 'Meena Subramani', initials: 'MS', xp: 455, streak: 9, solved: 29 },
  { name: 'Aditi Kumar', initials: 'AK', xp: 340, streak: 6, solved: 22, me: true },
  { name: 'Farhan Ali', initials: 'FA', xp: 310, streak: 4, solved: 20 },
  { name: 'Divya Prakash', initials: 'DP', xp: 290, streak: 7, solved: 18 },
];

export const classStudents = [
  { name: 'Karthik Raman', initials: 'KR', streak: 12, accuracy: 91, topic: 'Lists', status: 'ok', note: 'On track' },
  { name: 'Aditi Kumar', initials: 'AK', streak: 6, accuracy: 78, topic: 'If / else', status: 'ok', note: 'On track' },
  { name: 'Rohit Mehta', initials: 'RM', streak: 0, accuracy: 41, topic: 'Loops', status: 'help', note: 'Stuck 4 days' },
  { name: 'Sana Fathima', initials: 'SF', streak: 2, accuracy: 52, topic: 'Loops', status: 'help', note: 'Uses many hints' },
  { name: 'Vikram Thakur', initials: 'VT', streak: 0, accuracy: 60, topic: 'Variables', status: 'idle', note: 'Inactive 9 days' },
  { name: 'Nisha George', initials: 'NG', streak: 5, accuracy: 83, topic: 'If / else', status: 'ok', note: 'On track' },
] as const;

export const stuckTopics = [
  { topic: 'Loops: nested patterns', pct: 61 },
  { topic: 'Edge cases (divide by zero)', pct: 48 },
  { topic: 'If / else with and / or', pct: 22 },
  { topic: 'Variables and input', pct: 9 },
];
