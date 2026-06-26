"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { 
  BookOpen, 
  Terminal, 
  Check, 
  Copy, 
  Sparkles, 
  Bot, 
  Play, 
  ArrowRight, 
  HelpCircle, 
  CheckCircle2, 
  Code2
} from "lucide-react";
import confetti from "canvas-confetti";

interface LessonTopic {
  id: string;
  title: string;
  shortDesc: string;
  icon: string;
  difficulty: "Beginner" | "Intermediate";
  duration: string;
  explanation: string;
  pythonCode: string;
  jsCode: string;
  pitfalls: string;
  quiz: {
    question: string;
    options: string[];
    correct: number;
    explanation: string;
  };
  simulatorInit: Record<string, string | number>;
  simulatorRun: (inputs: Record<string, any>, lang: "python" | "js") => string;
}

export const LearningView: React.FC = () => {
  const { user, completeLesson, addNotification } = useApp();
  const [selectedTopicId, setSelectedTopicId] = useState("variables");
  const [codeLang, setCodeLang] = useState<"python" | "js">("python");
  const [copied, setCopied] = useState(false);

  // Simulator Inputs state
  const [simInputs, setSimInputs] = useState<Record<string, any>>({});

  // Quiz States
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizIsCorrect, setQuizIsCorrect] = useState(false);

  const topics: LessonTopic[] = [
    {
      id: "variables",
      title: "Переменные & Типы данных",
      shortDesc: "Хранение и использование информации в программе.",
      icon: "📦",
      difficulty: "Beginner",
      duration: "5 минут",
      explanation: `Переменные — это коробки, в которых программа хранит различные данные. Каждой коробке мы даем свое название.

В Python переменные создаются сразу, когда вы присваиваете им значение. В JavaScript для этого пишут let или const перед именем.

В программировании есть простые типы данных. Целые числа (тип int) представляют собой обычные числа без точки, такие как 5, -10 или 1000. Дробные числа (тип float) — это числа с разделительной точкой, например 3.14 или -0.5. Строки (тип str) хранят любой текст внутри кавычек, к примеру "Привет, CodeArena!". Логический тип (тип bool) может принимать только два значения: Истина (True) или Ложь (False).`,
      pythonCode: `# Создание переменных в Python
name = "Алексей"
age = 22
gpa = 4.8
is_active = True

# Вывод типов
print(type(name))  # <class 'str'>
print(type(age))   # <class 'int'>
`,
      jsCode: `// Создание переменных в JavaScript
const name = "Алексей"; // const - для неизменяемых
let age = 22;           // let - для изменяемых значений
let gpa = 4.8;
let isActive = true;

// Вывод в консоль
console.log(typeof name);  // "string"
console.log(typeof age);   // "number"
`,
      pitfalls: "В Python типы данных определяются динамически. В JavaScript используйте `const` по умолчанию для предотвращения случайного изменения переменных, и `let` только если значение планируется перезаписывать.",
      quiz: {
        question: "Какое ключевое слово в JavaScript используется для объявления переменной, значение которой можно перезаписывать?",
        options: ["const", "let", "define", "variable"],
        correct: 1,
        explanation: "Ключевое слово `let` объявляет переменную с блочной областью видимости, значение которой можно изменить позже. `const` защищает переменную от повторного присваивания."
      },
      simulatorInit: {
        varName: "score",
        varValue: 150
      },
      simulatorRun: (inputs, lang) => {
        const name = inputs.varName || "score";
        const val = inputs.varValue !== undefined ? inputs.varValue : 100;
        if (lang === "python") {
          return `# Код на Python\n${name} = ${val}\nprint(f"Значение переменной {name} равно: {${name}}")\nprint(type(${name}))\n\n>>> ВЫВОД:\nЗначение переменной ${name} равно: ${val}\n<class '${isNaN(Number(val)) ? "str" : "int"}'>`;
        } else {
          return `// Код на JavaScript\nlet ${name} = ${val};\nconsole.log(\`Значение переменной \${${name}} равно: \`, ${name});\nconsole.log(typeof ${name});\n\n>>> ВЫВОД:\nЗначение переменной ${name} равно: ${val}\n${isNaN(Number(val)) ? "string" : "number"}`;
        }
      }
    },
    {
      id: "print",
      title: "Вывод данных: print & console.log",
      shortDesc: "Как выводить информацию на экран или в консоль.",
      icon: "🖥️",
      difficulty: "Beginner",
      duration: "4 минуты",
      explanation: `Чтобы программа могла общаться с пользователем, она должна уметь выводить результаты на экран.

В Python для этого используется простая команда print(). Она выводит текст и автоматически переходит на новую строчку.
В JavaScript используется команда console.log().

Вы можете выводить как обычный текст, так и объединять слова с расчетами и переменными.`,
      pythonCode: `# Простой вывод текста
print("Привет, разработчик!")

# Вывод нескольких значений
x = 10
y = 20
print("Сумма x и y =", x + y)

# Форматированная F-строка (очень удобно!)
print(f"Координаты: {x}, {y}")
`,
      jsCode: `// Простой вывод текста
console.log("Привет, разработчик!");

// Вывод нескольких значений
let x = 10;
let y = 20;
console.log("Сумма x и y =", x + y);

// Шаблонные строки с обратными кавычками \` \`
console.log(\`Координаты: \${x}, \${y}\`);
`,
      pitfalls: "В Python функция `print()` автоматически вставляет пробел между аргументами, переданными через запятую. В JavaScript `console.log()` делает аналогично, но в шаблонных строках `f\"...\"` / `` `...` `` вы контролируете каждый символ самостоятельно.",
      quiz: {
        question: "Как правильно оформить современную форматированную строку (f-string) в Python для вывода переменной `n`?",
        options: ['print("Число: {n}")', 'print(f"Число: {n}")', 'print("Число: " + f(n))', 'print(f"Число: n")'],
        correct: 1,
        explanation: "F-строка в Python предваряется символом 'f' перед кавычками, а переменные вставляются внутрь фигурных скобок `{}`."
      },
      simulatorInit: {
        message: "Добро пожаловать в CodeArena",
        count: 7
      },
      simulatorRun: (inputs, lang) => {
        const msg = inputs.message || "Hello";
        const num = inputs.count || 3;
        if (lang === "python") {
          return `# Код на Python\nprint("${msg} " * ${num})\n\n>>> ВЫВОД:\n${(msg + " ").repeat(Number(num)).trim()}`;
        } else {
          return `// Код на JavaScript\nconsole.log("${msg} ".repeat(${num}));\n\n>>> ВЫВОД:\n${(msg + " ").repeat(Number(num)).trim()}`;
        }
      }
    },
    {
      id: "input",
      title: "Ввод данных: input & prompt",
      shortDesc: "Считывание информации от пользователя.",
      icon: "⌨️",
      difficulty: "Beginner",
      duration: "5 минут",
      explanation: `Программы становятся интересными, когда они умеют считывать ответы пользователя.

В Python для этого есть команда input(). Она останавливает программу и ждет, пока вы введете текст и нажмете Enter.
В JavaScript в браузере для этого используется команда prompt().

Важное правило: компьютер считывает все данные из ввода как обычный текст. Если вы хотите проводить математические расчеты с числом, нужно превратить текст в число с помощью команд int() или float().`,
      pythonCode: `# Чтение текстовой строки
username = input("Как тебя зовут? ")
print(f"Привет, {username}!")

# Чтение числовых данных с преобразованием
age_str = input("Сколько тебе лет? ")
age = int(age_str) # Конвертируем в целое число
print(f"Через 5 лет тебе будет {age + 5}!")
`,
      jsCode: `// Чтение строки в браузере
const username = prompt("Как тебя зовут?");
console.log(\`Привет, \${username}!\`);

// Чтение и явное преобразование строки в число
const ageStr = prompt("Сколько тебе лет?");
const age = parseInt(ageStr, 10); // Конвертация в число
console.log(\`Через 5 лет тебе будет \${age + 5}!\`);
`,
      pitfalls: "Если забыть преобразовать ввод `input()` в число и выполнить `input() + 10`, Python выдаст ошибку `TypeError`, а JavaScript склеит их в строку (например `\"20\" + 10 = \"2010\"`). Всегда используйте явную конвертацию типов для вычислений!",
      quiz: {
        question: "Что вернет код `input()` в Python, если пользователь введет цифру `45`?",
        options: ["Число 45 (тип int)", "Строку '45' (тип str)", "Дробное 45.0 (тип float)", "Ничего, возникнет синтаксическая ошибка"],
        correct: 1,
        explanation: "Функция `input()` возвращает строковое значение (тип str). Для математических вычислений результат нужно обернуть в `int()`."
      },
      simulatorInit: {
        userText: "42",
        bonus: 10
      },
      simulatorRun: (inputs, lang) => {
        const txt = inputs.userText || "10";
        const val = Number(inputs.bonus) || 5;
        const sum = Number(txt) + val;
        const concat = txt + val;
        if (lang === "python") {
          return `# Эмуляция ввода в Python\ntext = "${txt}"\n\n# Без конвертации:\nprint(text + str(${val})) # Выведет: ${concat}\n\n# С конвертацией в число:\nnumber = int(text)\nprint(number + ${val}) # Выведет: ${isNaN(sum) ? "Ошибка конвертации" : sum}`;
        } else {
          return `// Эмуляция ввода в JS\nlet text = "${txt}";\n\n// Без конвертации (конкатенация):\nconsole.log(text + ${val}); // Выведет: ${concat}\n\n// С конвертацией:\nlet number = Number(text);\nconsole.log(number + ${val}); // Выведет: ${isNaN(sum) ? "NaN" : sum}`;
        }
      }
    },
    {
      id: "math",
      title: "Математика & Вычисления",
      shortDesc: "Сложение, вычитание, остатки и деление.",
      icon: "🧮",
      difficulty: "Beginner",
      duration: "6 минут",
      explanation: `Вы можете проводить любые математические расчеты на компьютере с помощью стандартных знаков. Плюс (+) отвечает за сложение, минус (-) за вычитание, а звездочка (*) за умножение. Обычное деление выполняется косой чертой (/) и всегда возвращает дробное число. Оператор процента (%) позволяет найти остаток от деления. Две звездочки (**) возводят число в степень, а две косые черты (//) делят числа нацело с округлением вниз (доступно в Python).`,
      pythonCode: `# Примеры вычислений в Python
a = 15
b = 4

print(a + b)   # 19
print(a / b)   # 3.75
print(a // b)  # 3 (целочисленное деление)
print(a % b)   # 3 (остаток от деления)
print(b ** 3)  # 64 (возведение в степень 4^3)
`,
      jsCode: `// Примеры вычислений в JavaScript
let a = 15;
let b = 4;

console.log(a + b);   // 19
console.log(a / b);   // 3.75
console.log(Math.floor(a / b)); // 3 (аналог целочисленного деления)
console.log(a % b);   // 3 (остаток от деления)
console.log(b ** 3);  // 64 (возведение в степень 4^3)
`,
      pitfalls: "Оператор `%` (остаток от деления) возвращает то, что осталось после полного деления нацело. Например, `5 % 2 = 1`, потому что в 5 двойка укладывается ровно два раза (это 4), и остается 1. Число `n` является четным, если `n % 2 == 0`.",
      quiz: {
        question: "Чему будет равен результат выражения `17 % 5` в коде?",
        options: ["3", "2", "1", "0"],
        correct: 1,
        explanation: "17 делится на 5 с остатком. Ближайшее число к 17, делящееся на 5 нацело — это 15. Разница 17 - 15 равна 2. Это и есть остаток."
      },
      simulatorInit: {
        numA: 17,
        numB: 5
      },
      simulatorRun: (inputs, lang) => {
        const a = Number(inputs.numA) || 0;
        const b = Number(inputs.numB) || 1;
        
        const sum = a + b;
        const diff = a - b;
        const prod = a * b;
        const div = (a / b).toFixed(2);
        const rem = a % b;
        const pow = a ** b;

        if (lang === "python") {
          return `# Результаты вычислений в Python\na = ${a}\nb = ${b}\n\nprint(a + b)  # ${sum}\nprint(a - b)  # ${diff}\nprint(a * b)  # ${prod}\nprint(a / b)  # ${div}\nprint(a // b) # ${Math.floor(a/b)}\nprint(a % b)  # ${rem}`;
        } else {
          return `// Результаты вычислений в JS\nlet a = ${a};\nlet b = ${b};\n\nconsole.log(a + b);  // ${sum}\nconsole.log(a - b);  // ${diff}\nconsole.log(a * b);  // ${prod}\nconsole.log(a / b);  // ${div}\nconsole.log(Math.floor(a / b)); // ${Math.floor(a/b)}\nconsole.log(a % b);  // ${rem}`;
        }
      }
    },
    {
      id: "ifelse",
      title: "Условный оператор: if / else",
      shortDesc: "Принятие решений и ветвление логики.",
      icon: "🌿",
      difficulty: "Beginner",
      duration: "5 минут",
      explanation: `Условия помогают программе делать выбор в зависимости от ситуации.

Если условие выполняется, сработает один блок кода, если нет — сработает другой.

Для этого используются ключевые слова if (если), elif (если иначе) и else (иначе). В Python блоки кода отделяются отступами (4 пробела). В JavaScript код записывается внутри фигурных скобок.`,
      pythonCode: `# Условия в Python
score = 85

if score >= 90:
    print("Отлично! Оценка A")
elif score >= 70:
    print("Хорошо! Оценка B")
else:
    print("Нужно еще потренироваться")
`,
      jsCode: `// Условия в JavaScript
const score = 85;

if (score >= 90) {
    console.log("Отлично! Оценка A");
} else if (score >= 70) {
    console.log("Хорошо! Оценка B");
} else {
    console.log("Нужно еще потренироваться");
}
`,
      pitfalls: "В Python пропущенный двоеточие `:` после `if`, `elif` или `else` вызовет ошибку синтаксиса. В JavaScript не забывайте писать условия в скобках: `if (x > 5)`.",
      quiz: {
        question: "Какое ключевое слово используется в Python для проверки промежуточного условия (аналог 'else if' в JS)?",
        options: ["elseif", "elif", "else_if", "or if"],
        correct: 1,
        explanation: "В Python конструкция условного ветвления использует сокращение `elif` для проверки дополнительных условий."
      },
      simulatorInit: {
        userScore: 75
      },
      simulatorRun: (inputs, lang) => {
        const sc = Number(inputs.userScore) || 0;
        let result = "";
        if (sc >= 90) result = "Отлично! Оценка A";
        else if (sc >= 70) result = "Хорошо! Оценка B";
        else if (sc >= 50) result = "Удовлетворительно! Оценка C";
        else result = "Не сдано, попробуйте еще раз!";

        if (lang === "python") {
          return `# Python conditional flow\nscore = ${sc}\n\nif score >= 90:\n    res = "A"\nelif score >= 70:\n    res = "B"\nelse:\n    res = "F"\n\n>>> ВЫВОД:\n${result}`;
        } else {
          return `// JS conditional flow\nconst score = ${sc};\n\nif (score >= 90) {\n    res = "A";\n} else if (score >= 70) {\n    res = "B";\n} else {\n    res = "F";\n}\n\n>>> ВЫВОД:\n${result}`;
        }
      }
    },
    {
      id: "loops",
      title: "Циклы: for и while",
      shortDesc: "Повторение кода заданное число раз.",
      icon: "🔄",
      difficulty: "Intermediate",
      duration: "7 минут",
      explanation: `Циклы нужны для того, чтобы повторять определенные команды много раз без переписывания кода вручную.

Цикл for используется, когда мы точно знаем, сколько раз нужно повторить действие. Для этого в Python используется генератор range(число).
Цикл while повторяет команды до тех пор, пока условие остается верным. Не забывайте менять переменную условия внутри цикла, чтобы он не завис навсегда!`,
      pythonCode: `# Цикл for в Python
for i in range(3):
    print(f"Итерация: {i}")

# Цикл while в Python
count = 5
while count > 0:
    print(count)
    count -= 1
`,
      jsCode: `// Цикл for в JavaScript
for (let i = 0; i < 3; i++) {
    console.log(\`Итерация: \${i}\`);
}

// Цикл while в JavaScript
let count = 5;
while (count > 0) {
    console.log(count);
    count--;
}
`,
      pitfalls: "Будьте аккуратны с `while`! Если вы не изменяете переменную условия внутри тела цикла (например, забыли сделать `count -= 1`), цикл будет работать вечно, что приведет к зависанию браузера или процесса.",
      quiz: {
        question: "Какое выражение сгенерирует числа от 0 до 4 включительно в Python?",
        options: ["range(4)", "range(5)", "range(0, 4)", "list(0, 4)"],
        correct: 1,
        explanation: "`range(5)` генерирует последовательность от 0 до 4. Верхняя граница в функции `range` никогда не включается."
      },
      simulatorInit: {
        loopMax: 4
      },
      simulatorRun: (inputs, lang) => {
        const max = Math.min(Number(inputs.loopMax) || 3, 10); // cap to 10
        let output = "";
        for (let i = 0; i < max; i++) {
          output += `Итерация: ${i}\n`;
        }
        if (lang === "python") {
          return `# Цикл Python\nfor i in range(${max}):\n    print(f"Итерация: {i}")\n\n>>> ВЫВОД:\n${output.trim()}`;
        } else {
          return `// Цикл JS\nfor (let i = 0; i < ${max}; i++) {\n    console.log("Итерация: " + i);\n}\n\n>>> ВЫВОД:\n${output.trim()}`;
        }
      }
    },
    {
      id: "functions",
      title: "Функции и аргументы",
      shortDesc: "Повторно используемые блоки кода.",
      icon: "🧩",
      difficulty: "Intermediate",
      duration: "6 минут",
      explanation: `Функция — это готовый именованный блок кода, который можно вызывать из любого места программы. Функции помогают делать код аккуратным и не повторять одни и те же строки.

Функция может принимать входные параметры в скобках и отдавать готовый результат обратно с помощью команды return. Код после команды return внутри функции больше не выполняется.`,
      pythonCode: `# Объявление функции в Python
def greet_user(username):
    return f"Привет, {username}! Добро пожаловать."

# Вызов функции
message = greet_user("Александр")
print(message)
`,
      jsCode: `// Объявление функции в JavaScript
function greetUser(username) {
    return \`Привет, \${username}! Добро пожаловать.\`;
}

// Вызов функции
const message = greetUser("Александр");
console.log(message);
`,
      pitfalls: "Код, идущий после оператора `return` внутри функции, никогда не выполняется. `return` мгновенно прерывает работу функции и возвращает управление в вызывающую программу.",
      quiz: {
        question: "Какое ключевое слово используется для возврата значения из функции?",
        options: ["output", "send", "return", "give"],
        correct: 2,
        explanation: "Оператор `return` возвращает управление и вычисленное значение обратно в точку вызова функции."
      },
      simulatorInit: {
        funcArg: "Мир",
        multiplier: 2
      },
      simulatorRun: (inputs, lang) => {
        const arg = inputs.funcArg || "Привет";
        const mult = Math.min(Number(inputs.multiplier) || 1, 5);
        const res = (arg + "! ").repeat(mult).trim();
        if (lang === "python") {
          return `# Функция Python\ndef repeat_msg(text, count):\n    return (text + "! ") * count\n\nval = repeat_msg("${arg}", ${mult})\nprint(val)\n\n>>> ВЫВОД:\n${res}`;
        } else {
          return `// Функция JS\nfunction repeatMsg(text, count) {\n    return (text + "! ").repeat(count);\n}\n\nlet val = repeatMsg("${arg}", ${mult});\nconsole.log(val);\n\n>>> ВЫВОД:\n${res}`;
        }
      }
    },
    {
      id: "lists",
      title: "Списки и Массивы",
      shortDesc: "Упорядоченные коллекции элементов.",
      icon: "📚",
      difficulty: "Intermediate",
      duration: "7 минут",
      explanation: `Списки и массивы используются для хранения целой группы значений в одной переменной (например, список покупок, оценки или имена).

Элементы списка нумеруются с нуля: первый элемент имеет индекс 0, второй — 1 и так далее.
С помощью команды append в Python (или push в JS) можно добавлять новые элементы в конец списка, а команда len() показывает общее количество элементов в нем.`,
      pythonCode: `# Работа со списками в Python
fruits = ["яблоко", "банан"]

# Добавление элемента в конец
fruits.append("апельсин")

print(fruits[0])     # яблоко
print(len(fruits))   # 3 (длина списка)
`,
      jsCode: `// Работа с массивами в JavaScript
const fruits = ["яблоко", "банан"];

// Добавление элемента в конец
fruits.push("апельсин");

console.log(fruits[0]);     // яблоко
console.log(fruits.length); // 3 (длина массива)
`,
      pitfalls: "Попытка обратиться к несуществующему индексу (например, `fruits[99]`, когда в списке всего 3 элемента) приведет к ошибке `IndexError` в Python, а в JavaScript вернет значение `undefined` без падения скрипта.",
      quiz: {
        question: "С какого числа начинается индексация элементов в массивах и списках?",
        options: ["С 1", "С 0", "С любого числа", "С -1"],
        correct: 1,
        explanation: "Индексация элементов в подавляющем большинстве языков программирования, включая Python и JavaScript, начинается с 0."
      },
      simulatorInit: {
        newItem: "Апельсин",
        indexCheck: 2
      },
      simulatorRun: (inputs, lang) => {
        const item = inputs.newItem || "Лимон";
        const idx = Number(inputs.indexCheck) || 0;
        const list = ["Яблоко", "Банан", item];
        const val = list[idx] !== undefined ? list[idx] : "Индекс не найден!";
        if (lang === "python") {
          return `# Списки Python\nitems = ["Яблоко", "Банан"]\nitems.append("${item}")\n\nprint(items[${idx}])  # Выведет: ${val}\nprint(len(items))   # Выведет: ${list.length}`;
        } else {
          return `// Массивы JS\nlet items = ["Яблоко", "Банан"];\nitems.push("${item}");\n\nconsole.log(items[${idx}]); // Выведет: ${val}\nconsole.log(items.length);  // Выведет: ${list.length}`;
        }
      }
    }
  ];

  const currentTopic = topics.find(t => t.id === selectedTopicId) || topics[0];

  // Initialize simulator state when topic changes
  useEffect(() => {
    setSimInputs(currentTopic.simulatorInit);
    setSelectedOption(null);
    setQuizSubmitted(false);
    setQuizIsCorrect(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopicId]);

  const handleSimInputChange = (key: string, value: string | number) => {
    setSimInputs(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleCopyCode = () => {
    const code = codeLang === "python" ? currentTopic.pythonCode : currentTopic.jsCode;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleQuizSubmit = () => {
    if (selectedOption === null) return;
    
    const isCorrect = selectedOption === currentTopic.quiz.correct;
    setQuizIsCorrect(isCorrect);
    setQuizSubmitted(true);

    if (isCorrect) {
      // Complete lesson via app context to award +50 XP and save in SQLite DB
      completeLesson("learning-hub", currentTopic.id);
      triggerConfetti();
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.8 },
      colors: ["#ff7a00", "#ffae00", "#ff3b30", "#ffcc00"]
    });
  };

  const isCompleted = user.completedLessons.includes(`learning-hub_${currentTopic.id}`);

  return (
    <div className="flex flex-col gap-6 text-left pb-16">
      {/* Title */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Академия программирования</h3>
        <p className="text-gray-400 text-sm mt-1">
          Изучайте основы алгоритмов, пишите код с нуля, запускайте интерактивные симуляторы и получайте по +50 XP за каждый модуль.
        </p>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Topic Sidebar Selector */}
        <div className="lg:col-span-4 flex flex-col gap-2 rounded-2xl border border-border bg-[#101010] p-4">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider px-2 mb-2 block">Разделы обучения</span>
          <div className="flex flex-col gap-1.5 max-h-[500px] overflow-y-auto pr-1">
            {topics.map((t) => {
              const active = t.id === selectedTopicId;
              const completed = user.completedLessons.includes(`learning-hub_${t.id}`);
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedTopicId(t.id)}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-sm font-semibold transition-all text-left group ${
                    active 
                      ? "border-brand-orange/30 bg-brand-orange/5 text-brand-orange" 
                      : "border-transparent bg-zinc-950/40 hover:bg-zinc-900/60 text-gray-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0 select-none">{t.icon}</span>
                    <div className="truncate">
                      <p className="font-bold text-sm truncate">{t.title}</p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5 font-normal">{t.shortDesc}</p>
                    </div>
                  </div>
                  {completed ? (
                    <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 ml-2" />
                  ) : (
                    <ChevronRightIcon className="w-4 h-4 text-zinc-600 group-hover:text-gray-400 transition-colors shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column: Content Viewer */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Lesson card content */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 md:p-8 flex flex-col gap-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />

            {/* Header section info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/40 pb-5">
              <div>
                <span className="text-[10px] bg-brand-orange/5 border border-brand-orange/20 text-brand-orange font-bold font-mono px-2 py-0.5 rounded-lg select-none">
                  {currentTopic.difficulty} • {currentTopic.duration}
                </span>
                <h4 className="text-2xl font-black text-white mt-2 flex items-center gap-2">
                  {currentTopic.title}
                  {isCompleted && (
                    <span className="text-xs bg-green-950/60 border border-green-500/30 text-green-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3 stroke-[3]" /> Пройдено
                    </span>
                  )}
                </h4>
              </div>

              {/* Language toggle selector */}
              <div className="flex bg-[#050505] p-1.5 rounded-xl border border-border w-fit self-start sm:self-center">
                <button
                  onClick={() => setCodeLang("python")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    codeLang === "python" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
                  }`}
                >
                  🐍 Python
                </button>
                <button
                  onClick={() => setCodeLang("js")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    codeLang === "js" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
                  }`}
                >
                  ⚡ JavaScript
                </button>
              </div>
            </div>

            {/* Theory Explanation block */}
            <div className="prose prose-invert text-gray-300 text-sm leading-relaxed text-left flex flex-col gap-4">
              {currentTopic.explanation.split("\n\n").map((para, i) => {
                if (para.startsWith("###")) {
                  return <h5 key={i} className="text-base font-bold text-white mt-2">{para.replace("###", "").trim()}</h5>;
                }
                if (para.startsWith("1.") || para.startsWith("-")) {
                  return (
                    <ul key={i} className="list-disc pl-5 flex flex-col gap-1.5">
                      {para.split("\n").map((li, j) => (
                        <li key={j} dangerouslySetInnerHTML={{ __html: formatInlineCode(li.replace(/^(-\s*|\d+\.\s*)/, "")) }} />
                      ))}
                    </ul>
                  );
                }
                return <p key={i} dangerouslySetInnerHTML={{ __html: formatInlineCode(para) }} />;
              })}
            </div>

            {/* Code Block Container */}
            <div className="relative group/code rounded-xl border border-border/80 overflow-hidden bg-zinc-950 text-left">
              <div className="flex justify-between items-center px-4 py-2 border-b border-border/40 bg-[#050505]/60">
                <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                  <Code2 className="w-3.5 h-3.5 text-brand-orange" /> {codeLang === "python" ? "script.py" : "index.js"}
                </span>
                <button
                  onClick={handleCopyCode}
                  className="px-2 py-1.5 rounded bg-zinc-900 border border-border/50 text-[10px] font-bold text-gray-400 hover:text-white transition-all flex items-center gap-1"
                >
                  {copied ? (
                    <>
                      <Check className="w-3 h-3 text-green-400" /> Копия!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" /> Копировать
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 overflow-x-auto text-xs font-mono text-gray-300 leading-relaxed max-h-[300px]">
                <code>
                  {codeLang === "python" ? currentTopic.pythonCode : currentTopic.jsCode}
                </code>
              </pre>
            </div>

            {/* AI Mentor Pitfall highlight */}
            <div className="p-5 rounded-2xl border border-brand-orange/20 bg-brand-orange/5 text-left flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-black" />
              </div>
              <div>
                <strong className="text-brand-orange text-xs uppercase tracking-wider block font-black">Совет ИИ-Ментора</strong>
                <p className="text-gray-300 text-xs mt-1 leading-relaxed">{currentTopic.pitfalls}</p>
              </div>
            </div>

          </div>

          {/* Interactive Output Simulator Dashboard */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 text-left flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-border/40 pb-3">
              <Terminal className="w-5 h-5 text-brand-orange" />
              <h4 className="font-bold text-sm text-white uppercase tracking-wider">Интерактивный симулятор кода</h4>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              Изменяйте значения параметров ниже. Мы автоматически пересоберем и запустим симуляцию кода, отобразив вывод терминала.
            </p>

            {/* Inputs controls depending on simulation keys */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-2">
              {Object.keys(currentTopic.simulatorInit).map((key) => {
                const labelName = key === "varName" ? "Имя переменной" 
                                : key === "varValue" ? "Значение" 
                                : key === "message" ? "Выводимый текст"
                                : key === "count" ? "Количество повторений"
                                : key === "userText" ? "Ввод пользователя (число)"
                                : key === "bonus" ? "Добавить к числу"
                                : key === "numA" ? "Число A"
                                : key === "numB" ? "Число B"
                                : key === "userScore" ? "Баллы студента"
                                : key === "loopMax" ? "Лимит цикла (итераций)"
                                : key === "funcArg" ? "Слово-аргумент"
                                : key === "multiplier" ? "Повторить раз"
                                : key === "newItem" ? "Новый фрукт в список"
                                : key === "indexCheck" ? "Индекс для чтения"
                                : key;

                const value = simInputs[key] !== undefined ? simInputs[key] : "";
                const isNumber = typeof currentTopic.simulatorInit[key] === "number";

                return (
                  <div key={key} className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">{labelName}</label>
                    <input
                      type={isNumber ? "number" : "text"}
                      value={value}
                      onChange={(e) => handleSimInputChange(key, isNumber ? Number(e.target.value) : e.target.value)}
                      className="bg-[#050505] border border-border rounded-xl px-4 py-2 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold"
                    />
                  </div>
                );
              })}
            </div>

            {/* Output terminal container */}
            <div className="rounded-xl border border-border bg-[#050505] p-5 font-mono text-xs text-left relative overflow-hidden">
              <span className="absolute top-2 right-3 text-[9px] text-gray-700 select-none">TERMINAL SCREEN</span>
              <pre className="text-green-400 whitespace-pre-wrap leading-relaxed">
                {currentTopic.simulatorRun(simInputs, codeLang)}
              </pre>
            </div>
          </div>

          {/* Practice quiz test block */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 text-left flex flex-col gap-5">
            <div className="flex items-center gap-2 border-b border-border/40 pb-3">
              <HelpCircle className="w-5 h-5 text-brand-orange" />
              <h4 className="font-bold text-sm text-white uppercase tracking-wider">Проверка знаний</h4>
            </div>

            <p className="text-sm font-bold text-white leading-snug">
              {currentTopic.quiz.question}
            </p>

            {/* Options grid */}
            <div className="flex flex-col gap-2.5">
              {currentTopic.quiz.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const showCorrect = quizSubmitted && idx === currentTopic.quiz.correct;
                const showWrong = quizSubmitted && isSelected && !quizIsCorrect;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={quizSubmitted && isCompleted}
                    onClick={() => {
                      if (!quizSubmitted) setSelectedOption(idx);
                    }}
                    className={`w-full p-4 rounded-xl border text-sm font-semibold transition-all flex items-center gap-3 text-left ${
                      showCorrect 
                        ? "border-green-500/50 bg-green-950/20 text-green-400" 
                        : showWrong 
                        ? "border-brand-red/50 bg-brand-red/10 text-brand-red" 
                        : isSelected 
                        ? "border-brand-orange bg-brand-orange/5 text-brand-orange" 
                        : "border-border bg-zinc-950/40 hover:bg-zinc-900/40 text-gray-300 hover:text-white"
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-xs shrink-0 select-none">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {/* Submit button controls */}
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={handleQuizSubmit}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-98 transition-all disabled:opacity-40"
              >
                Проверить ответ <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex flex-col gap-3">
                <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                  quizIsCorrect ? "border-green-500/20 bg-green-950/10 text-gray-300" : "border-brand-red/20 bg-brand-red/5 text-gray-300"
                }`}>
                  <strong className={quizIsCorrect ? "text-green-400 block mb-1" : "text-brand-red block mb-1"}>
                    {quizIsCorrect ? "🎉 Верно! Вы получили +50 XP!" : "❌ Ошибка!"}
                  </strong>
                  {currentTopic.quiz.explanation}
                </div>
                
                {/* Reset button if got wrong answer */}
                {!quizIsCorrect && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOption(null);
                      setQuizSubmitted(false);
                    }}
                    className="py-2.5 rounded-xl text-xs font-bold text-gray-400 border border-border bg-[#050505] hover:bg-white/5 active:scale-95 transition-all text-center"
                  >
                    Попробовать снова
                  </button>
                )}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

// Quick helper to match simple `code` inline formatting
function formatInlineCode(text: string): string {
  return text.replace(/`([^`]+)`/g, '<code class="bg-zinc-950 border border-border/80 text-brand-orange text-xs font-semibold px-1.5 py-0.5 rounded font-mono">$1</code>');
}

// ChevronRight simple placeholder icon inside
const ChevronRightIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    stroke="currentColor"
    strokeWidth="2"
    fill="none"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="m9 18 6-6-6-6" />
  </svg>
);
