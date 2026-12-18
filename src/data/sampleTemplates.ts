import type { CodeTemplate } from '../types';

export const SAMPLE_TEMPLATES: CodeTemplate[] = [
  {
    id: 'python-add-working',
    title: 'Python: Add Two Numbers (Working)',
    language: 'Python',
    badge: 'Working Example',
    description: 'A clean beginner function that adds two numbers and prints 30.',
    expectedOutput: '30',
    code: `def add(a, b):
    return a + b

x = 10
y = 20
result = add(x, y)
print(result)`,
  },
  {
    id: 'python-add-broken',
    title: 'Python: Missing Colon Error (Demo)',
    language: 'Python',
    badge: 'Has Error',
    description: 'Intentionally missing a colon after the function definition to test error detection.',
    code: `def add(a, b)
    return a + b

print(add(10, 20))`,
  },
  {
    id: 'javascript-loop',
    title: 'JavaScript: Sum an Array',
    language: 'JavaScript',
    badge: 'Starter',
    description: 'Loops through a list of test scores and calculates the total.',
    expectedOutput: 'Total score: 255',
    code: `const scores = [85, 90, 80];
let total = 0;

for (let i = 0; i < scores.length; i++) {
  total += scores[i];
}

console.log("Total score: " + total);`,
  },
  {
    id: 'java-hello',
    title: 'Java: Greeting & Age Check',
    language: 'Java',
    badge: 'Starter',
    description: 'A simple Java class with an if-else statement.',
    expectedOutput: 'Hello, Alex! You can learn Java.',
    code: `public class Main {
    public static void main(String[] args) {
        String name = "Alex";
        int age = 18;

        if (age >= 18) {
            System.out.println("Hello, " + name + "! You can learn Java.");
        } else {
            System.out.println("Keep learning, " + name + "!");
        }
    }
}`,
  },
  {
    id: 'c-average',
    title: 'C: Calculate Average',
    language: 'C',
    badge: 'Starter',
    description: 'Demonstrates integer and float arithmetic in C.',
    expectedOutput: 'Average: 15.00',
    code: `#include <stdio.h>

int main() {
    int a = 10, b = 20;
    float average = (a + b) / 2.0;
    printf("Average: %.2f\\n", average);
    return 0;
}`,
  },
  {
    id: 'cpp-vector',
    title: 'C++: Loop Through Numbers',
    language: 'C++',
    badge: 'Starter',
    description: 'Uses a for-loop to print squares of numbers 1 to 5.',
    code: `#include <iostream>
using namespace std;

int main() {
    for (int i = 1; i <= 5; i++) {
        cout << i << " squared is " << (i * i) << endl;
    }
    return 0;
}`,
  },
  {
    id: 'html-card',
    title: 'HTML: Profile Card',
    language: 'HTML',
    badge: 'Starter',
    description: 'Basic semantic HTML structure with heading, paragraph, and button.',
    code: `<!DOCTYPE html>
<html lang="en">
<head>
  <title>My First Page</title>
</head>
<body>
  <h1>Welcome, Student!</h1>
  <p>Learning HTML is the first step to building websites.</p>
  <button>Get Started</button>
</body>
</html>`,
  },
  {
    id: 'css-button',
    title: 'CSS: Styled Button',
    language: 'CSS',
    badge: 'Starter',
    description: 'Creates a modern rounded gradient button with hover effect.',
    code: `.primary-btn {
  background: linear-gradient(135deg, #3b82f6, #8b5cf6);
  color: white;
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
}

.primary-btn:hover {
  opacity: 0.9;
}`,
  },
  {
    id: 'php-greeting',
    title: 'PHP: Dynamic Greeting',
    language: 'PHP',
    badge: 'Starter',
    description: 'Defines a PHP function and prints a greeting.',
    code: `<?php
function greetStudent($name) {
    return "Welcome to PHP, " . $name . "!";
}

echo greetStudent("Maya");
?>`,
  },
  {
    id: 'sql-select',
    title: 'SQL: Query Top Students',
    language: 'SQL',
    badge: 'Starter',
    description: 'Selects students with grades above 85 sorted highest first.',
    code: `SELECT full_name, grade
FROM students
WHERE grade >= 85
ORDER BY grade DESC;`,
  },
];
