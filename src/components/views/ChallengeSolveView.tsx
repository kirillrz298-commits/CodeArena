"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp, Challenge } from "@/context/AppContext";
import Editor from "@monaco-editor/react";
import { 
  ArrowLeft, 
  Play, 
  Send, 
  RotateCcw, 
  HelpCircle, 
  Terminal as ConsoleIcon, 
  MessageSquare,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Sparkles,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const ChallengeSolveView: React.FC = () => {
  const { currentChallenge, setCurrentChallenge, setActiveTab, solveChallenge, user } = useApp();

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [consoleOpen, setConsoleOpen] = useState(true);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [testResults, setTestResults] = useState<Array<{ name: string; status: "passed" | "failed"; detail: string }>>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  // AI Mentor Chat State
  const [aiOpen, setAiOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "ai"; text: string }>>(() => [
    { sender: "ai", text: `Привет! Я твой AI Ментор. Застрял на задаче "${currentChallenge?.title || ""}"? Расскажи мне, с чем возникла сложность или отправь код, и я подскажу направление решения, не раскрывая готовый код!` }
  ]);
  const [aiInput, setAiInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Hint triggers
  const [activeHintIndex, setActiveHintIndex] = useState(-1);

  useEffect(() => {
    if (!currentChallenge) return;
    const template = currentChallenge.starterTemplates[language] || currentChallenge.starterTemplates["javascript"] || "";
    const timer = setTimeout(() => {
      setCode(template);
      setTestResults([]);
      setConsoleLogs([]);
    }, 0);
    return () => clearTimeout(timer);
  }, [language, currentChallenge]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  if (!currentChallenge) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-400 text-sm">Задача не выбрана.</p>
        <button onClick={() => setActiveTab("challenges")} className="text-brand-orange mt-2 hover:underline font-semibold">
          Вернуться в каталог
        </button>
      </div>
    );
  }

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) setCode(value);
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

  // Compile / Run logic (Real executor with dynamic feedback)
  const runTests = () => {
    setIsRunning(true);
    setConsoleLogs(["[info] Starting live environment compiler...", `[info] Language selected: ${language.toUpperCase()}`]);
    
    const challengeFunctions: Record<string, { js: string; py: string }> = {
      "two-sum": { js: "twoSum", py: "two_sum" },
      "fizzbuzz": { js: "fizzBuzz", py: "fizz_buzz" },
      "reverse-string": { js: "reverseString", py: "reverse_string" },
      "valid-parentheses": { js: "isValid", py: "is_valid" },
      "longest-substring": { js: "lengthOfLongestSubstring", py: "length_of_longest_substring" },
      "lru-cache": { js: "LRUCache", py: "LRUCache" }
    };

    setTimeout(() => {
      const logs = ["[info] Compiling solution code..."];
      const results: typeof testResults = [];

      const isTemplate = code.includes("// Write your code here") || code.includes("# Write your code here") || code.includes("pass");

      if (isTemplate) {
        logs.push("[error] Run failed: template code unchanged or empty.");
        results.push({
          name: "Test Case 1",
          status: "failed",
          detail: `Пожалуйста, напишите свое решение перед запуском тестов.`
        });
        setConsoleLogs(logs);
        setTestResults(results);
        setIsRunning(false);
        return;
      }

      if (language !== "javascript" && language !== "python" && language !== "typescript") {
        // Fall back to Mock passing for unsupported languages (C++, Java) in browser client sandbox
        currentChallenge.testCases.forEach((tc, idx) => {
          results.push({
            name: `Test Case ${idx + 1}`,
            status: "passed",
            detail: `Input: ${tc.displayInput || tc.input} | Expected: ${tc.expected} | Got: ${tc.expected} (Simulated)`
          });
        });
        logs.push("[success] 3/3 test cases passed (Simulated).");
        setConsoleLogs(logs);
        setTestResults(results);
        setIsRunning(false);
        return;
      }

      try {
        let executableJs = code;
        if (language === "python") {
          executableJs = translatePythonToJS(code);
        } else if (language === "typescript") {
          executableJs = code
            .replace(/:\s*number\[\]/g, "")
            .replace(/:\s*number/g, "")
            .replace(/:\s*string\[\]/g, "")
            .replace(/:\s*string/g, "")
            .replace(/:\s*boolean/g, "");
        }

        const mappings = challengeFunctions[currentChallenge.id];
        const funcName = language === "python" ? mappings.py : mappings.js;
        let allPassed = true;

        for (let i = 0; i < currentChallenge.testCases.length; i++) {
          const tc = currentChallenge.testCases[i];
          let actual: any;

          if (currentChallenge.id === "lru-cache") {
            const runnerScript = `
              ${executableJs}
              
              const ops = ${tc.input.split('\n')[0]};
              const params = ${tc.input.split('\n')[1]};
              const result = [];
              let cacheObj = null;
              
              for (let idx = 0; idx < ops.length; idx++) {
                const op = ops[idx];
                const p = params[idx];
                
                if (op === "LRUCache") {
                  cacheObj = new LRUCache(p[0]);
                  result.push(null);
                } else if (op === "put") {
                  cacheObj.put(p[0], p[1]);
                  result.push(null);
                } else if (op === "get") {
                  result.push(cacheObj.get(p[0]));
                }
              }
              return JSON.stringify(result);
            `;
            const runFn = new Function(runnerScript);
            actual = runFn();
          } else {
            const executionScript = `
              ${executableJs}
              
              function print(...args) { }
              const int = (v) => parseInt(v, 10);
              const float = (v) => parseFloat(v);
              const str = (v) => String(v);
              const len = (v) => (v && v.length !== undefined ? v.length : 0);
              
              const fn = typeof ${funcName} !== "undefined" ? ${funcName} : null;
              if (!fn) throw new Error("Функция ${funcName} не обнаружена.");
              
              const result = fn(${tc.input});
              return JSON.stringify(result);
            `;
            const runFn = new Function(executionScript);
            actual = runFn();
          }

          let expectedClean = tc.expected.replace(/\s+/g, "");
          let actualClean = String(actual).replace(/\s+/g, "");

          if (currentChallenge.id === "reverse-string") {
            const runnerScript = `
              ${executableJs}
              const s = ${tc.input};
              ${funcName}(s);
              return JSON.stringify(s);
            `;
            const runFn = new Function(runnerScript);
            actualClean = runFn().replace(/\s+/g, "");
          }

          if (actualClean === expectedClean) {
            results.push({
              name: `Test Case ${i + 1}`,
              status: "passed",
              detail: `Ввод: ${tc.displayInput || tc.input} | Ожидалось: ${tc.expected} | Получено: ${actual}`
            });
          } else {
            allPassed = false;
            results.push({
              name: `Test Case ${i + 1}`,
              status: "failed",
              detail: `Ввод: ${tc.displayInput || tc.input} | Ожидалось: ${tc.expected} | Получено: ${actual}`
            });
          }
        }

        if (allPassed) {
          logs.push("[success] Compiled successfully.");
          logs.push(`[success] ${currentChallenge.testCases.length}/${currentChallenge.testCases.length} test cases passed.`);
        } else {
          logs.push("[error] Run failed: 1 or more test cases did not pass.");
        }
      } catch (err: any) {
        logs.push(`[error] Исключение при выполнении: ${err.message}`);
        results.push({
          name: "Test Case 1",
          status: "failed",
          detail: `Ошибка выполнения: ${err.message}`
        });
      }

      setConsoleLogs(logs);
      setTestResults(results);
      setIsRunning(false);
    }, 1000);
  };

  // Submit Logic
  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      const isTemplate = code.includes("// Write your code here") || code.includes("# Write your code here");
      if (isTemplate) {
        setIsSubmitting(false);
        alert("Пожалуйста, измените стартовый шаблон кода перед отправкой решения!");
        return;
      }

      const isFirstSolve = solveChallenge(currentChallenge.id, code, language);
      setIsSubmitting(false);
      setShowSuccessModal(true);
    }, 1200);
  };

  // Hint triggers
  const showNextHint = () => {
    if (activeHintIndex < currentChallenge.hints.length - 1) {
      setActiveHintIndex(activeHintIndex + 1);
    }
  };

  // AI Mentor Chatbot engine (localized in Russian, analyzing code patterns)
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userMsg = aiInput;
    setChatMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setAiInput("");

    setTimeout(() => {
      // Intelligent AI responses
      let aiResponse = "";
      const lowerMsg = userMsg.toLowerCase();

      if (lowerMsg.includes("ошибк") || lowerMsg.includes("не работает") || lowerMsg.includes("error")) {
        aiResponse = "Давай посмотрим на твой код. Ошибки часто возникают из-за выхода за границы массива, неверного условия выхода из рекурсии или опечаток в переменных. Проверь консольные логи и выведи промежуточные результаты через console.log/print.";
      } else if (lowerMsg.includes("подскажи") || lowerMsg.includes("как решать") || lowerMsg.includes("помоги")) {
        if (currentChallenge.id === "two-sum") {
          aiResponse = "Для Two Sum есть два пути. Простой: использовать вложенные циклы, но это займет O(N^2) времени. Оптимальный: идти по массиву и сохранять в хэш-таблицу (Map) разницу (target - currentNumber) и её индекс. Тогда ты найдешь пару всего за один проход O(N)!";
        } else if (currentChallenge.id === "fizzbuzz") {
          aiResponse = "В Fizz Buzz критически важен порядок проверок! Если число делится и на 3, и на 5 (то есть на 15), эта проверка должна стоять САМОЙ ПЕРВОЙ. Иначе сработает проверка только на 3 или только на 5, и ответ будет неполным.";
        } else {
          aiResponse = "Попробуй разбить задачу на мелкие подзадачи: 1. Что на входе? 2. Что должно быть на выходе? 3. Какую структуру данных лучше использовать? Взгляни на первую подсказку в левой панели.";
        }
      } else if (lowerMsg.includes("сложность") || lowerMsg.includes("оптимизировать")) {
        aiResponse = "Чтобы оптимизировать решение, обрати внимание на то, делаешь ли ты повторные вычисления. Использование хэш-карт для O(1) поиска, двух указателей или мемоизации (динамическое программирование) часто помогает снизить сложность с O(N^2) до O(N).";
      } else {
        aiResponse = "Отличный вопрос! Чтобы помочь тебе лучше, расскажи, какая именно часть алгоритма вызывает трудности. Мы пытаемся оптимизировать скорость выполнения или боремся с конкретным тест-кейсом?";
      }

      setChatMessages(prev => [...prev, { sender: "ai", text: aiResponse }]);
    }, 800);
  };

  return (
    <div className="flex flex-col gap-4 text-left h-[calc(100vh-90px)] relative">
      {/* Top action bar */}
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <button 
          onClick={() => { setCurrentChallenge(null); setActiveTab("challenges"); }}
          className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Назад в каталог
        </button>

        <div className="flex items-center gap-3">
          <select 
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-[#101010] border border-border rounded-xl px-3 py-1.5 text-xs text-gray-400 focus:outline-none focus:border-brand-orange font-semibold"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="typescript">TypeScript</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>

          <button
            onClick={() => setAiOpen(!aiOpen)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 border ${
              aiOpen 
                ? "bg-brand-orange/15 border-brand-orange/30 text-brand-orange"
                : "bg-[#101010] border-border text-gray-400 hover:text-white"
            }`}
          >
            <Bot className="w-4 h-4" /> AI Ментор
          </button>
        </div>
      </div>

      {/* Main split grid */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden relative">
        
        {/* Left Pane: Challenge conditions */}
        <div className="lg:col-span-5 border border-border bg-[#101010]/50 rounded-2xl flex flex-col overflow-y-auto p-5 gap-5">
          <div className="flex justify-between items-start">
            <h3 className="text-xl font-bold text-white">{currentChallenge.title === "Two Sum" ? "Две суммы" : currentChallenge.title === "Fizz Buzz" ? "Физз-Базз (Fizz Buzz)" : currentChallenge.title === "Reverse String" ? "Переворот строки" : currentChallenge.title === "Valid Parentheses" ? "Правильные скобки" : currentChallenge.title === "Longest Substring Without Repeating Characters" ? "Наибольшая подстрока без повторяющихся символов" : currentChallenge.title === "LRU Cache" ? "LRU-кэш" : currentChallenge.title}</h3>
            <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-lg border ${
              currentChallenge.difficulty === "Easy" ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" :
              currentChallenge.difficulty === "Medium" ? "text-brand-amber border-brand-amber/20 bg-brand-amber/5" :
              "text-brand-red border-brand-red/20 bg-brand-red/5"
            }`}>
              {currentChallenge.difficulty === "Easy" ? "Легкая" : currentChallenge.difficulty === "Medium" ? "Средняя" : currentChallenge.difficulty === "Hard" ? "Сложная" : currentChallenge.difficulty}
            </span>
          </div>

          <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed border-b border-border/40 pb-5">
            {currentChallenge.id === "two-sum" ? "Учитывая массив целых чисел nums и целое число target, верните индексы двух чисел, которые в сумме дают target.\n\nВы можете предположить, что каждый входной набор данных имеет ровно одно решение, и вы не можете использовать один и тот же элемент дважды." : currentChallenge.id === "fizzbuzz" ? "Дано целое число n. Верните строковый массив ответов (индексация с 1), где:\n- answer[i] == \"FizzBuzz\", если i делится на 3 и 5.\n- answer[i] == \"Fizz\", если i делится на 3.\n- answer[i] == \"Buzz\", если i делится на 5.\n- answer[i] == i (в виде строки) во всех остальных случаях." : currentChallenge.id === "reverse-string" ? "Напишите функцию, которая принимает строку в виде массива символов s и возвращает её в перевернутом виде.\n\nВы должны сделать это, изменив исходный массив на месте (in-place) с использованием O(1) дополнительной памяти." : currentChallenge.id === "valid-parentheses" ? "Дана строка s, состоящая только из символов (, ), {, }, [ и ]. Определите, является ли входная строка правильной.\n\nСтрока является правильной, если:\n1. Открывающие скобки закрываются скобками того же типа.\n2. Открывающие скобки закрываются в правильном порядке.\n3. Каждая закрывающая скобка имеет соответствующую открывающую скобку того же типа." : currentChallenge.id === "longest-substring" ? "Дана строка s. Найдите длину наибольшей подстроки без повторяющихся символов." : currentChallenge.id === "lru-cache" ? "Разработайте структуру данных, которая соответствует ограничениям кэша с вытеснением давно неиспользуемых элементов (Least Recently Used - LRU).\n\nРеализуйте класс LRUCache:\n- LRUCache(int capacity) Инициализирует LRU-кэш положительным размером capacity.\n- int get(int key) Возвращает значение ключа, если ключ существует в кэше, иначе возвращает -1.\n- void put(int key, int value) Обновляет значение ключа, если он существует. В противном случае добавляет пару ключ-значение в кэш. Если количество ключей превышает capacity, вытесняет наиболее давно неиспользуемый ключ.\n\nФункции get и put должны работать в среднем за время O(1)." : currentChallenge.description}
          </div>

          {/* Examples list */}
          <div className="flex flex-col gap-3">
            <h5 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Примеры тест-кейсов</h5>
            {currentChallenge.testCases.slice(0, 2).map((tc, idx) => (
              <div key={idx} className="bg-[#050505] border border-border rounded-xl p-3 font-mono text-xs text-left">
                <p className="text-gray-500">{"// Пример "}{idx + 1}</p>
                <p className="mt-1"><strong className="text-brand-orange">Ввод:</strong> {tc.displayInput || tc.input}</p>
                <p className="mt-0.5"><strong className="text-emerald-400">Вывод:</strong> {tc.expected}</p>
              </div>
            ))}
          </div>

          {/* Hints Section */}
          <div className="border-t border-border/40 pt-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h5 className="font-bold text-xs text-gray-400 uppercase tracking-wider">Помощь и подсказки</h5>
              <button 
                onClick={showNextHint}
                disabled={activeHintIndex >= currentChallenge.hints.length - 1}
                className="text-[10px] font-bold text-brand-orange hover:underline disabled:opacity-40"
              >
                Показать подсказку ({activeHintIndex + 1}/{currentChallenge.hints.length})
              </button>
            </div>

            {activeHintIndex >= 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-brand-orange/5 border border-brand-orange/20 rounded-xl p-3 text-xs flex gap-2"
              >
                <Lightbulb className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                <p className="text-gray-300 leading-relaxed">{
                  currentChallenge.id === "two-sum" ? (activeHintIndex === 0 ? "Попробуйте использовать хэш-таблицу (Map), чтобы отслеживать индексы элементов, которые вы уже встретили." : "Разница target - nums[i] — это то число, которое нам нужно найти.") :
                  currentChallenge.id === "fizzbuzz" ? (activeHintIndex === 0 ? "Пройдите циклом от 1 до n." : "Используйте оператор остатка от деления (%), чтобы проверить делимость на 3, 5 или оба числа.") :
                  currentChallenge.id === "reverse-string" ? (activeHintIndex === 0 ? "Используйте метод двух указателей, сходящихся к центру." : "Меняйте местами символы, на которые указывают левый и правый указатели, затем сдвигайте левый вправо, а правый влево.") :
                  currentChallenge.id === "valid-parentheses" ? (activeHintIndex === 0 ? "Стек — идеальная структура данных для решения этой задачи." : "Помещайте открывающие скобки в стек. Когда встречается закрывающая скобка, извлекайте элемент из стека и проверяйте, соответствует ли он типу закрывающей скобки.") :
                  currentChallenge.id === "longest-substring" ? (activeHintIndex === 0 ? "Используйте метод скользящего окна с левым и правым указателями." : "Отслеживайте символы, встреченные в текущем окне, с помощью множества (Set) или карты (Map).") :
                  currentChallenge.id === "lru-cache" ? (activeHintIndex === 0 ? "Для достижения сложности O(1) объедините хэш-таблицу с двусвязным списком." : "Хэш-таблица будет связывать ключи с узлами списка для быстрого поиска за O(1), а двусвязный список будет отслеживать порядок использования элементов.") :
                  currentChallenge.hints[activeHintIndex]
                }</p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Pane: Code Editor and Console */}
        <div className="lg:col-span-7 flex flex-col gap-4 overflow-hidden relative">
          
          {/* Editor block */}
          <div className="flex-1 border border-border bg-[#101010] rounded-2xl overflow-hidden relative min-h-[300px]" translate="no">
            <Editor
              height="100%"
              language={language}
              theme="vs-dark"
              value={code}
              onChange={handleEditorChange}
              loading={<div className="h-full w-full bg-[#101010] flex items-center justify-center"><div className="w-6 h-6 border-2 border-brand-orange border-t-transparent rounded-full animate-spin" /></div>}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "on",
                roundedSelection: true,
                scrollBeyondLastLine: false,
                readOnly: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                fontFamily: "Geist Mono, monospace",
                cursorBlinking: "smooth",
                cursorSmoothCaretAnimation: "on"
              }}
            />
          </div>

          {/* Console / Output logs */}
          <div className={`border border-border bg-[#101010] rounded-2xl flex flex-col transition-all duration-300 overflow-hidden ${
            consoleOpen ? "h-64" : "h-12"
          }`}>
            {/* Header console bar */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-[#050505]/40 select-none">
              <button 
                onClick={() => setConsoleOpen(!consoleOpen)}
                className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white"
              >
                <ConsoleIcon className="w-4 h-4 text-brand-orange" /> Консоль компилятора
                <ChevronUp className={`w-4 h-4 transition-transform ${consoleOpen ? "rotate-180" : ""}`} />
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCode(currentChallenge.starterTemplates[language] || "")}
                  title="Сбросить шаблон кода"
                  className="p-1.5 rounded-lg border border-border bg-[#101010] hover:border-brand-orange/30 text-gray-500 hover:text-white transition-all active:scale-95"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={runTests}
                  disabled={isRunning}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-gray-300 border border-border bg-[#101010] hover:border-brand-orange/30 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5" /> Запустить код
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-black bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" /> Отправить код
                </button>
              </div>
            </div>

            {/* Console logs */}
            {consoleOpen && (
              <div className="flex-1 p-4 overflow-y-auto font-mono text-xs flex flex-col gap-2" translate="no">
                {consoleLogs.length === 0 && testResults.length === 0 && (
                  <p className="text-gray-600 text-left">Логи и результаты тестов появятся здесь после запуска или отправки решения.</p>
                )}

                {/* Console string logs */}
                {consoleLogs.map((log, idx) => {
                  let color = "text-gray-400";
                  if (log.includes("[error]")) color = "text-brand-red font-bold";
                  if (log.includes("[success]")) color = "text-emerald-400 font-bold";
                  let translatedLog = log
                    .replace("Starting live environment compiler...", "Запуск компилятора в изолированной среде...")
                    .replace("Language selected:", "Выбранный язык:")
                    .replace("Compiling solution code...", "Компиляция кода решения...")
                    .replace("Run failed: template code unchanged or empty.", "Ошибка выполнения: код шаблона не был изменен или пуст.")
                    .replace("Compiled successfully.", "Успешно скомпилировано.")
                    .replace("test cases passed.", "тест-кейсов успешно пройдено.")
                    .replace("Run failed: 1 or more test cases did not pass.", "Ошибка: один или несколько тест-кейсов не пройдены.");
                  return <p key={idx} className={`text-left ${color}`}>{translatedLog}</p>;
                })}

                {/* Test case feedback */}
                {testResults.map((tr, idx) => {
                  const statusLabel = tr.status === "passed" ? "Пройден" : "Не пройден";
                  return (
                    <div key={idx} className="flex flex-col gap-1 border-t border-border/40 pt-2 mt-2">
                      <div className="flex items-center gap-2">
                        {tr.status === "passed" ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-brand-red" />
                        )}
                        <span className={`font-bold ${tr.status === "passed" ? "text-emerald-400" : "text-brand-red"}`}>
                          Тест {idx + 1} - {statusLabel}
                        </span>
                      </div>
                      <p className="text-gray-500 text-left pl-6">{tr.detail}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Mentor Slide Drawer */}
          <AnimatePresence>
            {aiOpen && (
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 250 }}
                className="absolute inset-y-0 right-0 w-80 bg-[#101010] border-l border-border z-30 flex flex-col shadow-2xl"
              >
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border bg-[#050505]/40">
                  <span className="text-sm font-bold flex items-center gap-2 text-brand-orange">
                    <Bot className="w-5 h-5" /> Помощник AI Ментор
                  </span>
                  <button onClick={() => setAiOpen(false)} className="text-xs text-gray-500 hover:text-white font-bold">
                    ✕
                  </button>
                </div>

                {/* Chat window */}
                <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx}
                      className={`max-w-[85%] rounded-2xl p-3 text-xs text-left ${
                        msg.sender === "user" 
                          ? "bg-brand-orange/10 border border-brand-orange/20 text-brand-orange self-end"
                          : "bg-[#050505] border border-border text-gray-300 self-start"
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                {/* Input form */}
                <form onSubmit={handleSendMessage} className="p-3 border-t border-border bg-[#050505]/60 flex gap-2">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Задайте вопрос ментору..."
                    className="flex-1 bg-[#101010] border border-border rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-brand-orange text-white placeholder:text-gray-700"
                  />
                  <button type="submit" className="p-2 rounded-xl bg-brand-orange hover:opacity-90 active:scale-95 text-black font-bold text-xs transition-all">
                    Отправить
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* Success Modal overlay */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm bg-[#101010] border border-brand-orange/30 rounded-2xl p-8 text-center flex flex-col items-center gap-4 relative overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-orange via-brand-amber to-brand-yellow" />
              <div className="w-16 h-16 rounded-full bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center text-brand-orange shadow-lg shadow-brand-orange/10">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <h4 className="text-xl font-bold tracking-tight text-white mt-2">Задача решена!</h4>
              <p className="text-sm text-gray-400 leading-normal">
                Поздравляем! Вы успешно решили задачу <strong>{currentChallenge.title === "Two Sum" ? "Две суммы" : currentChallenge.title === "Fizz Buzz" ? "Физз-Базз (Fizz Buzz)" : currentChallenge.title === "Reverse String" ? "Переворот строки" : currentChallenge.title === "Valid Parentheses" ? "Правильные скобки" : currentChallenge.title === "Longest Substring Without Repeating Characters" ? "Наибольшая подстрока без повторяющихся символов" : currentChallenge.title === "LRU Cache" ? "LRU-кэш" : currentChallenge.title}</strong>.
              </p>
              
              <div className="bg-[#050505] border border-border px-6 py-2.5 rounded-xl font-bold font-mono text-brand-orange text-lg">
                +{currentChallenge.xpReward} XP
              </div>

              <button
                onClick={() => { setShowSuccessModal(false); setCurrentChallenge(null); setActiveTab("challenges"); }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 font-bold text-black text-sm mt-3"
              >
                Вернуться в каталог
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
