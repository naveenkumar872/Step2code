export interface Problem {
  slug: string;
  title: string;
  week: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  minutes: number;
  statement: string[];
  understand: {
    inputs: { label: string; correct: boolean; why?: string }[];
    outputs: { label: string; correct: boolean }[];
  };
  byHand: { answer: number; prefix: string; explain: string; traps: Record<string, string> };
  plan: { id: string; text: string }[];
  edgeCase: { question: string; options: { text: string; correct: boolean; why: string }[] };
  hints: [string, string, string][];
}

export const STEP_NAMES = ['Understand', 'Solve by hand', 'Plan the steps', 'Edge cases', 'Write the code'] as const;
export const STEP_DESCRIPTIONS = [
  'Find the inputs and output',
  'Work one example on paper',
  'Order the steps in English',
  'Ask what could break it',
  'Turn the plan into Python',
];

export const canteenBill: Problem = {
  slug: 'canteen-bill',
  title: 'Split the canteen bill',
  week: 3,
  difficulty: 'Easy',
  minutes: 10,
  statement: [
    'Ravi, Priya, Arjun, Sneha and Kiran had 5 cups of chai (₹10 each) and 5 samosas (₹15 each) at the college canteen.',
    'Write a program that tells how much each person should pay.',
  ],
  understand: {
    inputs: [
      { label: 'Price of each item', correct: true },
      { label: 'Number of friends', correct: true },
      { label: 'Name of the canteen', correct: false },
      { label: 'Time of the day', correct: false },
    ],
    outputs: [
      { label: 'Amount each person pays', correct: true },
      { label: 'Total number of items', correct: false },
      { label: 'Who ate the most', correct: false },
    ],
  },
  byHand: {
    answer: 25,
    prefix: '₹',
    explain: 'Chai 5 × ₹10 = ₹50, samosas 5 × ₹15 = ₹75. Total ₹125, and 125 ÷ 5 = ₹25. Remember these steps; they become your code.',
    traps: {
      '125': '₹125 is the total bill. Each person pays only their share of it.',
      '5': '5 is the number of friends. What do you do with the total and the 5 friends?',
      '50': '₹50 is only the chai. Did you add the samosas too?',
      '75': '₹75 is only the samosas. Did you add the chai too?',
    },
  },
  plan: [
    { id: 'prices', text: 'Get the list of item prices' },
    { id: 'total', text: 'Add them to get the total bill' },
    { id: 'friends', text: 'Get the number of friends' },
    { id: 'divide', text: 'Divide the total by the number of friends' },
    { id: 'show', text: "Show each person's share" },
  ],
  edgeCase: {
    question: 'What should the program do if the number of friends is 0?',
    options: [
      { text: "It's fine, just divide", correct: false, why: 'Dividing by 0 is not allowed. The program will crash with ZeroDivisionError.' },
      { text: 'Show ₹0 as the answer', correct: false, why: "That's misleading. The bill is ₹125, and someone still has to pay it." },
      { text: 'Show a message: "Need at least 1 person"', correct: true, why: '' },
      { text: 'Divide by 1 instead', correct: false, why: 'That quietly gives a wrong answer. It is better to tell the user what went wrong.' },
    ],
  },
  hints: [
    [
      'Inputs are the things your answer depends on. If they change, the answer changes.',
      'Would the bill change if the canteen had a different name? Then is that an input?',
      'There are 2 inputs: one about prices and one about people. The output is what the last line of the question asks for.',
    ],
    [
      'First find the total cost of all the chai, then the total cost of all the samosas.',
      'Chai: 5 × ₹10. Samosas: 5 × ₹15. Add them.',
      'The total is ₹125. Now share it equally between 5 people.',
    ],
    [
      'Think about what you did by hand in the previous step, in order.',
      'You can only divide after you know both the total and the number of people.',
      'Showing the answer is always the last step.',
    ],
    [
      'What happens in maths when you divide by zero?',
      'A program crashes if it divides by zero. What should it do instead?',
      'A good program checks for the problem and tells the user what went wrong.',
    ],
    [
      'Each English step on the left became one line of code on the right.',
      'Set friends to 0 and run again. Watch which lines run.',
      'Try the editor below: add a third item, like vada for ₹40.',
    ],
  ],
};

export const problems: Record<string, Problem> = { [canteenBill.slug]: canteenBill };
