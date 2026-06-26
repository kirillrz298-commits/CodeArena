"use client";

import React, { useMemo } from "react";
import { useApp, mockChallenges, Challenge } from "@/context/AppContext";
import { 
  Flame, 
  Sparkles, 
  Terminal, 
  Compass, 
  Award, 
  Calendar, 
  ChevronRight,
  TrendingUp,
  Clock,
  PieChart as PieIcon,
  CheckCircle2,
  Code
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Cell,
  Pie
} from "recharts";

export const DashboardView: React.FC = () => {
  const { user, setActiveTab, setCurrentChallenge } = useApp();

  // Pick today's daily challenge (e.g. Fizz Buzz or Two Sum)
  const dailyChallenge = useMemo(() => {
    return mockChallenges.find(c => c.id === "fizzbuzz") || mockChallenges[0];
  }, []);

  const handleSolveDaily = () => {
    setCurrentChallenge(dailyChallenge);
    setActiveTab("challenge-detail");
  };

  // Recharts: Weekly XP Progression Data
  const xpChartData = [
    { day: "Пн", xp: 120 },
    { day: "Вт", xp: 280 },
    { day: "Ср", xp: 150 },
    { day: "Чт", xp: 450 },
    { day: "Пт", xp: 300 },
    { day: "Сб", xp: 600 },
    { day: "Вс", xp: user.xp }, // current XP
  ];

  // Recharts: Distribution of Solved Challenges
  const solvedCount = user.solvedChallenges.length;
  
  // Calculate distribution
  const solvedEasy = user.solvedChallenges.filter(id => mockChallenges.find(mc => mc.id === id)?.difficulty === "Easy").length;
  const solvedMedium = user.solvedChallenges.filter(id => mockChallenges.find(mc => mc.id === id)?.difficulty === "Medium").length;
  const solvedHard = user.solvedChallenges.filter(id => mockChallenges.find(mc => mc.id === id)?.difficulty === "Hard").length;

  const distributionData = [
    { name: "Легкие", value: solvedEasy || 1, color: "#10b981" },     // Fallbacks to 1 to show visual preview
    { name: "Средние", value: solvedMedium || 0.5, color: "#ffae00" }, // in charts even if solved is 0
    { name: "Сложные", value: solvedHard || 0.2, color: "#ff3b30" },
  ];

  // Git Heatmap generation: 140 days (20 weeks) grid for visual impact
  const heatmapDays = useMemo(() => {
    const totalDays = 140;
    const days = [];
    const seed = [0, 0, 1, 0, 2, 0, 0, 3, 0, 1, 0, 2, 4, 0, 0, 1];
    
    for (let i = 0; i < totalDays; i++) {
      // Semi-random intensity values based on solved challenges to reflect action
      let intensity = seed[(i + solvedCount) % seed.length];
      if (i > 130 && solvedCount > 0) intensity = 3;
      days.push(intensity);
    }
    return days;
  }, [solvedCount]);

  const levelProgressPercent = Math.min((user.xp / (user.level * 1000)) * 100, 100);

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Welcome Banner */}
      <div className="relative rounded-2xl border border-border bg-gradient-to-r from-card to-card/40 p-6 md:p-8 overflow-hidden">
        {/* Glows */}
        <div className="absolute top-[-50px] right-[-50px] w-64 h-64 bg-brand-orange/10 rounded-full blur-[80px]" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              С возвращением, <span className="text-gradient font-black">{user.name}</span>!
            </h3>
            <p className="text-gray-400 text-sm md:text-base">
              Вы занимаетесь уже <span className="text-brand-orange font-bold font-mono">{user.streak} дн. подряд</span>. Продолжайте кодить для сохранения множителя!
            </p>
          </div>

          <div className="flex items-center gap-4 bg-[#050505]/60 border border-border rounded-2xl p-4 w-full md:w-80 backdrop-blur-sm">
            <div className="w-12 h-12 rounded-xl bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center text-brand-orange">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs font-bold font-mono text-gray-400 mb-1">
                <span>УРОВЕНЬ {user.level}</span>
                <span>{user.xp} / {user.level * 1000} XP</span>
              </div>
              <div className="w-full h-2 bg-[#101010] rounded-full overflow-hidden border border-border">
                <div 
                  className="h-full bg-gradient-to-r from-brand-orange to-brand-amber rounded-full"
                  style={{ width: `${levelProgressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Main widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Today's Daily Challenge & Recharts area chart */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* Daily challenge card */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 relative overflow-hidden flex flex-col justify-between group hover:border-brand-orange/30 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange/5 rounded-full blur-2xl" />
            
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-brand-orange bg-brand-orange/5 border border-brand-orange/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5 uppercase tracking-wider">
                  <Flame className="w-3.5 h-3.5 fill-brand-orange" /> Задача дня
                </span>
                <span className="text-xs font-bold text-gray-500 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-orange" /> Сброс через 4ч 48м
                </span>
              </div>

              <div>
                <h4 className="text-xl font-bold hover:text-brand-orange cursor-pointer transition-colors" onClick={handleSolveDaily}>
                  {dailyChallenge.title === "Fizz Buzz" ? "Физз-Базз (Fizz Buzz)" : dailyChallenge.title === "Two Sum" ? "Две суммы" : dailyChallenge.title}
                </h4>
                <p className="text-gray-400 text-xs mt-1 font-mono">
                  Сложность: <span className="text-brand-orange font-semibold">{dailyChallenge.difficulty === "Easy" ? "Легкая" : dailyChallenge.difficulty === "Medium" ? "Средняя" : dailyChallenge.difficulty === "Hard" ? "Сложная" : dailyChallenge.difficulty}</span> | Награда: <span className="text-brand-orange font-bold">{dailyChallenge.xpReward} XP</span>
                </p>
                <p className="text-gray-400 text-sm mt-3 leading-relaxed line-clamp-2">
                  {dailyChallenge.id === "fizzbuzz" ? "Дано целое число n. Верните строковый массив ответов (индексация с 1), где: answer[i] == \"FizzBuzz\", если i делится на 3 и 5, answer[i] == \"Fizz\", если i делится на 3..." : dailyChallenge.description}
                </p>
              </div>
            </div>

            <div className="flex justify-between items-center border-t border-border mt-5 pt-4">
              <span className="text-xs text-gray-500 font-mono">
                {dailyChallenge.solvedCount.toLocaleString()} решений на этой неделе
              </span>
              <button 
                onClick={handleSolveDaily}
                className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 active:scale-95 transition-all flex items-center gap-1.5"
              >
                Решить задачу <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* XP Progress chart */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 text-left">
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-bold text-lg flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-brand-orange" /> Рост опыта
              </h4>
              <span className="text-xs text-gray-500 font-mono">За последние 7 дней</span>
            </div>
            
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={xpChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="xpGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ff7a00" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#ff7a00" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#555" fontSize={11} tickLine={false} />
                  <YAxis stroke="#555" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#101010", borderColor: "#1d1d1d", borderRadius: 8 }}
                    labelStyle={{ color: "#aaa", fontFamily: "monospace" }}
                    itemStyle={{ color: "#ff7a00", fontWeight: "bold" }}
                  />
                  <Area type="monotone" dataKey="xp" stroke="#ff7a00" strokeWidth={2} fillOpacity={1} fill="url(#xpGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Side: Solved distribution, Streak contribution grid */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          {/* Solved challenge breakdown */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col justify-between h-fit">
            <h4 className="font-bold text-lg flex items-center gap-2 mb-4">
              <PieIcon className="w-5 h-5 text-brand-orange" /> Распределение задач
            </h4>

            <div className="flex items-center justify-center relative py-2">
              <div className="h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={distributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-bold font-mono">{solvedCount}</span>
                <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Решено</span>
              </div>
            </div>

            <div className="flex flex-col gap-2 border-t border-border mt-4 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> Легкие
                </span>
                <span className="font-bold font-mono">{solvedEasy} решено</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded bg-amber-500" /> Средние
                </span>
                <span className="font-bold font-mono">{solvedMedium} решено</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="w-2.5 h-2.5 rounded bg-red-500" /> Сложные
                </span>
                <span className="font-bold font-mono">{solvedHard} решено</span>
              </div>
            </div>
          </div>

          {/* Quick Stats list */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider">
              Последние достижения
            </h4>
            
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold">Решено: 2 легкие задачи</p>
                <p className="text-xs text-gray-500">Разблокирован базовый компилятор</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-brand-orange/10 border border-brand-orange/20 flex items-center justify-center text-brand-orange shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold">Достижение получено</p>
                <p className="text-xs text-gray-500">Значок зарегистрированного аккаунта</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* GitHub Style Heatmap Grid */}
      <div className="rounded-2xl border border-border bg-[#101010] p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-bold text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-brand-orange" /> Календарь активности
          </h4>
          <div className="flex items-center gap-2 text-xs text-gray-500 font-bold font-mono">
            <span>Меньше</span>
            <span className="w-3 h-3 rounded bg-zinc-900 border border-border/40" />
            <span className="w-3 h-3 rounded bg-brand-orange/20 border border-brand-orange/10" />
            <span className="w-3 h-3 rounded bg-brand-orange/50" />
            <span className="w-3 h-3 rounded bg-brand-orange" />
            <span>Больше</span>
          </div>
        </div>

        {/* Heatmap Grid Wrapper */}
        <div className="overflow-x-auto">
          <div className="grid grid-flow-col grid-rows-7 gap-1 min-w-[700px] py-2">
            {heatmapDays.map((val, idx) => {
              let bgClass = "bg-zinc-900 hover:border-brand-orange/50";
              if (val === 1) bgClass = "bg-brand-orange/20 border border-brand-orange/10";
              if (val === 2) bgClass = "bg-brand-orange/40";
              if (val === 3) bgClass = "bg-brand-orange/70 shadow shadow-brand-orange/20";
              if (val === 4) bgClass = "bg-brand-orange shadow shadow-brand-orange/40";
              
              return (
                <div
                  key={idx}
                  title={`Активность: ${val}`}
                  className={`w-3 h-3 rounded-sm transition-all cursor-pointer ${bgClass}`}
                />
              );
            })}
          </div>
        </div>
        <p className="text-[10px] text-gray-500 text-left mt-2 italic">
          Эта панель показывает вашу активность: коммиты, решения задач и прохождение курсов за последние 20 недель.
        </p>
      </div>
    </div>
  );
};
