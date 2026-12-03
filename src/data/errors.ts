export interface CommonError {
  id: string;
  name: string;
  code: string[];
  badLine: number;
  traceback: string;
  plain: string;
  fix: string[];
}

export const commonErrors: CommonError[] = [
  {
    id: 'indent',
    name: 'IndentationError: expected an indented block',
    code: ['marks = 82', 'if marks >= 40:', 'print("Pass")'],
    badLine: 2,
    traceback: '  File "main.py", line 3\n    print("Pass")\n    ^\nIndentationError: expected an indented block after \'if\' statement on line 2',
    plain: 'Line 3 belongs inside the if, so it must start with 4 spaces. Python uses spaces to know which lines belong to the if.',
    fix: ['marks = 82', 'if marks >= 40:', '    print("Pass")'],
  },
  {
    id: 'name',
    name: "NameError: name 'totl' is not defined",
    code: ['total = 450', 'print(totl)'],
    badLine: 1,
    traceback: '  File "main.py", line 2, in <module>\n    print(totl)\nNameError: name \'totl\' is not defined. Did you mean: \'total\'?',
    plain: 'You used a variable called totl, but you never created one. It is a spelling mistake: you meant total.',
    fix: ['total = 450', 'print(total)'],
  },
  {
    id: 'zero',
    name: 'ZeroDivisionError: division by zero',
    code: ['total = 125', 'friends = 0', 'share = total / friends'],
    badLine: 2,
    traceback: '  File "main.py", line 3, in <module>\n    share = total / friends\nZeroDivisionError: division by zero',
    plain: "You divided by 0, which is not allowed. Check the value before dividing. This is the edge case from the canteen problem.",
    fix: ['total = 125', 'friends = 0', 'if friends == 0:', '    print("Need at least 1 person")', 'else:', '    share = total / friends'],
  },
  {
    id: 'type',
    name: 'TypeError: can only concatenate str (not "int") to str',
    code: ['age = 19', 'print("My age is " + age)'],
    badLine: 1,
    traceback: '  File "main.py", line 2, in <module>\n    print("My age is " + age)\nTypeError: can only concatenate str (not "int") to str',
    plain: "You tried to join text and a number with +. Python can't join different types. Turn the number into text with str().",
    fix: ['age = 19', 'print("My age is " + str(age))'],
  },
  {
    id: 'syntax',
    name: "SyntaxError: expected ':'",
    code: ['for i in range(5)', '    print(i)'],
    badLine: 0,
    traceback: '  File "main.py", line 1\n    for i in range(5)\n                     ^\nSyntaxError: expected \':\'',
    plain: 'Lines that start with for, if, else, elif or while must end with a colon (:).',
    fix: ['for i in range(5):', '    print(i)'],
  },
];
