"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { pythonCourse, PythonModule, PracticeTask } from "@/lib/pythonCourseData";
import Editor from "@monaco-editor/react";
import { 
  BookOpen, 
  CheckCircle2, 
  PlayCircle, 
  ArrowLeft, 
  Check, 
  HelpCircle, 
  ChevronRight, 
  Award,
  Sparkles,
  Bot,
  Terminal,
  Code2,
  Lock,
  Play,
  RotateCcw,
  Printer,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

export const CoursesView: React.FC = () => {
  const { user, completeLesson, addNotification } = useApp();

  const [activeModuleId, setActiveModuleId] = useState("module-1");
  const [activeTab, setActiveTab] = useState<"theory" | "simulator" | "practice" | "quiz">("theory");

  // Simulator code state
  const [simCode, setSimCode] = useState("");
  const [simLogs, setSimLogs] = useState<string[]>([]);
  const [simRunning, setSimRunning] = useState(false);

  // Practice task state
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [taskCode, setTaskCode] = useState("");
  const [taskTesting, setTaskTesting] = useState(false);
  const [taskFeedback, setTaskFeedback] = useState<Array<{ passed: boolean; details: string }>>([]);
  const [taskError, setTaskError] = useState("");
  const [taskCompleted, setTaskCompleted] = useState(false);

  // Quiz state
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizIsCorrect, setQuizIsCorrect] = useState(false);

  // Certificate Overlay state
  const [showCertificate, setShowCertificate] = useState(false);

  const activeModule = pythonCourse.find(m => m.id === activeModuleId) || pythonCourse[0];

  // Initialize values when module/tab changes
  useEffect(() => {
    setSimCode(activeModule.codeExample);
    setSimLogs([]);
    
    // Choose first task of module
    if (activeModule.tasks.length > 0) {
      const firstTask = activeModule.tasks[0];
      setSelectedTaskId(firstTask.id);
      setTaskCode(firstTask.starterCode || `# Напишите код здесь\n`);
    } else {
      setSelectedTaskId("project");
      setTaskCode(activeModule.projectStarterCode || `# Напишите код мини-проекта здесь\n`);
    }
    setTaskFeedback([]);
    setTaskError("");
    setTaskCompleted(false);

    setSelectedQuizOption(null);
    setQuizSubmitted(false);
    setQuizIsCorrect(false);
  }, [activeModuleId]);

  // Handle task selector change
  const handleTaskChange = (taskId: string) => {
    setSelectedTaskId(taskId);
    setTaskFeedback([]);
    setTaskError("");
    setTaskCompleted(false);

    if (taskId === "project") {
      setTaskCode(activeModule.projectStarterCode || `# Напишите код мини-проекта здесь\n`);
    } else {
      const task = activeModule.tasks.find(t => t.id === taskId);
      if (task) {
        setTaskCode(task.starterCode || `# Напишите код здесь\n`);
      }
    }
  };

  // Python-to-JS compilation converter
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
      
      if (trimmed.startsWith('print(')) {
        let inner = trimmed.substring(6, trimmed.length - 1).trim();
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
      // If inside class, convert self to this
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

  // Run code example simulator
  const handleRunSimulator = () => {
    setSimRunning(true);
    setSimLogs(["[info] Запуск примера на Python...", ""]);

    setTimeout(() => {
      const logs: string[] = [];
      try {
        const jsCode = translatePythonToJS(simCode);
        
        const originalLog = console.log;
        console.log = (...args) => {
          logs.push(args.map(arg => typeof arg === "object" ? JSON.stringify(arg) : String(arg)).join(" "));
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
            (...args: any[]) => {
              logs.push(args.join(" "));
            },
            (v: any) => parseInt(v, 10),
            (v: any) => parseFloat(v),
            (v: any) => String(v),
            (v: any) => (v && v.length !== undefined ? v.length : 0),
            pyRange
          );

          setSimLogs(prev => [
            ...prev,
            ...logs,
            "",
            "✨ Выполнение завершено!"
          ]);
        } catch (execErr: any) {
          console.log = originalLog;
          setSimLogs(prev => [...prev, `❌ Ошибка исполнения: ${execErr.message}`]);
        } finally {
          console.log = originalLog;
        }
      } catch (compileErr: any) {
        setSimLogs(prev => [...prev, `❌ Ошибка компиляции: ${compileErr.message}`]);
      } finally {
        setSimRunning(false);
      }
    }, 450);
  };

  // Evaluate Practice Task Code against Unit Tests
  const handleRunTaskTests = () => {
    setTaskTesting(true);
    setTaskFeedback([]);
    setTaskError("");

    setTimeout(() => {
      try {
        const jsCode = translatePythonToJS(taskCode);

        // Find active task structure
        let targetTask: PracticeTask | undefined;
        if (selectedTaskId === "project") {
          targetTask = {
            id: "project",
            title: activeModule.projectTitle,
            difficulty: "Medium",
            description: activeModule.projectDescription,
            starterCode: activeModule.projectStarterCode,
            testCases: activeModule.projectTestCases
          };
        } else {
          targetTask = activeModule.tasks.find(t => t.id === selectedTaskId);
        }

        if (!targetTask) {
          setTaskError("Задача не найдена.");
          setTaskTesting(false);
          return;
        }

        const feedback: typeof taskFeedback = [];
        
        for (let tc of targetTask.testCases) {
          let printedOutputs: string[] = [];
          let inputIdx = 0;
          const inputVals = String(tc.input).split('\n');

          const mockEnv = {
            input: () => {
              const val = inputVals[inputIdx];
              inputIdx++;
              return val || "";
            },
            print: (...args: any[]) => {
              printedOutputs.push(args.map(a => typeof a === "object" ? JSON.stringify(a) : String(a)).join(" "));
            },
            int: (v: any) => parseInt(v, 10),
            float: (v: any) => parseFloat(v),
            str: (v: any) => String(v),
            len: (v: any) => (v && v.length !== undefined ? v.length : 0),
          };

          // Build class evaluation mocks if they exist
          let evaluationResult: any = null;

          if (tc.expected && (String(tc.expected).includes("Tesla") || String(tc.expected).includes("Пушкин"))) {
            // Evaluates class constructor expressions
            const classEval = new Function(
              "print", "input", "int", "float", "str", "len",
              `
              ${jsCode}
              try {
                return ${tc.input || 'null'};
              } catch(e) {
                return e.message;
              }
              `
            );
            evaluationResult = classEval(mockEnv.print, mockEnv.input, mockEnv.int, mockEnv.float, mockEnv.str, mockEnv.len);
          } else {
            const runner = new Function(
              "print", "input", "int", "float", "str", "len",
              `
              try {
                ${jsCode}
              } catch(e) {
                throw e;
              }
              `
            );
            runner(mockEnv.print, mockEnv.input, mockEnv.int, mockEnv.float, mockEnv.str, mockEnv.len);
          }

          let actual = printedOutputs.join("\n").trim();
          let expected = String(tc.expected).trim();

          if (evaluationResult !== null) {
            actual = String(evaluationResult).trim();
          }

          if (actual === expected) {
            feedback.push({ passed: true, details: `Тест (${tc.displayInput}): Пройдено успешно!` });
          } else {
            feedback.push({ passed: false, details: `Тест (${tc.displayInput}): Ожидалось '${expected}', получено '${actual}'` });
          }
        }

        setTaskFeedback(feedback);
        const allPassed = feedback.every(f => f.passed);
        setTaskCompleted(allPassed);

        if (allPassed) {
          triggerConfetti();
        }

      } catch (err: any) {
        setTaskError(`Ошибка выполнения: ${err.message}`);
      } finally {
        setTaskTesting(false);
      }
    }, 450);
  };

  // Submit Practice Task completion
  const handleSubmitTask = () => {
    if (!taskCompleted) return;
    
    // Complete lesson node in database
    completeLesson("python-course", `${activeModule.id}_${selectedTaskId}`);
    addNotification("Задача сдана", `Вы получили +50 XP за решение задачи!`, "info");
    alert("Задача зачтена! Баллы XP начислены.");
  };

  // Submit Quiz verification
  const handleQuizVerify = () => {
    if (selectedQuizOption === null) return;

    const isCorrect = selectedOptionCheck();
    setQuizIsCorrect(isCorrect);
    setQuizSubmitted(true);

    if (isCorrect) {
      completeLesson("python-course", `${activeModule.id}_quiz`);
      triggerConfetti();
      addNotification("Модуль завершен", `Вы успешно сдали тест по модулю ${activeModule.num}!`, "achievement");
    }
  };

  const selectedOptionCheck = () => {
    return selectedQuizOption === activeModule.quiz.correctAnswer;
  };

  // Completion calculation
  const completedCount = pythonCourse.filter(m => 
    user.completedLessons.includes(`python-course_${m.id}_quiz`)
  ).length;

  const totalModules = pythonCourse.length;
  const progressPercent = Math.round((completedCount / totalModules) * 100);

  const isModuleCompleted = (mId: string) => {
    return user.completedLessons.includes(`python-course_${mId}_quiz`);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.8 },
      colors: ["#ff7a00", "#ffae00", "#ff3b30", "#ffcc00"]
    });
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="flex flex-col gap-6 text-left pb-16">
      
      {/* Course Overall Stats Banner */}
      <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col gap-1.5 text-left">
          <span className="text-[10px] bg-brand-orange/10 border border-brand-orange/20 text-brand-orange font-bold font-mono px-2 py-0.5 rounded-lg select-none w-fit">
            ФЛАГМАНСКИЙ КУРС
          </span>
          <h3 className="text-2xl font-black text-white mt-1">Разработчик Python: от Новичка до Профи</h3>
          <p className="text-gray-400 text-xs max-w-xl leading-relaxed">
            Пройдите 15 интерактивных модулей, выполните практические задачи, создайте консольные проекты и заберите свой профессиональный сертификат.
          </p>
        </div>

        {/* Course progress circular/slider representation */}
        <div className="flex items-center gap-6 shrink-0 border-l border-border/40 pl-0 md:pl-6">
          <div className="flex flex-col gap-1 text-left font-mono">
            <span className="text-xs text-gray-500 font-bold uppercase font-sans">Прогресс курса</span>
            <span className="text-2xl font-black text-brand-orange">{progressPercent}%</span>
            <span className="text-[10px] text-gray-400 font-sans">{completedCount} из 15 модулей сдано</span>
          </div>

          {progressPercent === 100 ? (
            <button
              onClick={() => setShowCertificate(true)}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber text-black font-extrabold text-xs flex items-center gap-1.5 shadow-lg shadow-brand-orange/20 active:scale-95 transition-all"
            >
              <Award className="w-4 h-4 text-black stroke-[2.5]" /> Сертификат
            </button>
          ) : (
            <div className="w-12 h-12 rounded-full border-4 border-zinc-900 border-t-brand-orange flex items-center justify-center font-bold text-[11px] font-mono text-gray-400">
              Lvl {user.level}
            </div>
          )}
        </div>
      </div>

      {/* Main Course Layout grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column sidebar: Modules Tree */}
        <div className="lg:col-span-4 flex flex-col gap-2 rounded-2xl border border-border bg-[#101010] p-4 max-h-[700px] overflow-y-auto">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider px-2 mb-2 block">Программа обучения</span>
          
          <div className="flex flex-col gap-1.5">
            {pythonCourse.map((m) => {
              const active = m.id === activeModuleId;
              const completed = isModuleCompleted(m.id);
              
              // Unlocking logic: first is unlocked, others require previous to be completed
              const index = pythonCourse.findIndex(x => x.id === m.id);
              const skillLevel = user?.skillLevel || "beginner";
              let isLocked = false;
              if (skillLevel === "pro") {
                isLocked = index >= 14 && !isModuleCompleted(pythonCourse[index - 1].id);
              } else if (skillLevel === "intermediate") {
                isLocked = index >= 7 && !isModuleCompleted(pythonCourse[index - 1].id);
              } else {
                isLocked = index > 0 && !isModuleCompleted(pythonCourse[index - 1].id);
              }

              return (
                <button
                  key={m.id}
                  disabled={isLocked}
                  onClick={() => {
                    setActiveModuleId(m.id);
                    setActiveTab("theory");
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm font-semibold transition-all text-left group hover-lift ${
                    active 
                      ? "border-brand-orange/30 bg-brand-orange/5 text-brand-orange glowing-border" 
                      : isLocked
                      ? "border-transparent bg-zinc-950/20 text-zinc-700 cursor-not-allowed"
                      : "border-transparent bg-zinc-950/40 hover:bg-zinc-900/60 text-gray-400 hover:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0 select-none opacity-80">{isLocked ? "🔒" : m.icon}</span>
                    <div className="truncate">
                      <p className="font-bold text-xs truncate">{m.title}</p>
                      <p className="text-[10px] text-gray-500 truncate mt-0.5 font-normal">{m.shortDesc}</p>
                    </div>
                  </div>

                  <div className="shrink-0 ml-2">
                    {completed ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-zinc-800" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-gray-400 transition-colors" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right column sidebar: Lesson Workspace Area */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Tabs navigation block */}
          <div className="flex bg-[#101010] p-1 rounded-xl border border-border shrink-0 self-start">
            <button
              onClick={() => setActiveTab("theory")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "theory" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
              }`}
            >
              <BookOpen className="w-4 h-4" /> 1. Теория
            </button>
            <button
              onClick={() => setActiveTab("simulator")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "simulator" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
              }`}
            >
              <Terminal className="w-4 h-4" /> 2. Симулятор
            </button>
            <button
              onClick={() => setActiveTab("practice")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "practice" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
              }`}
            >
              <Code2 className="w-4 h-4" /> 3. Практика
            </button>
            <button
              onClick={() => setActiveTab("quiz")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "quiz" ? "bg-brand-orange text-black font-extrabold" : "text-gray-400 hover:text-white"
              }`}
            >
              <HelpCircle className="w-4 h-4" /> 4. Тест модуля
            </button>
          </div>

          {/* TAB 1: THEORY TEXT */}
          {activeTab === "theory" && (
            <div className="rounded-2xl border border-border bg-[#101010] p-6 md:p-8 flex flex-col gap-6 text-left relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />

              <h4 className="text-xl font-black text-white flex items-center gap-2">
                {activeModule.title}
              </h4>

              {/* Theory Body */}
              <div className="prose prose-invert text-gray-300 text-sm leading-relaxed flex flex-col gap-4">
                {activeModule.theory.split("\n\n").map((para, i) => {
                  if (para.startsWith("###")) {
                    return <h5 key={i} className="text-base font-bold text-white mt-3 border-b border-border/20 pb-2">{para.replace("###", "").trim()}</h5>;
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
                  if (para.startsWith("**Пример кода:**")) {
                    return <strong key={i} className="text-xs text-brand-orange uppercase tracking-wider block mt-2">{para}</strong>;
                  }
                  // Render Code Blocks inside theory
                  if (para.startsWith("`" + "`" + "`python") || para.startsWith("`" + "`" + "`")) {
                    const blockContent = para.replace(/```(python)?/g, "").trim();
                    return (
                      <pre key={i} className="p-4 bg-zinc-950 border border-border/80 rounded-xl text-xs font-mono text-gray-300 overflow-x-auto">
                        <code>{blockContent}</code>
                      </pre>
                    );
                  }
                  return <p key={i} dangerouslySetInnerHTML={{ __html: formatInlineCode(para) }} />;
                })}
              </div>

              {/* Action advice */}
              <div className="p-4 rounded-xl bg-brand-orange/5 border border-brand-orange/20 text-xs text-gray-300 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                <div>
                  <strong>Как продолжить?</strong> Перейдите на вкладку <strong>«Симулятор»</strong>, чтобы самостоятельно запустить данный код, или переходите в раздел <strong>«Практика»</strong> для решения задач.
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CODE SIMULATOR */}
          {activeTab === "simulator" && (
            <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-6 text-left">
              <div>
                <h4 className="font-bold text-base text-white">Интерактивный симулятор примера</h4>
                <p className="text-gray-400 text-xs mt-1">
                  Ниже загружен код примера из теории. Вы можете редактировать любые значения и тестировать его.
                </p>
              </div>

              {/* Code frame */}
              <div className="h-[250px] border border-border/80 rounded-xl bg-zinc-950 overflow-hidden" translate="no">
                <Editor
                  height="100%"
                  language="python"
                  theme="vs-dark"
                  value={simCode}
                  onChange={(val) => setSimCode(val || "")}
                  options={{
                    fontSize: 13,
                    fontFamily: "Fira Code, Source Code Pro, monospace",
                    minimap: { enabled: false },
                    scrollbar: { vertical: "visible", horizontal: "auto" }
                  }}
                />
              </div>

              {/* Controls */}
              <div className="flex justify-between items-center bg-[#050505]/40 p-4 border border-border rounded-xl">
                <span className="text-xs text-gray-500">Код будет откомпилирован в консоль.</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSimCode(activeModule.codeExample);
                      setSimLogs([]);
                    }}
                    className="px-3 py-2 rounded-xl border border-border bg-zinc-900 text-xs font-bold text-gray-400 hover:text-white transition-all flex items-center gap-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Сбросить
                  </button>
                  <button
                    onClick={handleRunSimulator}
                    disabled={simRunning}
                    className="px-5 py-2 rounded-xl bg-brand-orange text-black font-extrabold text-xs flex items-center gap-1 active:scale-95 transition-all disabled:opacity-50"
                  >
                    {simRunning ? (
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-black" /> Запустить код
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Logs terminal */}
              {simLogs.length > 0 && (
                <div className="rounded-xl border border-border bg-[#050505] p-5 font-mono text-xs text-left" translate="no">
                  <pre className="text-green-400 whitespace-pre-wrap leading-relaxed">
                    {simLogs.join("\n")}
                  </pre>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRACTICE TASKS */}
          {activeTab === "practice" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
              
              {/* Task Sidebar selector */}
              <div className="lg:col-span-4 flex flex-col gap-2 rounded-xl border border-border bg-[#101010] p-4 h-fit">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider px-1">Задачи модуля:</span>
                
                <div className="flex flex-col gap-1.5 mt-1">
                  {activeModule.tasks.map((task) => {
                    const active = task.id === selectedTaskId;
                    const solved = user.completedLessons.includes(`python-course_${activeModule.id}_${task.id}`);
                    return (
                      <button
                        key={task.id}
                        onClick={() => handleTaskChange(task.id)}
                        className={`w-full p-2.5 rounded-lg border text-xs font-semibold transition-all text-left flex justify-between items-center ${
                          active 
                            ? "border-brand-orange/40 bg-brand-orange/5 text-brand-orange" 
                            : "border-transparent bg-zinc-950/40 hover:bg-zinc-900 text-gray-400 hover:text-white"
                        }`}
                      >
                        <span className="truncate">{task.title}</span>
                        {solved ? (
                          <Check className="w-3.5 h-3.5 text-green-500 shrink-0 ml-1.5" />
                        ) : (
                          <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                            task.difficulty === "Easy" ? "bg-green-950 text-green-400" : "bg-brand-red/10 text-brand-red"
                          }`}>
                            {task.difficulty}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Mini-Project button */}
                  <button
                    onClick={() => handleTaskChange("project")}
                    className={`w-full p-2.5 rounded-lg border text-xs font-semibold transition-all text-left flex justify-between items-center mt-2 border-dashed ${
                      selectedTaskId === "project" 
                        ? "border-brand-orange/60 bg-brand-orange/10 text-brand-orange" 
                        : "border-border bg-zinc-950/20 text-gray-400 hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-1.5">👑 Проект: {activeModule.projectTitle}</span>
                    {user.completedLessons.includes(`python-course_${activeModule.id}_project`) && (
                      <Check className="w-3.5 h-3.5 text-green-500 shrink-0" />
                    )}
                  </button>
                </div>
              </div>

              {/* Task workspace: editor and tester */}
              <div className="lg:col-span-8 flex flex-col gap-4">
                
                {/* Description card */}
                <div className="rounded-xl border border-border bg-[#101010] p-5">
                  <h5 className="font-bold text-sm text-white">
                    {selectedTaskId === "project" ? activeModule.projectTitle : (activeModule.tasks.find(t => t.id === selectedTaskId)?.title || "Задание")}
                  </h5>
                  <p className="text-gray-400 text-xs mt-2 leading-relaxed whitespace-pre-wrap">
                    {selectedTaskId === "project" ? activeModule.projectDescription : (activeModule.tasks.find(t => t.id === selectedTaskId)?.description || "")}
                  </p>
                </div>

                {/* Monaco Workspace */}
                <div className="h-[250px] border border-border/80 rounded-xl bg-zinc-950 overflow-hidden" translate="no">
                  <Editor
                    height="100%"
                    language="python"
                    theme="vs-dark"
                    value={taskCode}
                    onChange={(val) => setTaskCode(val || "")}
                    options={{
                      fontSize: 13,
                      fontFamily: "Fira Code, Source Code Pro, monospace",
                      minimap: { enabled: false },
                      scrollbar: { vertical: "visible", horizontal: "auto" }
                    }}
                  />
                </div>

                {/* Run / Verify section */}
                <div className="rounded-xl border border-border bg-[#101010] p-4 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">Запустите проверку тестов.</span>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={handleRunTaskTests}
                        disabled={taskTesting}
                        className="px-4 py-2 rounded-xl bg-zinc-900 border border-border text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1"
                      >
                        {taskTesting ? (
                          <div className="w-3.5 h-3.5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-gray-400" /> Тестировать
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSubmitTask}
                        disabled={!taskCompleted}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber text-black font-extrabold text-xs active:scale-95 transition-all disabled:opacity-40"
                      >
                        Сдать решение
                      </button>
                    </div>
                  </div>

                  {/* Feedback logs */}
                  {taskError && (
                    <div className="p-3 bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs font-mono rounded-lg">
                      {taskError}
                    </div>
                  )}

                  {taskFeedback.length > 0 && (
                    <div className="flex flex-col gap-1.5 p-3.5 rounded-xl border border-border/80 bg-zinc-950 font-mono text-[11px]">
                      {taskFeedback.map((f, i) => (
                        <div key={i} className={f.passed ? "text-green-400 flex items-center gap-1.5" : "text-brand-red flex items-center gap-1.5"}>
                          {f.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-green-400" /> : <X className="w-3.5 h-3.5 text-brand-red" />}
                          <span>{f.details}</span>
                        </div>
                      ))}
                      
                      {taskCompleted && (
                        <div className="text-green-400 text-xs font-bold font-sans mt-2 flex items-center gap-1 border-t border-green-500/10 pt-2">
                          🎉 Все тесты пройдены! Нажмите «Сдать решение» для зачета.
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {/* TAB 4: MODULE FINAL QUIZ */}
          {activeTab === "quiz" && (
            <div className="rounded-2xl border border-border bg-[#101010] p-6 md:p-8 flex flex-col gap-6 text-left">
              <div className="flex items-center gap-2 border-b border-border/40 pb-3">
                <HelpCircle className="w-5 h-5 text-brand-orange" />
                <h4 className="font-bold text-sm text-white uppercase tracking-wider">Финальный тест модуля</h4>
              </div>

              <p className="text-sm font-bold text-white leading-snug">
                {activeModule.quiz.question}
              </p>

              {/* Options */}
              <div className="flex flex-col gap-2.5">
                {activeModule.quiz.options.map((opt, idx) => {
                  const isSelected = selectedQuizOption === idx;
                  const showCorrect = quizSubmitted && idx === activeModule.quiz.correctAnswer;
                  const showWrong = quizSubmitted && isSelected && !quizIsCorrect;

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={quizSubmitted}
                      onClick={() => setSelectedQuizOption(idx)}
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

              {/* Control Submit */}
              {!quizSubmitted ? (
                <button
                  type="button"
                  disabled={selectedQuizOption === null}
                  onClick={handleQuizVerify}
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-98 transition-all disabled:opacity-40"
                >
                  Завершить модуль
                </button>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className={`p-4 rounded-xl border text-xs leading-relaxed ${
                    quizIsCorrect ? "border-green-500/20 bg-green-950/10 text-gray-300" : "border-brand-red/20 bg-brand-red/5 text-gray-300"
                  }`}>
                    <strong className={quizIsCorrect ? "text-green-400 block mb-1" : "text-brand-red block mb-1"}>
                      {quizIsCorrect ? "🎉 Верно! Вы завершили модуль!" : "❌ Ошибка!"}
                    </strong>
                    {activeModule.quiz.explanation}
                  </div>

                  {!quizIsCorrect && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedQuizOption(null);
                        setQuizSubmitted(false);
                      }}
                      className="py-2.5 rounded-xl text-xs font-bold text-gray-400 border border-border bg-[#050505] hover:bg-white/5 active:scale-95 transition-all text-center"
                    >
                      Пересдать тест
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

      </div>

      {/* CERTIFICATE DISPLAY MODAL OVERLAY */}
      <AnimatePresence>
        {showCertificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md print:bg-white print:p-0">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-3xl bg-[#101010] border-2 border-brand-orange rounded-3xl p-8 md:p-12 text-center shadow-2xl relative print:border-none print:bg-white print:text-black print:rounded-none"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowCertificate(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white text-lg font-bold w-8 h-8 rounded-full border border-border/40 bg-[#050505]/40 flex items-center justify-center transition-colors print:hidden"
              >
                ✕
              </button>

              <div className="flex flex-col gap-6 border-4 border-double border-brand-orange/30 p-8 rounded-2xl print:border-black/40">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center mx-auto shadow-lg shadow-brand-orange/20 select-none">
                  <Award className="w-10 h-10 text-black stroke-[2.5]" />
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-xs text-brand-orange font-bold uppercase tracking-widest font-mono">
                    СЕРТИФИКАТ ОБ УСПЕШНОМ ОКОНЧАНИИ КУРСА
                  </span>
                  <h2 className="text-3xl font-black text-white mt-2 print:text-black">
                    Python Developer Certificate
                  </h2>
                </div>

                <p className="text-gray-400 text-sm leading-relaxed max-w-lg mx-auto print:text-zinc-700">
                  Настоящий сертификат выдан студенту платформы CodeArena, подтверждая успешное прохождение всех 15 модулей практической программы обучения языку Python.
                </p>

                {/* Recipient details */}
                <div className="my-4">
                  <span className="text-xs text-gray-500 uppercase block tracking-wider font-bold">Награждается</span>
                  <strong className="text-2xl font-black text-brand-orange font-mono underline underline-offset-8 mt-1 block">
                    {user.name}
                  </strong>
                </div>

                {/* Footer certifications info */}
                <div className="flex justify-between items-center text-xs text-gray-500 font-mono mt-8 border-t border-border/40 pt-6 print:border-black/20">
                  <div className="text-left">
                    <p>ЛИЦЕНЗИЯ: CODA-PY-984A</p>
                    <p>ДАТА: {new Date().toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-sans font-bold text-brand-orange">CodeArena Academy</p>
                    <p>ПОДПИСЬ: ИИ-МЕНТОР 🤖</p>
                  </div>
                </div>
              </div>

              {/* Print action buttons */}
              <div className="flex gap-4 justify-center mt-8 print:hidden">
                <button
                  onClick={handlePrintCertificate}
                  className="px-6 py-3 rounded-xl bg-zinc-900 border border-border font-bold text-xs text-white hover:text-brand-orange transition-all flex items-center gap-1.5"
                >
                  <Printer className="w-4 h-4" /> Распечатать / PDF
                </button>
                <button
                  onClick={() => setShowCertificate(false)}
                  className="px-6 py-3 rounded-xl bg-brand-orange font-bold text-xs text-black active:scale-95 transition-all"
                >
                  Закрыть
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

// Quick helper to format code quotes inline
function formatInlineCode(text: string): string {
  return text.replace(/`([^`]+)`/g, '<code class="bg-zinc-950 border border-border/80 text-brand-orange text-xs font-semibold px-1.5 py-0.5 rounded font-mono">$1</code>');
}
