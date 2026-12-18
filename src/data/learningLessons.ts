import type { LearningLesson } from '../types';

export const LEARNING_LESSONS: LearningLesson[] = [
  {
    id: 'python-basics',
    title: 'Python Basics',
    language: 'Python',
    category: 'Languages',
    level: 'Beginner',
    duration: '10 min',
    summary: 'Learn how Python stores values in variables, uses indentation, and prints output.',
    explanation:
      'Python is one of the easiest programming languages for beginners because it reads almost like plain English. Instead of curly braces {}, Python uses indentation (spaces at the start of a line) to group code blocks together.',
    exampleCode: `name = "Jordan"
age = 19
print("Hi, I am", name, "and I am", age, "years old.")`,
    expectedOutput: 'Hi, I am Jordan and I am 19 years old.',
    practiceQuestions: [
      {
        question: 'What symbol does Python use to assign a value to a variable?',
        hint: 'Look at line 1: name = "Jordan"',
        answer: 'The single equals sign (=) assigns a value on the right to the variable name on the left.',
      },
      {
        question: 'What function displays text on the screen in Python?',
        hint: 'Look at line 3.',
        answer: 'The print() function displays text or variable values on the screen.',
      },
    ],
    exercise: {
      prompt: 'Create two variables for your favorite food and a number, then print a sentence using both.',
      starterCode: `food = "Pizza"
slices = 3
print("I ate", slices, "slices of", food)`,
      language: 'Python',
    },
  },
  {
    id: 'java-basics',
    title: 'Java Basics',
    language: 'Java',
    category: 'Languages',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Understand Java classes, the main method, and strongly typed variables.',
    explanation:
      'Java is an object-oriented language where every program lives inside a class. Execution always starts inside the special main() method. Every statement ends with a semicolon (;), and you must declare the data type of each variable (like int or String).',
    exampleCode: `public class Main {
    public static void main(String[] args) {
        String course = "Java 101";
        int lessons = 5;
        System.out.println(course + " has " + lessons + " lessons.");
    }
}`,
    expectedOutput: 'Java 101 has 5 lessons.',
    practiceQuestions: [
      {
        question: 'Where does a Java program always start running?',
        hint: 'Look for the method with "main" in its name.',
        answer: 'Inside public static void main(String[] args).',
      },
      {
        question: 'What character must appear at the end of most Java statements?',
        hint: 'Check the end of lines 3, 4, and 5.',
        answer: 'A semicolon (;).',
      },
    ],
    exercise: {
      prompt: 'Change the course name and number of lessons, or add a second System.out.println statement.',
      starterCode: `public class Main {
    public static void main(String[] args) {
        String student = "Sam";
        System.out.println("Welcome, " + student);
    }
}`,
      language: 'Java',
    },
  },
  {
    id: 'c-programming',
    title: 'C Programming',
    language: 'C',
    category: 'Languages',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Explore headers, main(), printf(), and format specifiers in C.',
    explanation:
      'C is a fast, foundational language that teaches how computers manage memory. You include standard libraries at the top using #include <stdio.h> so you can use printf() to display output.',
    exampleCode: `#include <stdio.h>

int main() {
    int apples = 4;
    printf("You have %d apples.\\n", apples);
    return 0;
}`,
    expectedOutput: 'You have 4 apples.',
    practiceQuestions: [
      {
        question: 'What does %d mean inside printf()?',
        hint: 'apples is an integer (int).',
        answer: '%d is a format specifier that tells printf() to insert an integer value.',
      },
      {
        question: 'Why does main() end with return 0;?',
        hint: 'Think about how C tells the operating system the program succeeded.',
        answer: 'Returning 0 signals to the operating system that the program finished without errors.',
      },
    ],
    exercise: {
      prompt: 'Add a second integer variable for oranges and print the total number of fruits.',
      starterCode: `#include <stdio.h>

int main() {
    int apples = 4;
    int oranges = 6;
    printf("Total fruit: %d\\n", apples + oranges);
    return 0;
}`,
      language: 'C',
    },
  },
  {
    id: 'cpp-basics',
    title: 'C++ Basics',
    language: 'C++',
    category: 'Languages',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Learn iostream, cout, and basic C++ syntax.',
    explanation:
      'C++ builds on C and adds object-oriented features. Instead of printf(), C++ commonly uses std::cout with the << operator to send text and variables to the screen.',
    exampleCode: `#include <iostream>
using namespace std;

int main() {
    int score = 95;
    cout << "Your score is: " << score << endl;
    return 0;
}`,
    expectedOutput: 'Your score is: 95',
    practiceQuestions: [
      {
        question: 'Which header file is required to use cout in C++?',
        hint: 'Look at line 1.',
        answer: '<iostream> (Input/Output Stream).',
      },
    ],
    exercise: {
      prompt: 'Modify the C++ code to print your name and favorite number using cout.',
      starterCode: `#include <iostream>
using namespace std;

int main() {
    string name = "Taylor";
    cout << "Hello " << name << endl;
    return 0;
}`,
      language: 'C++',
    },
  },
  {
    id: 'html-basics',
    title: 'HTML',
    language: 'HTML',
    category: 'Web Development',
    level: 'Beginner',
    duration: '8 min',
    summary: 'Build the structure of a web page using HTML tags.',
    explanation:
      'HTML (HyperText Markup Language) defines the structure of every webpage. Elements are written with opening and closing tags like <h1>Heading</h1> and <p>Paragraph</p>.',
    exampleCode: `<!DOCTYPE html>
<html>
  <body>
    <h1>Hello World</h1>
    <p>This is my first webpage.</p>
  </body>
</html>`,
    expectedOutput: 'A webpage displaying a large "Hello World" heading and a paragraph below it.',
    practiceQuestions: [
      {
        question: 'Which tag creates the largest main heading?',
        hint: 'Headings go from h1 to h6.',
        answer: 'The <h1> tag creates the main top-level heading.',
      },
    ],
    exercise: {
      prompt: 'Add an unordered list (<ul> with <li> items) of three hobbies inside the <body>.',
      starterCode: `<body>
  <h1>My Hobbies</h1>
  <ul>
    <li>Coding</li>
    <li>Reading</li>
  </ul>
</body>`,
      language: 'HTML',
    },
  },
  {
    id: 'css-basics',
    title: 'CSS',
    language: 'CSS',
    category: 'Web Development',
    level: 'Beginner',
    duration: '10 min',
    summary: 'Style HTML elements with colors, spacing, and typography.',
    explanation:
      'CSS (Cascading Style Sheets) controls how HTML looks. You pick a selector (like h1 or .card) and write property-value pairs inside curly braces {} to change colors, fonts, margins, and layout.',
    exampleCode: `h1 {
  color: #3b82f6;
  font-size: 32px;
  text-align: center;
}`,
    expectedOutput: 'All <h1> headings appear centered in blue at 32 pixels.',
    practiceQuestions: [
      {
        question: 'In CSS, what part comes before the curly braces {}?',
        hint: 'In the example above, it is h1.',
        answer: 'The selector, which targets which HTML elements to style.',
      },
    ],
    exercise: {
      prompt: 'Write a CSS rule for a .card class with a dark background, white text, and 16px padding.',
      starterCode: `.card {
  background-color: #0f172a;
  color: #ffffff;
  padding: 16px;
  border-radius: 12px;
}`,
      language: 'CSS',
    },
  },
  {
    id: 'javascript-fundamentals',
    title: 'JavaScript',
    language: 'JavaScript',
    category: 'Web Development',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Make web pages interactive with variables, functions, and console.log.',
    explanation:
      'JavaScript is the programming language of the web browser. Use const for values that should not be reassigned, let for values that can change, and functions to group reusable steps.',
    exampleCode: `const greeting = "Welcome";
let visitors = 1;
visitors = visitors + 1;
console.log(greeting + "! Visitor #" + visitors);`,
    expectedOutput: 'Welcome! Visitor #2',
    practiceQuestions: [
      {
        question: 'When should you use let instead of const?',
        hint: 'Notice how visitors changes from 1 to 2.',
        answer: 'Use let when a variable value needs to be updated later; use const when it stays the same.',
      },
    ],
    exercise: {
      prompt: 'Write a JavaScript function called square(n) that returns n * n and logs square(5).',
      starterCode: `function square(n) {
  return n * n;
}

console.log(square(5));`,
      language: 'JavaScript',
    },
  },
  {
    id: 'core-variables-datatypes',
    title: 'Variables & Data Types',
    language: 'Python',
    category: 'Core Concepts',
    level: 'Beginner',
    duration: '8 min',
    summary: 'Understand strings, integers, floats, and booleans.',
    explanation:
      'A variable is like a labeled box that holds data in memory. Data types tell the computer what kind of value is inside: text (string), whole numbers (int), decimal numbers (float), or true/false (boolean).',
    exampleCode: `student_name = "Maya"   # String (text)
credits = 12            # Integer (whole number)
gpa = 3.85              # Float (decimal)
is_enrolled = True      # Boolean (True or False)

print(student_name, gpa, is_enrolled)`,
    expectedOutput: 'Maya 3.85 True',
    practiceQuestions: [
      {
        question: 'What data type is 3.85?',
        hint: 'It has a decimal point.',
        answer: 'A float (floating-point number).',
      },
    ],
    exercise: {
      prompt: 'Create a boolean variable named is_beginner and print it.',
      starterCode: `is_beginner = True
print("Beginner mode:", is_beginner)`,
      language: 'Python',
    },
  },
  {
    id: 'core-loops-functions',
    title: 'Loops & Functions',
    language: 'Python',
    category: 'Core Concepts',
    level: 'Beginner',
    duration: '12 min',
    summary: 'Repeat actions with loops and organize reusable code into functions.',
    explanation:
      'A loop repeats a block of code automatically so you do not have to copy-paste it. A function is a named block of code that you can call whenever you need it, optionally passing inputs (parameters) and getting a result back with return.',
    exampleCode: `def double(num):
    return num * 2

for i in range(1, 4):
    print(i, "doubled is", double(i))`,
    expectedOutput: `1 doubled is 2
2 doubled is 4
3 doubled is 6`,
    practiceQuestions: [
      {
        question: 'What numbers does range(1, 4) produce in Python?',
        hint: 'range(start, stop) stops before the second number.',
        answer: '1, 2, and 3 (it stops before 4).',
      },
    ],
    exercise: {
      prompt: 'Write a loop that prints numbers 1 to 5 multiplied by 10.',
      starterCode: `for n in range(1, 6):
    print(n * 10)`,
      language: 'Python',
    },
  },
  {
    id: 'core-arrays-oop',
    title: 'Arrays & Object-Oriented Programming',
    language: 'JavaScript',
    category: 'Core Concepts',
    level: 'Intermediate',
    duration: '15 min',
    summary: 'Group multiple values in arrays and model real-world objects with classes.',
    explanation:
      'An array stores an ordered list of values in a single variable (indexed starting at 0). Object-Oriented Programming (OOP) lets you create blueprints called classes that bundle data (properties) and actions (methods) together.',
    exampleCode: `class Student {
  constructor(name, scores) {
    this.name = name;
    this.scores = scores;
  }

  getFirstScore() {
    return this.scores[0];
  }
}

const s1 = new Student("Liam", [92, 88, 95]);
console.log(s1.name, "first score:", s1.getFirstScore());`,
    expectedOutput: 'Liam first score: 92',
    practiceQuestions: [
      {
        question: 'What index is the first item of an array in JavaScript?',
        hint: 'Look at this.scores[0].',
        answer: 'Index 0 (arrays are zero-indexed).',
      },
    ],
    exercise: {
      prompt: 'Add a method getTotalScoresCount() that returns this.scores.length.',
      starterCode: `class Student {
  constructor(name, scores) {
    this.name = name;
    this.scores = scores;
  }
  getCount() {
    return this.scores.length;
  }
}
const s = new Student("Ava", [90, 95]);
console.log(s.getCount());`,
      language: 'JavaScript',
    },
  },
];
