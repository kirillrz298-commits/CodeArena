"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { ParticleBackground } from "./ParticleBackground";
import { 
  Code2, 
  Terminal, 
  Award, 
  Zap, 
  Bot, 
  Globe2, 
  ArrowRight, 
  CheckCircle2, 
  Star, 
  Users, 
  Check, 
  Cpu
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const GithubIcon = (props: React.SVGProps<SVGSVGElement>) => (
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
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export const LandingPage: React.FC = () => {
  const { login, register, setActiveTab } = useApp();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authRepeatPassword, setAuthRepeatPassword] = useState("");
  const [authFirstName, setAuthFirstName] = useState("");
  const [authLastName, setAuthLastName] = useState("");
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authError, setAuthError] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authSkillLevel, setAuthSkillLevel] = useState<"beginner" | "intermediate" | "pro">("beginner");
  const [typedCode, setTypedCode] = useState("");
  const [typingStep, setTypingStep] = useState(0);
  const [editorStatus, setEditorStatus] = useState("idle"); // idle, running, success
  
  const codeSnippet = `// CodeArena Live Compiler v2.4
function solve(numbers, target) {
  const map = new Map();
  
  for(let i = 0; i < numbers.length; i++) {
    const diff = target - numbers[i];
    if (map.has(diff)) {
      return [map.get(diff), i];
    }
    map.set(numbers[i], i);
  }
  return [];
}

// Running Tests...
console.log(solve([2, 7, 11, 15], 9));`;

  // Typing animation for 3D Editor in Hero
  useEffect(() => {
    let charIndex = 0;
    const interval = setInterval(() => {
      if (charIndex < codeSnippet.length) {
        setTypedCode(codeSnippet.substring(0, charIndex + 1));
        charIndex++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setEditorStatus("running");
          setTimeout(() => {
            setEditorStatus("success");
          }, 1500);
        }, 1000);
      }
    }, 25);
    return () => clearInterval(interval);
  }, []);

  const handleStartCoding = () => {
    setShowAuthModal(true);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setIsAuthLoading(true);

    if (authMode === "register") {
      if (authPassword !== authRepeatPassword) {
        setAuthError("Пароли не совпадают.");
        setIsAuthLoading(false);
        return;
      }
      const res = await register(authEmail, authPassword, authFirstName, authLastName || undefined, authSkillLevel);
      setIsAuthLoading(false);
      if (res.success) {
        setShowAuthModal(false);
        setActiveTab("dashboard");
      } else {
        setAuthError(res.error || "Ошибка при регистрации.");
      }
    } else {
      const res = await login(authEmail, authPassword);
      setIsAuthLoading(false);
      if (res.success) {
        setShowAuthModal(false);
        setActiveTab("dashboard");
      } else {
        setAuthError(res.error || "Неверный логин или пароль.");
      }
    }
  };

  const mockSocialLogin = async (platform: string) => {
    setAuthError("");
    setIsAuthLoading(true);
    const email = `${platform.toLowerCase()}user@codearena.dev`;
    const password = "dummy_password_social";
    
    let res = await login(email, password);
    if (!res.success) {
      res = await register(email, password, `${platform} Dev`);
    }
    setIsAuthLoading(false);
    if (res.success) {
      setShowAuthModal(false);
      setActiveTab("dashboard");
    } else {
      setAuthError(res.error || "Social authentication failed.");
    }
  };

  // Stats counting numbers
  const [stats, setStats] = useState({ users: 0, problems: 0, rate: 0, solutions: 0 });
  useEffect(() => {
    const duration = 2000;
    const steps = 50;
    const intervalTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setStats({
        users: Math.min(Math.floor((150000 / steps) * step), 150000),
        problems: Math.min(Math.floor((4000 / steps) * step), 4000),
        rate: Math.min(Math.floor((98 / steps) * step), 98),
        solutions: Math.min(Math.floor((1000000 / steps) * step), 1000000),
      });

      if (step >= steps) {
        clearInterval(timer);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050505] text-white overflow-hidden bg-dots flex flex-col justify-between">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-orange/10 blur-[120px] pointer-events-none flowing-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-brand-amber/10 blur-[120px] pointer-events-none flowing-glow [animation-delay:2s]" />
      <div className="absolute top-[40%] right-[20%] w-[30%] h-[30%] rounded-full bg-brand-red/5 blur-[150px] pointer-events-none flowing-glow [animation-delay:4s]" />

      <ParticleBackground />

      {/* Header / Navbar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-border/40 bg-[#050505]/40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center shadow-lg shadow-brand-orange/20">
            <Code2 className="w-6 h-6 text-black stroke-[2.5]" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-white to-gray-500 bg-clip-text text-transparent text-glow-orange" translate="no">
            Code<span className="text-brand-orange">Arena</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-gray-400 font-medium">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
          <a href="#stats" className="hover:text-white transition-colors">Statistics</a>
          <a href="#reviews" className="hover:text-white transition-colors">Reviews</a>
        </div>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => { setAuthMode("login"); setShowAuthModal(true); }}
            className="px-4 py-2 text-sm font-semibold text-gray-400 hover:text-white transition-colors"
          >
            Войти
          </button>
          <button 
            onClick={handleStartCoding}
            className="relative group px-5 py-2.5 rounded-xl text-sm font-semibold text-black bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 transition-all shadow-lg shadow-brand-orange/20 active:scale-95 overflow-hidden glowing-border"
          >
            <span className="relative z-10 flex items-center gap-1.5 font-bold">
              Начать кодить <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </span>
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-16 md:pt-24 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 flex flex-col gap-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-orange/20 bg-brand-orange/5 text-brand-orange text-xs font-semibold w-fit animate-pulse-slow">
            <Zap className="w-3.5 h-3.5 fill-brand-orange" /> Next-gen Gamified Coding Platform
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
            Станьте <br/>
            <span className="text-gradient text-glow-orange">лучшим кодером.</span>
          </h1>

          <div className="flex flex-col gap-2.5 text-base md:text-lg text-gray-400 border-l-2 border-brand-orange/30 pl-4 py-1">
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-brand-orange stroke-[3]" /> Решайте реальные задачи по программированию.</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-brand-orange stroke-[3]" /> Учитесь на практике с помощью интерактивных курсов.</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-brand-orange stroke-[3]" /> Соревнуйтесь с разработчиками со всего мира.</p>
            <p className="flex items-center gap-2"><Check className="w-4 h-4 text-brand-orange stroke-[3]" /> Повышайте уровень навыков и открывайте достижения.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mt-4">
            <button 
              onClick={handleStartCoding}
              className="px-8 py-4 rounded-xl text-base font-bold text-black bg-gradient-to-r from-brand-orange via-brand-amber to-brand-yellow hover:shadow-xl hover:shadow-brand-orange/30 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              Начать бесплатно <ArrowRight className="w-5 h-5" />
            </button>
            <a 
              href="#features"
              className="px-8 py-4 rounded-xl text-base font-semibold text-gray-300 border border-border/80 hover:bg-white/5 active:scale-98 transition-all flex items-center justify-center"
            >
              Обзор возможностей
            </a>
          </div>
        </div>

        {/* 3D Code Editor Mockup */}
        <div className="lg:col-span-6 flex justify-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="w-full max-w-xl aspect-[1.4] rounded-2xl border border-border bg-[#101010]/80 backdrop-blur-xl shadow-2xl relative overflow-hidden flex flex-col justify-between group hover:border-brand-orange/30 transition-all duration-500 animate-float"
          >
            {/* Header controls */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-[#050505]/60">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-brand-red/80" />
                <span className="w-3 h-3 rounded-full bg-brand-amber/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
                <span className="ml-3 text-xs text-gray-500 font-mono flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-brand-orange" /> challenge_two_sum.js
                </span>
              </div>
              <div className="text-xs bg-[#101010] border border-border px-2 py-0.5 rounded text-brand-orange font-mono">
                JavaScript
              </div>
            </div>

            {/* Code Body */}
            <div className="flex-1 p-5 font-mono text-sm overflow-hidden text-left relative">
              <pre className="text-gray-400 whitespace-pre-wrap leading-relaxed select-none">
                {typedCode}
                <span className="animate-pulse w-2 h-4 inline-block bg-brand-orange ml-0.5" />
              </pre>

              {/* Success Banner */}
              <AnimatePresence>
                {editorStatus === "running" && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-4 left-4 right-4 bg-[#101010] border border-brand-orange/30 rounded-xl p-3 flex items-center gap-3 shadow-2xl"
                  >
                    <div className="w-5 h-5 rounded-full border-2 border-brand-orange border-t-transparent animate-spin" />
                    <span className="text-xs text-gray-300">Компиляция и запуск 3 юнит-тестов...</span>
                  </motion.div>
                )}

                {editorStatus === "success" && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute bottom-4 left-4 right-4 bg-green-950/40 border border-green-500/40 rounded-xl p-3 flex items-center justify-between shadow-2xl backdrop-blur"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-green-400">Все тесты пройдены!</p>
                        <p className="text-[10px] text-gray-400">Время: 12мс | Память: 4.2МБ</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-brand-orange font-mono">+150 XP</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 border-t border-border/40">
        <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col gap-3">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Создано для <span className="text-gradient">совершенства</span>
          </h2>
          <p className="text-gray-400 text-base md:text-lg">
            Попробуйте задачи по кодингу, построенные на профессиональных технологиях, игровых механиках и мгновенном выполнении.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-orange/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center text-brand-orange">
              <Code2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Решайте реальные задачи</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Решайте отобранные задачи, аналогичные вопросам на реальных собеседованиях, проектированию систем и структурам данных.
            </p>
          </div>

          {/* Card 2 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-amber/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-amber/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-amber/10 border border-brand-amber/20 flex items-center justify-center text-brand-amber">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Мгновенный запуск кода</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Запускайте и тестируйте свои алгоритмы мгновенно на нескольких языках с помощью нашего изолированного движка.
            </p>
          </div>

          {/* Card 3 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-red/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-red/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-red/10 border border-brand-red/20 flex items-center justify-center text-brand-red">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Получайте XP и уровень</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Зарабатывайте XP за каждое успешное решение. Повышайте уровень разработчика, поднимайтесь в рейтинге и демонстрируйте прогресс.
            </p>
          </div>

          {/* Card 4 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-yellow/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-yellow/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-yellow/10 border border-brand-yellow/20 flex items-center justify-center text-brand-yellow">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Ежедневные задачи</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Решайте ежедневные задачи, чтобы сохранять ударный режим и получать бонусные множители XP.
            </p>
          </div>

          {/* Card 5 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-orange/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center text-brand-orange">
              <Bot className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Помощь AI Ментора</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
               Застряли? Наш AI Ментор проанализирует ваш код и даст концептуальные подсказки, не раскрывая готового решения.
            </p>
          </div>

          {/* Card 6 */}
          <div className="group rounded-2xl border border-border bg-[#101010] p-8 flex flex-col gap-4 text-left hover:border-brand-amber/30 hover:scale-[1.02] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-amber/5 rounded-full blur-2xl pointer-events-none" />
            <div className="w-12 h-12 rounded-xl bg-brand-amber/10 border border-brand-amber/20 flex items-center justify-center text-brand-amber">
              <Globe2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold">Глобальные лидеры</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Сравнивайте свою статистику, скорость и точность с профессиональными разработчиками со всего мира.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works / Workflow */}
      <section id="workflow" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 border-t border-border/40 text-center">
        <div className="max-w-2xl mx-auto mb-16 flex flex-col gap-3">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Ваш путь к <span className="text-gradient">мастерству</span>
          </h2>
          <p className="text-gray-400">
            Плавный цикл обучения, разработанный для того, чтобы вы оставались сосредоточенными и развивались.
          </p>
        </div>

        <div className="relative flex flex-wrap justify-center items-center gap-10 md:gap-4 max-w-5xl mx-auto">
          {/* Steps */}
          {[
            { step: "1", title: "Регистрация", desc: "Создайте аккаунт в один клик" },
            { step: "2", title: "Выбор языка", desc: "Выберите Python, JS, C++ или Java" },
            { step: "3", title: "Решение задач", desc: "Пишите код и проходите юнит-тесты" },
            { step: "4", title: "Получение XP", desc: "Накапливайте очки опыта" },
            { step: "5", title: "Открытие достижений", desc: "Получайте красивые коллекционные значки" },
            { step: "6", title: "Соревнование", desc: "Поднимайтесь в таблице лидеров" },
          ].map((item, idx) => (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center gap-3 w-40 text-center relative group">
                <div className="w-14 h-14 rounded-full border border-border bg-[#101010] flex items-center justify-center text-lg font-extrabold text-brand-orange shadow-lg shadow-brand-orange/5 group-hover:border-brand-orange group-hover:scale-110 transition-all duration-300">
                  {item.step}
                </div>
                <h4 className="font-bold mt-2 text-white text-sm">{item.title}</h4>
                <p className="text-xs text-gray-500 leading-normal">{item.desc}</p>
              </div>
              {idx < 5 && (
                <div className="hidden lg:block text-gray-700 font-bold text-xl animate-pulse-slow">
                  →
                </div>
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* Statistics */}
      <section id="stats" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 border-t border-border/40 bg-card/20 backdrop-blur-sm rounded-3xl my-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
          <div className="flex flex-col gap-2">
            <span className="text-4xl md:text-6xl font-black text-brand-orange font-mono">
              {stats.users.toLocaleString()}+
            </span>
            <span className="text-gray-400 text-sm md:text-base font-medium">Активных пользователей</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-4xl md:text-6xl font-black text-brand-amber font-mono">
              {stats.problems.toLocaleString()}+
            </span>
            <span className="text-gray-400 text-sm md:text-base font-medium">Задач онлайн</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-4xl md:text-6xl font-black text-brand-yellow font-mono">
              {stats.rate}%
            </span>
            <span className="text-gray-400 text-sm md:text-base font-medium">Успешных решений</span>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-4xl md:text-6xl font-black text-brand-red font-mono">
              1M+
            </span>
            <span className="text-gray-400 text-sm md:text-base font-medium">Решений отправлено</span>
          </div>
        </div>
      </section>

      {/* Testimonials / Reviews */}
      <section id="reviews" className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 border-t border-border/40">
        <div className="text-center max-w-2xl mx-auto mb-16 flex flex-col gap-3">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            Любимо <span className="text-gradient">разработчиками</span>
          </h2>
          <p className="text-gray-400">
            Отзывы программистов, которые улучшили свои навыки и выработали привычку кодить каждый день.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Review 1 */}
          <div className="border border-border bg-[#101010] p-6 rounded-2xl flex flex-col gap-4 text-left hover:border-brand-orange/20 transition-all duration-300">
            <div className="flex items-center gap-1 text-brand-orange">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-brand-orange" />)}
            </div>
            <p className="text-gray-300 text-sm italic leading-relaxed">
              &ldquo;Игровая механика реально затягивает. На обычных платформах мне было трудно решать даже по одной задаче в день, но шкала уровней и ачивки здесь просто покорили меня. Поднялся до 14 уровня за месяц!&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center font-bold text-sm text-brand-orange border border-brand-orange/20">
                JD
              </div>
              <div>
                <h5 className="font-bold text-sm text-white">Джон Доу</h5>
                <span className="text-[11px] text-gray-500">Инженер-программист @ Stripe</span>
              </div>
            </div>
          </div>

          {/* Review 2 */}
          <div className="border border-border bg-[#101010] p-6 rounded-2xl flex flex-col gap-4 text-left hover:border-brand-amber/20 transition-all duration-300">
            <div className="flex items-center gap-1 text-brand-amber">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-brand-amber" />)}
            </div>
            <p className="text-gray-300 text-sm italic leading-relaxed">
              &ldquo;AI Ментор — это нечто. Вместо того чтобы просто показать решение при ошибке, он указывает на логическую нестыковку в моем рекурсивном шаге. Очень рекомендую для подготовки!&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-amber/10 flex items-center justify-center font-bold text-sm text-brand-amber border border-brand-amber/20">
                SC
              </div>
              <div>
                <h5 className="font-bold text-sm text-white">Сара Коннор</h5>
                <span className="text-[11px] text-gray-500">Руководитель Frontend @ Vercel</span>
              </div>
            </div>
          </div>

          {/* Review 3 */}
          <div className="border border-border bg-[#101010] p-6 rounded-2xl flex flex-col gap-4 text-left hover:border-brand-red/20 transition-all duration-300">
            <div className="flex items-center gap-1 text-brand-red">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-brand-red" />)}
            </div>
            <p className="text-gray-300 text-sm italic leading-relaxed">
              &ldquo;Турниры CodeArena напоминают киберспортивные события. Обратный отсчет в реальном времени, живой дашборд и сравнение с соперниками делают олимпиадное программирование безумно захватывающим!&rdquo;
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-red/10 flex items-center justify-center font-bold text-sm text-brand-red border border-brand-red/20">
                MK
              </div>
              <div>
                <h5 className="font-bold text-sm text-white">Максим Кузнецов</h5>
                <span className="text-[11px] text-gray-500">Спортивный программист</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-6 text-sm text-gray-500 mt-12 bg-[#050505]/40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center">
            <Code2 className="w-4 h-4 text-black stroke-[2.5]" />
          </div>
          <span className="font-bold text-white tracking-tight" translate="no">CodeArena</span>
        </div>

        <p>© 2026 CodeArena Inc. Создано для спортивных программистов со всего мира.</p>

        <div className="flex gap-6 text-gray-400">
          <a href="#" className="hover:text-white transition-colors">Политика конфиденциальности</a>
          <a href="#" className="hover:text-white transition-colors">Условия использования</a>
          <a href="#" className="hover:text-white transition-colors">Контакты</a>
        </div>
      </footer>

      {/* Auth Modal (Login / Register) */}
      <AnimatePresence>
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="w-full max-w-md bg-[#101010] border border-border/80 rounded-2xl overflow-hidden shadow-2xl relative"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white text-lg font-bold w-8 h-8 rounded-full border border-border/40 bg-[#050505]/40 flex items-center justify-center transition-colors"
              >
                ✕
              </button>

              <div className="p-8 flex flex-col gap-6 text-left">
                <div className="flex flex-col gap-1.5 text-center">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center mx-auto shadow-lg shadow-brand-orange/20 mb-2">
                    <Code2 className="w-7 h-7 text-black stroke-[2.5]" />
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight">
                    {authMode === "login" ? "С возвращением" : "Создать аккаунт"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {authMode === "login" ? "Войдите, чтобы продолжить решать задачи" : "Начните использовать CodeArena бесплатно"}
                  </p>
                </div>

                {/* Social logins */}
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => mockSocialLogin("GitHub")}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-[#050505]/40 text-sm font-semibold text-gray-300 hover:bg-white/5 hover:border-gray-700 transition-all active:scale-95"
                  >
                    <GithubIcon className="w-4 h-4 text-white" /> GitHub
                  </button>
                  <button 
                    onClick={() => mockSocialLogin("Google")}
                    className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border bg-[#050505]/40 text-sm font-semibold text-gray-300 hover:bg-white/5 hover:border-gray-700 transition-all active:scale-95"
                  >
                    <Cpu className="w-4 h-4 text-brand-orange" /> Google
                  </button>
                </div>

                <div className="relative flex items-center justify-center text-xs text-gray-600 font-bold uppercase">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
                  <span className="relative px-3 bg-[#101010]">Или продолжите через</span>
                </div>

                 {authError && (
                  <div className="bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs rounded-xl p-3 font-semibold text-center leading-normal">
                    {authError}
                  </div>
                )}

                {/* Email Form */}
                <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
                  {authMode === "register" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-gray-400 font-bold">Имя *</label>
                        <input 
                          type="text" 
                          required 
                          value={authFirstName}
                          onChange={(e) => setAuthFirstName(e.target.value)}
                          placeholder="Иван"
                          className="w-full bg-[#050505] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700" 
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-gray-400 font-bold">Фамилия</label>
                        <input 
                          type="text" 
                          value={authLastName}
                          onChange={(e) => setAuthLastName(e.target.value)}
                          placeholder="Иванов"
                          className="w-full bg-[#050505] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700" 
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs text-gray-400 font-bold">Электронная почта</label>
                    <input 
                       type="email" 
                       required 
                       value={authEmail}
                       onChange={(e) => setAuthEmail(e.target.value)}
                       placeholder="alex@example.com"
                       className="w-full bg-[#050505] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700" 
                     />
                   </div>
 
                   <div className="flex flex-col gap-1.5">
                     <label className="text-xs text-gray-400 font-bold">Пароль</label>
                     <input 
                       type="password" 
                       required 
                       value={authPassword}
                       onChange={(e) => setAuthPassword(e.target.value)}
                       placeholder="••••••••"
                       className="w-full bg-[#050505] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700" 
                     />
                   </div>

                  {authMode === "register" && (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-gray-400 font-bold">Повторите пароль</label>
                        <input 
                          type="password" 
                          required 
                          value={authRepeatPassword}
                          onChange={(e) => setAuthRepeatPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#050505] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700" 
                        />
                      </div>

                      <div className="flex flex-col gap-2 mt-1">
                        <label className="text-xs text-gray-400 font-bold">Ваш уровень Python</label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => setAuthSkillLevel("beginner")}
                            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                              authSkillLevel === "beginner"
                                ? "border-brand-orange bg-brand-orange/10 text-white"
                                : "border-border bg-[#050505] text-gray-400 hover:border-gray-700 hover:text-white"
                            }`}
                          >
                            <span className="text-xs font-bold">Новичок</span>
                            <span className="text-[9px] text-gray-500 mt-1 leading-tight">Всё закрыто</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthSkillLevel("intermediate")}
                            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                              authSkillLevel === "intermediate"
                                ? "border-brand-orange bg-brand-orange/10 text-white"
                                : "border-border bg-[#050505] text-gray-400 hover:border-gray-700 hover:text-white"
                            }`}
                          >
                            <span className="text-xs font-bold">Средний</span>
                            <span className="text-[9px] text-gray-500 mt-1 leading-tight">50% открыто</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAuthSkillLevel("pro")}
                            className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                              authSkillLevel === "pro"
                                ? "border-brand-orange bg-brand-orange/10 text-white"
                                : "border-border bg-[#050505] text-gray-400 hover:border-gray-700 hover:text-white"
                            }`}
                          >
                            <span className="text-xs font-bold">Профи</span>
                            <span className="text-[9px] text-gray-500 mt-1 leading-tight">90% открыто</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  <button 
                    type="submit"
                    disabled={isAuthLoading}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 active:scale-98 transition-all font-bold text-black text-sm mt-2 disabled:opacity-40"
                  >
                    {isAuthLoading ? (
                      <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto" />
                    ) : (
                      authMode === "login" ? "Войти" : "Зарегистрироваться"
                    )}
                  </button>
                </form>

                <div className="text-center text-xs text-gray-500">
                  {authMode === "login" ? (
                    <p>
                      Нет аккаунта?{" "}
                      <button onClick={() => { setAuthMode("register"); setAuthError(""); }} className="text-brand-orange font-bold hover:underline">
                        Зарегистрироваться
                      </button>
                    </p>
                  ) : (
                    <p>
                      Уже есть аккаунт?{" "}
                      <button onClick={() => { setAuthMode("login"); setAuthError(""); }} className="text-brand-orange font-bold hover:underline">
                        Войти
                      </button>
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
