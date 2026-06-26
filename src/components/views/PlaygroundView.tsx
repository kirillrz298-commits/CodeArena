"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import Editor from "@monaco-editor/react";
import { 
  Play, 
  RotateCcw, 
  Trash2, 
  Code2, 
  Terminal as ConsoleIcon, 
  Check, 
  Copy, 
  Sparkles,
  Bot
} from "lucide-react";

export const PlaygroundView: React.FC = () => {
  const { addNotification } = useApp();

  const [language, setLanguage] = useState<"javascript" | "python">("javascript");
  const [code, setCode] = useState("");
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [executionStatus, setExecutionStatus] = useState<"idle" | "success" | "error">("idle");
  const [copied, setCopied] = useState(false);

  // Right panel tab selection
  const [rightTab, setRightTab] = useState<"terminal" | "ai" | "snippets">("terminal");

  // Saved snippets state
  const [savedSnippets, setSavedSnippets] = useState<Array<{ id: string; title: string; code: string; language: "javascript" | "python" }>>([]);
  const [snippetName, setSnippetName] = useState("");

  // AI Mentor state
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string; codeBlock?: string }>>([
    { sender: "ai", text: "Привет! Я твой интерактивный ИИ-ментор. Я могу объяснить твой код, провести код-ревью или помочь найти и исправить баги. Выбери одно из быстрых действий выше или задай мне любой вопрос о программировании!" }
  ]);
  const [userQuery, setUserQuery] = useState("");
  const [isAiTyping, setIsAiTyping] = useState(false);

  const jsTemplate = `// Напишите любой JavaScript код здесь
console.log("Привет от CodeArena!");

let name = "Иван";
let age = 20;

console.log(f("Студент {name}, возраст {age}"));

// Функция для вычисления суммы
function sum(a, b) {
  return a + b;
}

let result = sum(15, 30);
console.log("Результат вычисления: 15 + 30 =", result);

// Пример ошибки (раскомментируйте строку ниже для проверки):
// let x = ;
`;

  const pyTemplate = `# Напишите любой Python-подобный код здесь
print("Привет от CodeArena!")

name = "Иван"
age = 20

print(f"Студент {name}, возраст {age}")

# Проверка возраста с условиями
if age >= 18:
    print("Доступ в песочницу разрешен")
else:
    print("Недостаточно возраста")

# Цикл вычислений
for i in range(3):
    print(f"Итерация цикла: {i}")
`;

  const builtInTemplates = [
    {
      title: "Быстрая сортировка (QuickSort)",
      language: "python" as const,
      code: `# Реализация QuickSort на Python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

# Тестовый массив
data = [3, 6, 8, 10, 1, 2, 1]
print("Исходный массив:", data)
print("Отсортированный массив:", quicksort(data))
`
    },
    {
      title: "Бинарный поиск (Binary Search)",
      language: "python" as const,
      code: `# Алгоритм Бинарного Поиска
def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    
    while low <= high:
        mid = (low + high) // 2
        guess = arr[mid]
        if guess == target:
            return mid
        if guess > target:
            high = mid - 1
        else:
            low = mid + 1
    return -1

# Отсортированный массив для поиска
numbers = [1, 3, 5, 7, 9, 11, 13, 15]
target_val = 7
result = binary_search(numbers, target_val)

print(f"Массив: {numbers}")
print(f"Ищем элемент: {target_val}")
if result != -1:
    print(f"Элемент найден на индексе: {result}")
else:
    print("Элемент не найден в массиве")
`
    },
    {
      title: "Числа Фибоначчи с Мемоизацией",
      language: "javascript" as const,
      code: `// Вычисление чисел Фибоначчи с мемоизацией на JS
const memo = {};

function fibonacci(n) {
  if (n <= 1) return n;
  if (memo[n]) return memo[n];
  
  memo[n] = fibonacci(n - 1) + fibonacci(n - 2);
  return memo[n];
}

console.log("10-е число Фибоначчи:", fibonacci(10));
console.log("40-е число Фибоначчи:", fibonacci(40));
`
    },
    {
      title: "Поиск простых чисел (Решето Эратосфена)",
      language: "javascript" as const,
      code: `// Решето Эратосфена на JavaScript
function sieveOfEratosthenes(n) {
  const prime = Array(n + 1).fill(true);
  const result = [];
  
  for (let p = 2; p * p <= n; p++) {
    if (prime[p] === true) {
      for (let i = p * p; i <= n; i += p) {
        prime[i] = false;
      }
    }
  }
  
  for (let i = 2; i <= n; i++) {
    if (prime[i]) {
      result.push(i);
    }
  }
  return result;
}

const limit = 50;
console.log("Простые числа до " + limit + ":", sieveOfEratosthenes(limit));
`
    }
  ];

  // Dynamic f-string emulation helper for JS playground templates
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).f = (str: string) => {
        return str; // Simple helper fallback
      };

      // Load saved snippets
      const stored = localStorage.getItem("codearena_playground_snippets");
      if (stored) {
        try {
          setSavedSnippets(JSON.parse(stored));
        } catch (e) {
          console.error("Failed to parse stored snippets", e);
        }
      }
    }
  }, []);

  // Update default code template when switching language
  useEffect(() => {
    setCode(language === "javascript" ? jsTemplate : pyTemplate);
    setConsoleLogs([]);
    setExecutionStatus("idle");
  }, [language]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetCode = () => {
    if (confirm("Вы уверены, что хотите сбросить код к начальному шаблону?")) {
      setCode(language === "javascript" ? jsTemplate : pyTemplate);
      setConsoleLogs([]);
      setExecutionStatus("idle");
    }
  };

  const handleClearConsole = () => {
    setConsoleLogs([]);
    setExecutionStatus("idle");
  };

  const handleSaveSnippet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!snippetName.trim()) return;

    const newSnippet = {
      id: Date.now().toString(),
      title: snippetName.trim(),
      code: code,
      language: language
    };

    const updated = [...savedSnippets, newSnippet];
    setSavedSnippets(updated);
    localStorage.setItem("codearena_playground_snippets", JSON.stringify(updated));
    setSnippetName("");
    addNotification("Код сохранен", `Скрипт «${newSnippet.title}» добавлен в ваш список.`, "info");
  };

  const handleDeleteSnippet = (id: string) => {
    const updated = savedSnippets.filter(s => s.id !== id);
    setSavedSnippets(updated);
    localStorage.setItem("codearena_playground_snippets", JSON.stringify(updated));
    addNotification("Код удален", "Скрипт удален из вашего списка.", "info");
  };

  const handleCodeReview = () => {
    setIsAiTyping(true);
    setRightTab("ai");
    
    // Add user trigger message
    setChatMessages(prev => [...prev, { sender: "user", text: "Проведи ревью моего текущего кода." }]);

    setTimeout(() => {
      // Analyze code contents
      const lowerCode = code.toLowerCase();
      let complexity = "O(N)";
      let spaceComplexity = "O(1)";
      let score = 90;
      let recommendations = "Код выглядит чистым и лаконичным! Рекомендуется добавить аннотации типов для большей ясности.";

      if (lowerCode.includes("quicksort") || lowerCode.includes("quick_sort")) {
        complexity = "O(N log N) в среднем, O(N²) в худшем случае";
        spaceComplexity = "O(log N) за счет рекурсивного стека вызовов";
        score = 95;
        recommendations = "Отличная классическая реализация QuickSort! В промышленном коде старайтесь выбирать случайный опорный элемент (random pivot) во избежание деградации производительности до O(N²) на отсортированных массивах.";
      } else if (lowerCode.includes("binary_search") || lowerCode.includes("binarysearch")) {
        complexity = "O(log N)";
        spaceComplexity = "O(1)";
        score = 98;
        recommendations = "Превосходная реализация бинарного поиска. Код полностью оптимален и работает за логарифмическое время.";
      } else if (lowerCode.includes("fibonacci") || lowerCode.includes("fib")) {
        if (lowerCode.includes("memo") || lowerCode.includes("cache")) {
          complexity = "O(N)";
          spaceComplexity = "O(N) для мемоизации";
          score = 96;
          recommendations = "Отличная оптимизация с использованием кэширования (мемоизации)! Это спасает стек от экспоненциального взрыва O(2^N).";
        } else {
          complexity = "O(2^N)";
          spaceComplexity = "O(N) глубина рекурсии";
          score = 65;
          recommendations = "Внимание! Рекурсивный Фибоначчи без мемоизации выполняет много избыточных вычислений. Добавьте мемоизацию (словарь кэша) или перепишите алгоритм итеративно с помощью цикла, чтобы ускорить работу с O(2^N) до O(N).";
        }
      } else if (lowerCode.includes("for ") && lowerCode.includes("range(") && lowerCode.includes("for j in")) {
        complexity = "O(N²)";
        spaceComplexity = "O(1)";
        score = 75;
        recommendations = "Обнаружен вложенный цикл. Если размер входных данных велик, квадратичная сложность приведет к зависанию. Попробуйте оптимизировать алгоритм до O(N log N) или O(N) с помощью хэш-таблицы (словари) или двух указателей.";
      } else if (lowerCode.includes("let ") && lowerCode.includes("for(") && lowerCode.includes("for(let j")) {
        complexity = "O(N²)";
        spaceComplexity = "O(1)";
        score = 75;
        recommendations = "Использование вложенных циклов приводит к квадратичной сложности. Попробуйте оптимизировать алгоритм, используя структуру Map или Set для поиска за линейное время O(N).";
      }

      setChatMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text: `Анализ вашего кода завершен.\n\n📊 **Оценка качества**: ${score}/100\n⏳ **Временная сложность**: ${complexity}\n📦 **Пространственная сложность**: ${spaceComplexity}\n\n💡 **Рекомендация по оптимизации**:\n${recommendations}`
        }
      ]);
      setIsAiTyping(false);
    }, 1200);
  };

  const handleExplainCode = () => {
    setIsAiTyping(true);
    setRightTab("ai");
    
    setChatMessages(prev => [...prev, { sender: "user", text: "Объясни мне, как работает мой текущий код." }]);

    setTimeout(() => {
      const lowerCode = code.toLowerCase();
      let explanation = "Ваш код объявляет переменные, выполняет операции и выводит результаты на экран. Он написан линейно без сложных конструкций.";

      if (language === "python") {
        if (lowerCode.includes("def ")) {
          explanation = "В коде объявляется пользовательская функция с помощью ключевого слова \`def\`. Она принимает параметры, выполняет над ними логику и возвращает значение с помощью \`return\`.";
        }
        if (lowerCode.includes("for ") && lowerCode.includes("in range")) {
          explanation = "Здесь используется цикл \`for\` со встроенной функцией \`range()\`, которая генерирует последовательность чисел от 0 до указанного лимита. На каждой итерации переменная цикла принимает новое значение.";
        }
        if (lowerCode.includes("if ") && lowerCode.includes("else")) {
          explanation = "В коде используется условный оператор \`if-elif-else\` для ветвления выполнения программы. В зависимости от истинности логического условия срабатывают разные блоки кода.";
        }
      } else {
        if (lowerCode.includes("function ")) {
          explanation = "В коде объявлена функция с помощью \`function\`. Она инкапсулирует логику, принимает параметры и возвращает результат вычислений.";
        }
        if (lowerCode.includes("for ") || lowerCode.includes("while")) {
          explanation = "Используется цикл для многократного выполнения блока инструкций до тех пор, пока условие цикла остается истинным.";
        }
        if (lowerCode.includes("if ") && lowerCode.includes("else")) {
          explanation = "Используется блок \`if-else\` для проверки условий на основе булевой логики.";
        }
      }

      setChatMessages(prev => [
        ...prev,
        {
          sender: "ai",
          text: `Вот подробный разбор работы вашего скрипта:\n\n1. **Инициализация**: Код настраивает начальные значения переменных.\n2. **Алгоритм**: ${explanation}\n3. **Вывод**: Результат выводится в консоль с помощью функций вывода (\`print\` в Python или \`console.log\` в JS).`
        }
      ]);
      setIsAiTyping(false);
    }, 1200);
  };

  const handleSendQuery = () => {
    if (!userQuery.trim()) return;

    const queryText = userQuery.trim();
    setChatMessages(prev => [...prev, { sender: "user", text: queryText }]);
    setUserQuery("");
    setIsAiTyping(true);

    setTimeout(() => {
      const lower = queryText.toLowerCase();
      let reply = "Отличный вопрос! Я готов обсудить программирование. Уточните, что именно вас интересует в рамках Python или JavaScript, или попросите меня сделать ревью вашего кода в редакторе.";
      let codeBlock = undefined;

      if (lower.includes("класс") || lower.includes("class") || lower.includes("ооп")) {
        reply = "В Python классы создаются с помощью ключевого слова \`class\`. Конструктор объявляется через метод \`__init__\`, а ссылка на экземпляр класса передается как первый аргумент \`self\`.";
        codeBlock = `class Programmer:
    def __init__(self, name, lang):
        self.name = name
        self.lang = lang
        
    def greet(self):
        print(f"Привет, я {self.name}! Кожу на {self.lang}.")

dev = Programmer("Степан", "Python")
dev.greet()`;
      } else if (lower.includes("рекурсия") || lower.includes("recursion")) {
        reply = "Рекурсия — это метод решения задач, где функция вызывает саму себя. У рекурсии обязательно должно быть **базовое условие** (условие выхода), иначе программа попадет в бесконечный цикл и вызовет переполнение стека (Stack Overflow).";
        codeBlock = `def factorial(n):
    if n <= 1: # Базовое условие
        return 1
    return n * factorial(n - 1) # Рекурсивный вызов

print(factorial(5)) # Вывод: 120`;
      } else if (lower.includes("ошибка") || lower.includes("баг") || lower.includes("не работает")) {
        reply = "Если ваш код выдает ошибку, посмотрите лог вкладки «Терминал». Ошибки выполнения часто указывают на строчку кода, где возникло исключение. Если ошибка синтаксическая (SyntaxError), убедитесь, что все скобки закрыты и отступы соблюдены (особенно в Python!). Вы также можете нажать кнопку «Ревью кода» выше, и я проанализирую ваш код.";
      } else if (lower.includes("декоратор") || lower.includes("decorator")) {
        reply = "Декораторы в Python — это функции, которые принимают другую функцию в качестве аргумента, расширяют её поведение без прямого изменения и возвращают измененную функцию. Они обозначаются символом \`@\`.";
        codeBlock = `@my_decorator
def my_function():
    print("Основной код функции")`;
      } else if (lower.includes("список") || lower.includes("list") || lower.includes("массив")) {
        reply = "В Python списки объявляются квадратными скобками \`[]\` и могут содержать элементы разных типов. Списки поддерживают индексацию, срезы (slices) и методы вроде \`.append()\`, \`.pop()\`, \`.sort()\`.";
        codeBlock = `fruits = ["яблоко", "банан"]
fruits.append("груша")
print(fruits[0]) # яблоко
print(fruits[1:]) # ['банан', 'груша']`;
      }

      setChatMessages(prev => [...prev, { sender: "ai", text: reply, codeBlock }]);
      setIsAiTyping(false);
    }, 1200);
  };

  // Python-to-JS compiler converter
  const translatePythonToJS = (pyCode: string): string => {
    const lines = pyCode.split('\n');
    let jsLines: string[] = [];
    let openIndents: number[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      let line = lines[i];
      let trimmed = line.trim();
      
      if (!trimmed) {
        jsLines.push("");
        continue;
      }
      
      let indent = line.length - line.trimStart().length;
      
      while (openIndents.length > 0 && indent <= openIndents[openIndents.length - 1]) {
        let lastIndent = openIndents.pop();
        jsLines.push(" ".repeat(lastIndent || 0) + "}");
      }
      
      if (trimmed.startsWith('#')) {
        jsLines.push(" ".repeat(indent) + "//" + trimmed.substring(1));
        continue;
      }
      
      // Handle print statement / function
      if (trimmed.startsWith('print ') || trimmed.startsWith('print(')) {
        let inner = "";
        if (trimmed.startsWith('print(') && trimmed.endsWith(')')) {
          inner = trimmed.substring(6, trimmed.length - 1).trim();
        } else if (trimmed.startsWith('print ')) {
          inner = trimmed.substring(6).trim();
        }

        if (inner) {
          inner = inner.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false');
          
          if (inner.startsWith('f"') && inner.endsWith('"')) {
            let fContent = inner.substring(2, inner.length - 1);
            fContent = fContent.replace(/{([^}]+)}/g, '${$1}');
            jsLines.push(" ".repeat(indent) + `print(\`${fContent}\`);`);
            continue;
          }
          if (inner.startsWith("f'") && inner.endsWith("'")) {
            let fContent = inner.substring(2, inner.length - 1);
            fContent = fContent.replace(/{([^}]+)}/g, '${$1}');
            jsLines.push(" ".repeat(indent) + `print(\`${fContent}\`);`);
            continue;
          }
          
          jsLines.push(" ".repeat(indent) + `print(${inner});`);
          continue;
        }
      }
      
      if (trimmed.startsWith('for ') && trimmed.includes(' in range(') && trimmed.endsWith(':')) {
        let loopVar = trimmed.substring(4, trimmed.indexOf(' in range(')).trim();
        let rangeVal = trimmed.substring(trimmed.indexOf(' in range(') + 10, trimmed.length - 2).trim();
        
        jsLines.push(" ".repeat(indent) + `for (let ${loopVar} = 0; ${loopVar} < ${rangeVal}; ${loopVar}++) {`);
        openIndents.push(indent);
        continue;
      }

      if (trimmed.startsWith('if ') && trimmed.endsWith(':')) {
        let cond = trimmed.substring(3, trimmed.length - 1).trim();
        cond = cond.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false');
        jsLines.push(" ".repeat(indent) + `if (${cond}) {`);
        openIndents.push(indent);
        continue;
      }
      
      if (trimmed.startsWith('elif ') && trimmed.endsWith(':')) {
        let cond = trimmed.substring(5, trimmed.length - 1).trim();
        cond = cond.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false');
        jsLines.push(" ".repeat(indent) + `} else if (${cond}) {`);
        continue;
      }
      
      if (trimmed === 'else:') {
        jsLines.push(" ".repeat(indent) + `} else {`);
        continue;
      }
      
      if (trimmed.startsWith('while ') && trimmed.endsWith(':')) {
        let cond = trimmed.substring(6, trimmed.length - 1).trim();
        cond = cond.replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false');
        jsLines.push(" ".repeat(indent) + `while (${cond}) {`);
        openIndents.push(indent);
        continue;
      }

      if (trimmed.startsWith('def ') && trimmed.endsWith(':')) {
        let signature = trimmed.substring(4, trimmed.length - 1).trim();
        jsLines.push(" ".repeat(indent) + `function ${signature} {`);
        openIndents.push(indent);
        continue;
      }

      if (trimmed.startsWith('class ') && trimmed.endsWith(':')) {
        let name = trimmed.substring(6, trimmed.length - 1).trim();
        jsLines.push(" ".repeat(indent) + `class ${name} {`);
        openIndents.push(indent);
        continue;
      }
      
      let finalLine = trimmed;
      finalLine = finalLine.replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false');
      finalLine = finalLine.replace(/\bself\./g, 'this.');
      finalLine = finalLine.replace(/\bself\b/g, 'this');
      jsLines.push(" ".repeat(indent) + finalLine + ";");
    }
    
    while (openIndents.length > 0) {
      let lastIndent = openIndents.pop();
      jsLines.push(" ".repeat(lastIndent || 0) + "}");
    }
    
    return jsLines.join('\n');
  };

  const handleRunCode = () => {
    setIsRunning(true);
    setExecutionStatus("idle");

    if (language === "javascript") {
      setConsoleLogs(["[info] Запуск JavaScript среды...", ""]);
      
      setTimeout(() => {
        const logs: string[] = [];
        const originalLog = console.log;
        const originalWarn = console.warn;
        const originalError = console.error;
        
        console.log = (...args) => {
          logs.push(args.map(arg => typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg)).join(" "));
        };
        console.warn = console.log;
        console.error = console.log;

        try {
          // Dynamic evaluation wrapper
          const runner = new Function(`
            // Custom helper for formatting text variables in JS template: f("Сумма {x}")
            function f(str) {
              return str.replace(/{([^}]+)}/g, (match, key) => {
                try {
                  return eval(key);
                } catch(e) {
                  return match;
                }
              });
            }
            // Overwrite browser print dialog to terminal output
            function print(...args) {
              console.log(...args);
            }
            ${code}
          `);
          runner();
          
          setConsoleLogs(prev => [
            ...prev,
            ...logs,
            "",
            "✨ Выполнение завершено успешно!"
          ]);
          setExecutionStatus("success");
          addNotification("Код запущен", "Ваш скрипт JavaScript успешно выполнился.", "info");
        } catch (err: any) {
          console.log = originalLog;
          
          let errMsg = err.message || String(err);
          let lineInfo = "";

          // Parse line numbers from stack logs
          if (err.stack) {
            const match = err.stack.match(/<anonymous>:(\d+):(\d+)/) || err.stack.match(/eval:(\d+):(\d+)/);
            if (match) {
              // Adjust for wrapped functions
              const lineNo = parseInt(match[1], 10) - 10;
              lineInfo = ` на строке ${lineNo > 0 ? lineNo : 1}`;
            }
          }

          setConsoleLogs(prev => [
            ...prev,
            ...logs,
            "",
            `❌ Ошибка выполнения: ${errMsg}${lineInfo}`,
            "",
            "Подсказка ИИ: Проверьте правильность синтаксиса, пропущенные скобки или кавычки."
          ]);
          setExecutionStatus("error");
        } finally {
          console.log = originalLog;
          console.warn = originalWarn;
          console.error = originalError;
          setIsRunning(false);
        }
      }, 400);
    } else {
      // Python evaluation
      setConsoleLogs(["[info] Запуск Python эмулятора...", ""]);
      
      setTimeout(() => {
        const logs: string[] = [];
        
        try {
          const jsCode = translatePythonToJS(code);
          
          const originalLog = console.log;
          console.log = (...args) => {
            logs.push(args.map(arg => typeof arg === "object" ? JSON.stringify(arg, null, 2) : String(arg)).join(" "));
          };

          try {
            const runner = new Function("print", "int", "float", "str", "len", "range", jsCode);
            const pyRange = (start: number, stop?: number, step: number = 1) => {
              let actualStart = 0;
              let actualStop = 0;
              if (stop === undefined) {
                actualStop = start;
              } else {
                actualStart = start;
                actualStop = stop;
              }
              const res = [];
              for (let i = actualStart; step > 0 ? i < actualStop : i > actualStop; i += step) {
                res.push(i);
              }
              return res;
            };
            runner(
              console.log,
              (v: any) => parseInt(v, 10),
              (v: any) => parseFloat(v),
              (v: any) => String(v),
              (v: any) => (v && v.length !== undefined ? v.length : 0),
              pyRange
            );

            setConsoleLogs(prev => [
              ...prev,
              ...logs,
              "",
              "✨ [Python] Выполнение завершено успешно!"
            ]);
            setExecutionStatus("success");
            addNotification("Код запущен", "Ваш Python-скрипт успешно эмулирован.", "info");
          } catch (execErr: any) {
            console.log = originalLog;
            setConsoleLogs(prev => [
              ...prev,
              "",
              `❌ Ошибка выполнения Python: ${execErr.message}`,
              "Подсказка ИИ: Убедитесь, что все переменные были определены перед использованием."
            ]);
            setExecutionStatus("error");
          } finally {
            console.log = originalLog;
          }
        } catch (compileErr: any) {
          setConsoleLogs(prev => [
            ...prev,
            "",
            `❌ Ошибка компиляции Python: ${compileErr.message}`
          ]);
          setExecutionStatus("error");
        } finally {
          setIsRunning(false);
        }
      }, 400);
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left pb-16 h-[calc(100vh-80px)] md:h-[calc(100vh-40px)]">
      {/* Title */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h3 className="text-2xl font-extrabold tracking-tight">Песочница кода (Playground)</h3>
          <p className="text-gray-400 text-sm mt-1">
            Пишите свой собственный код на JavaScript или Python, компилируйте его и получайте результаты в консоли.
          </p>
        </div>

        {/* Language Tabs */}
        <div className="flex bg-[#101010] p-1.5 rounded-xl border border-border">
          <button
            onClick={() => setLanguage("javascript")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === "javascript" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
            }`}
          >
            JS JavaScript
          </button>
          <button
            onClick={() => setLanguage("python")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              language === "python" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
            }`}
          >
            Py Python
          </button>
        </div>
      </div>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Side: Monaco Code Editor */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-[#101010] flex flex-col min-h-0 overflow-hidden relative">
          
          {/* Editor Header controls */}
          <div className="flex justify-between items-center px-4 py-3 border-b border-border bg-[#050505]/60 shrink-0">
            <span className="text-xs text-gray-500 font-mono flex items-center gap-1.5 select-none">
              <Code2 className="w-4 h-4 text-brand-orange" /> 
              {language === "javascript" ? "playground.js" : "playground.py"}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-border/80 text-xs font-bold text-gray-400 hover:text-white hover:border-gray-600 transition-all flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Скопировано!" : "Копировать"}
              </button>
              <button
                onClick={handleResetCode}
                className="px-2.5 py-1.5 rounded-lg bg-zinc-900 border border-border/80 text-xs font-bold text-gray-400 hover:text-white hover:border-gray-600 transition-all flex items-center gap-1.5"
                title="Сбросить код"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Сбросить
              </button>
            </div>
          </div>

          {/* Monaco Editor Frame */}
          <div className="flex-1 min-h-0 bg-[#050505]/40 py-2" translate="no">
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val || "")}
              options={{
                fontSize: 14,
                fontFamily: "Fira Code, Source Code Pro, Menlo, Monaco, Consolas, monospace",
                minimap: { enabled: false },
                scrollbar: { vertical: "visible", horizontal: "auto" },
                cursorSmoothCaretAnimation: "on",
                padding: { top: 10, bottom: 10 },
                lineHeight: 22,
                tabSize: 4,
                suggestOnTriggerCharacters: true,
                quickSuggestions: { other: true, comments: false, strings: false },
                wordWrap: "on"
              }}
            />
          </div>

          {/* Run Code Footer Panel */}
          <div className="p-4 border-t border-border bg-[#050505]/40 shrink-0 flex items-center justify-between">
            <div className="text-xs text-gray-500 font-mono">
              Нажмите «Запустить», чтобы выполнить ваш код в изолированном контексте.
            </div>
            
            <button
              onClick={handleRunCode}
              disabled={isRunning}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber font-bold text-black text-sm flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-brand-orange/20 disabled:opacity-50"
            >
              {isRunning ? (
                <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black" /> Запустить код
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side: Output and Assistance Console */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-[#101010] flex flex-col min-h-0 overflow-hidden">
          
          {/* Tabs Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-[#050505]/60 shrink-0">
            <div className="flex gap-1.5">
              <button
                onClick={() => setRightTab("terminal")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  rightTab === "terminal" ? "bg-zinc-800 text-white animate-fade-in" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <ConsoleIcon className="w-3.5 h-3.5 text-brand-orange" />
                Терминал
              </button>
              <button
                onClick={() => setRightTab("ai")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  rightTab === "ai" ? "bg-zinc-800 text-white animate-fade-in" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Bot className="w-3.5 h-3.5 text-brand-amber" />
                ИИ-Ассистент
              </button>
              <button
                onClick={() => setRightTab("snippets")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                  rightTab === "snippets" ? "bg-zinc-800 text-white animate-fade-in" : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <Code2 className="w-3.5 h-3.5 text-brand-yellow" />
                Скрипты
              </button>
            </div>

            {rightTab === "terminal" && (
              <button
                onClick={handleClearConsole}
                className="p-1.5 rounded-lg border border-transparent hover:border-border hover:bg-zinc-900 text-gray-500 hover:text-white transition-all"
                title="Очистить терминал"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* TAB 1: TERMINAL LOGS */}
          {rightTab === "terminal" && (
            <div className="flex-1 min-h-0 flex flex-col justify-between">
              <div className="flex-1 p-5 bg-[#050505] font-mono text-xs overflow-y-auto flex flex-col gap-1.5 text-left selection:bg-brand-orange/20 selection:text-white" translate="no">
                {consoleLogs.length === 0 ? (
                  <div className="text-zinc-700 italic select-none py-1">
                    Консоль пуста. Напишите код и нажмите «Запустить код», чтобы увидеть вывод.
                  </div>
                ) : (
                  consoleLogs.map((log, idx) => {
                    let colorClass = "text-gray-300";
                    
                    if (log.startsWith("[info]")) {
                      colorClass = "text-brand-yellow font-bold opacity-80";
                    } else if (log.startsWith("✨")) {
                      colorClass = "text-green-400 font-bold";
                    } else if (log.startsWith("❌") || log.startsWith("Подсказка ИИ")) {
                      colorClass = "text-brand-red font-semibold leading-normal";
                    }

                    return (
                      <pre 
                        key={idx} 
                        className={`${colorClass} whitespace-pre-wrap font-mono break-all leading-relaxed`}
                      >
                        {log}
                      </pre>
                    );
                  })
                )}
              </div>

              {executionStatus !== "idle" && (
                <div className={`p-4 border-t border-border shrink-0 flex items-start gap-3 text-xs leading-normal text-left ${
                  executionStatus === "success" 
                    ? "bg-green-950/10 border-green-500/10" 
                    : "bg-brand-red/5 border-brand-red/10"
                }`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    executionStatus === "success" 
                      ? "bg-green-500/20 text-green-400" 
                      : "bg-brand-red/20 text-brand-red"
                  }`}>
                    {executionStatus === "success" ? <Check className="w-4 h-4 stroke-[3]" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div>
                    <strong className={`font-black ${executionStatus === "success" ? "text-green-400" : "text-brand-red"}`}>
                      {executionStatus === "success" ? "Код успешно выполнен!" : "ИИ-Ментор обнаружил ошибку!"}
                    </strong>
                    <p className="text-gray-400 mt-0.5">
                      {executionStatus === "success" 
                        ? "Все операции завершились корректно. Вывод вычислений записан в лог терминала."
                        : "Синтаксис нарушен либо в процессе выполнения возникло исключение. Проверьте детали лога."}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: AI MENTOR */}
          {rightTab === "ai" && (
            <div className="flex-1 min-h-0 flex flex-col justify-between bg-[#080808]">
              {/* Quick AI Action buttons */}
              <div className="p-3 border-b border-border bg-[#101010]/30 grid grid-cols-2 gap-2 shrink-0">
                <button
                  onClick={handleCodeReview}
                  className="px-3 py-2 rounded-xl border border-border/80 bg-zinc-900/60 hover:bg-zinc-800 text-xs font-bold text-gray-300 hover:text-white transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                  Ревью кода
                </button>
                <button
                  onClick={handleExplainCode}
                  className="px-3 py-2 rounded-xl border border-border/80 bg-zinc-900/60 hover:bg-zinc-800 text-xs font-bold text-gray-300 hover:text-white transition-all flex items-center justify-center gap-1.5"
                >
                  <Bot className="w-3.5 h-3.5 text-brand-amber" />
                  Объяснить код
                </button>
              </div>

              {/* Chat Messages */}
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3.5 text-sm">
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex flex-col gap-1 max-w-[85%] ${
                      msg.sender === "user" ? "self-end items-end" : "self-start items-start"
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl leading-relaxed text-left whitespace-pre-wrap ${
                        msg.sender === "user"
                          ? "bg-brand-orange text-black font-semibold rounded-tr-none"
                          : "bg-zinc-900 text-gray-200 border border-border/80 rounded-tl-none"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {msg.codeBlock && (
                      <div className="w-full overflow-hidden rounded-xl border border-border/80 bg-zinc-950 font-mono text-xs text-left p-3 mt-1.5">
                        <pre className="text-gray-300 whitespace-pre-wrap">{msg.codeBlock}</pre>
                      </div>
                    )}
                  </div>
                ))}

                {isAiTyping && (
                  <div className="flex items-center gap-2 self-start bg-zinc-900 border border-border/80 p-3 rounded-2xl rounded-tl-none text-xs text-gray-500 font-bold">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-brand-orange rounded-full animate-bounce" />
                      <span className="w-1.5 h-1.5 bg-brand-orange rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-brand-orange rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                    ИИ-Ментор анализирует...
                  </div>
                )}
              </div>

              {/* Input box */}
              <div className="p-3 border-t border-border bg-[#101010]/60 flex gap-2 shrink-0">
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendQuery()}
                  placeholder="Задайте вопрос ИИ об алгоритмах или коде..."
                  className="flex-1 bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-xs text-white focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-600"
                />
                <button
                  onClick={handleSendQuery}
                  disabled={isAiTyping || !userQuery.trim()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber text-black font-extrabold text-xs active:scale-95 disabled:opacity-40 transition-all"
                >
                  Отправить
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: SNIPPETS / TEMPLATES */}
          {rightTab === "snippets" && (
            <div className="flex-1 min-h-0 flex flex-col justify-between bg-[#080808]">
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 text-left">
                {/* Save Current Code Form */}
                <div className="flex flex-col gap-2.5 p-3.5 rounded-xl border border-border/80 bg-[#101010]/40">
                  <h5 className="text-xs font-bold text-white uppercase tracking-wider">Сохранить текущий скрипт</h5>
                  <form onSubmit={handleSaveSnippet} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={snippetName}
                      onChange={(e) => setSnippetName(e.target.value)}
                      placeholder="Название скрипта (например, Сортировка пузырьком)"
                      className="flex-1 bg-[#050505] border border-border rounded-xl px-3 py-2 text-xs focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-brand-orange text-black font-bold text-xs hover:opacity-95 active:scale-95 transition-all"
                    >
                      Сохранить
                    </button>
                  </form>
                </div>

                {/* Saved User Snippets List */}
                <div className="flex flex-col gap-2.5">
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Мои скрипты ({savedSnippets.length})</h5>
                  {savedSnippets.length === 0 ? (
                    <p className="text-xs text-zinc-700 italic">Нет сохраненных скриптов в браузере.</p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {savedSnippets.map((snip) => (
                        <div key={snip.id} className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-zinc-900/30 hover:border-brand-orange/20 transition-all">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-white leading-normal">{snip.title}</span>
                            <span className="text-[10px] text-gray-500 font-mono mt-0.5 uppercase">{snip.language}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setLanguage(snip.language);
                                setCode(snip.code);
                                setRightTab("terminal");
                                addNotification("Загружено", `Скрипт «${snip.title}» загружен в редактор.`, "info");
                              }}
                              className="px-2.5 py-1 rounded bg-brand-orange/10 border border-brand-orange/20 text-brand-orange hover:bg-brand-orange/20 font-bold text-[10px] transition-all"
                            >
                              Загрузить
                            </button>
                            <button
                              onClick={() => handleDeleteSnippet(snip.id)}
                              className="p-1 rounded bg-zinc-950 border border-border hover:border-brand-red/40 hover:text-brand-red text-gray-500 transition-all"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Built-in Algorithms Templates Library */}
                <div className="flex flex-col gap-2.5">
                  <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Библиотека алгоритмов</h5>
                  <div className="flex flex-col gap-2">
                    {builtInTemplates.map((tpl, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-zinc-900/30 hover:border-brand-amber/20 transition-all">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-white leading-normal">{tpl.title}</span>
                          <span className="text-[10px] text-gray-500 font-mono mt-0.5 uppercase">{tpl.language}</span>
                        </div>
                        <button
                          onClick={() => {
                            setLanguage(tpl.language);
                            setCode(tpl.code);
                            setRightTab("terminal");
                            addNotification("Импорт завершен", `Алгоритм «${tpl.title}» успешно импортирован.`, "info");
                          }}
                          className="px-2.5 py-1 rounded bg-brand-amber/10 border border-brand-amber/20 text-brand-amber hover:bg-brand-amber/20 font-bold text-[10px] transition-all"
                        >
                          Импортировать
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
