"use client";

import React, { useMemo } from "react";
import { useApp } from "@/context/AppContext";
import { Award, Lock, CheckCircle2, Star, Sparkles } from "lucide-react";

interface Badge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  icon: string;
  color: string;
  condition: string;
  progressText?: string;
  progressPercent?: number;
}

export const AchievementsView: React.FC = () => {
  const { user } = useApp();

  const achievementsList: Badge[] = useMemo(() => {
    const totalSolved = user.solvedChallenges.length;
    const completedLessons = user.completedLessons.length;
    
    return [
      {
        id: "first_steps",
        title: "Первые шаги",
        description: "Успешно зарегистрируйтесь и подтвердите свой профиль на CodeArena.",
        xpReward: 100,
        icon: "🏁",
        color: "from-blue-500/20 to-indigo-500/20 text-indigo-400 border-indigo-500/30",
        condition: "Регистрация профиля",
      },
      {
        id: "first_solver",
        title: "Воин кода",
        description: "Отправьте и пройдите все юнит-тесты в своей первой задаче.",
        xpReward: 150,
        icon: "⚔️",
        color: "from-brand-orange/20 to-red-500/20 text-brand-orange border-brand-orange/30",
        condition: "Решить 1 задачу",
        progressText: `${Math.min(totalSolved, 1)} / 1 задач`,
        progressPercent: Math.min((totalSolved / 1) * 100, 100),
      },
      {
        id: "five_solver",
        title: "Дай пять",
        description: "Решите 5 задач на алгоритмы или структуры данных в CodeArena.",
        xpReward: 300,
        icon: "✋",
        color: "from-brand-amber/20 to-brand-yellow/20 text-brand-amber border-brand-amber/30",
        condition: "Решить 5 задач",
        progressText: `${Math.min(totalSolved, 5)} / 5 задач`,
        progressPercent: Math.min((totalSolved / 5) * 100, 100),
      },
      {
        id: "python_ninja",
        title: "Ниндзя Python",
        description: "Напишите и выполните решения в компиляторе Python.",
        xpReward: 200,
        icon: "🐍",
        color: "from-emerald-500/20 to-teal-500/20 text-emerald-400 border-emerald-500/30",
        condition: "Решить 2 задачи на Python",
        progressText: "Доступно для файлов Python",
      },
      {
        id: "student_start",
        title: "Старт обучения",
        description: "Пройдите свой первый урок и наберите 100% в проверочном тесте.",
        xpReward: 100,
        icon: "📚",
        color: "from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30",
        condition: "Пройти 1 тест курса",
        progressText: `${Math.min(completedLessons, 1)} / 1 тестов`,
        progressPercent: Math.min((completedLessons / 1) * 100, 100),
      },
      {
        id: "grandmaster",
        title: "Гроссмейстер Ур. 5",
        description: "Повысьте уровень своего профиля до 5, накапливая XP за задачи.",
        xpReward: 1000,
        icon: "👑",
        color: "from-rose-500/20 to-brand-orange/20 text-rose-400 border-rose-500/30",
        condition: "Достичь уровня 5",
        progressText: `Уровень ${user.level} / 5`,
        progressPercent: Math.min((user.level / 5) * 100, 100),
      },
      {
        id: "night_owl",
        title: "Сова",
        description: "Запускайте тесты и решайте задачи после полуночи (с 00:00 до 04:00).",
        xpReward: 250,
        icon: "🦉",
        color: "from-cyan-500/20 to-blue-500/20 text-cyan-400 border-cyan-500/30",
        condition: "Отправка поздно ночью",
      },
      {
        id: "speed_demon",
        title: "Демон скорости",
        description: "Отправьте и решите задачу средней или высокой сложности менее чем за 60 секунд.",
        xpReward: 400,
        icon: "⚡",
        color: "from-yellow-500/20 to-brand-amber/20 text-brand-yellow border-brand-yellow/30",
        condition: "Решить задачу менее чем за 1 мин",
      }
    ];
  }, [user.solvedChallenges, user.completedLessons, user.level]);

  // Separate Unlocked and Locked for count headers
  const unlockedCount = useMemo(() => {
    return achievementsList.filter(ach => user.unlockedAchievements.includes(ach.id)).length;
  }, [achievementsList, user.unlockedAchievements]);

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Intro */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h3 className="text-2xl font-extrabold tracking-tight">Достижения</h3>
          <p className="text-gray-400 text-sm mt-1">
            Выполняйте задания, получайте эксклюзивные значки и собирайте огромные бонусы XP.
          </p>
        </div>

        <div className="bg-[#101010] border border-border px-5 py-3 rounded-2xl text-left shrink-0">
          <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">Разблокировано значков</span>
          <strong className="text-brand-orange font-black text-lg font-mono flex items-center gap-1.5 mt-0.5">
            <Sparkles className="w-5 h-5 text-brand-orange" /> {unlockedCount} / {achievementsList.length}
          </strong>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {achievementsList.map((badge) => {
          const isUnlocked = user.unlockedAchievements.includes(badge.id);

          return (
            <div 
              key={badge.id}
              className={`group rounded-2xl border bg-[#101010] p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                isUnlocked 
                  ? `border-brand-orange/20 shadow-lg shadow-brand-orange/5` 
                  : "border-border opacity-60"
              }`}
            >
              {/* Top Details */}
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl select-none shrink-0 bg-gradient-to-tr border ${
                  isUnlocked 
                    ? badge.color
                    : "from-zinc-900 to-zinc-800 text-gray-500 border-border"
                }`}>
                  {isUnlocked ? badge.icon : <Lock className="w-6 h-6 text-gray-600" />}
                </div>

                <div className="text-left flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className={`font-bold text-base truncate ${isUnlocked ? "text-white" : "text-gray-400"}`}>
                      {badge.title}
                    </h4>
                    {isUnlocked && (
                      <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0 fill-brand-orange/5" />
                    )}
                  </div>
                  <p className="text-gray-400 text-xs mt-1.5 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>

              {/* Progress and reward info */}
              <div className="border-t border-border/40 mt-5 pt-4 flex flex-col gap-3">
                {badge.progressText && !isUnlocked && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[10px] font-bold font-mono text-gray-500">
                      <span>ПРОГРЕСС</span>
                      <span>{badge.progressText}</span>
                    </div>
                    <div className="w-full h-1 bg-[#050505] rounded-full overflow-hidden border border-border/10">
                      <div 
                        className="h-full bg-brand-orange rounded-full"
                        style={{ width: `${badge.progressPercent || 0}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 font-bold uppercase tracking-wider font-mono">Условие:</span>
                  <span className="text-gray-300 font-bold font-mono">{badge.condition}</span>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-500 font-bold uppercase tracking-wider font-mono">XP за достижение:</span>
                  <span className="text-brand-orange font-bold font-mono">+{badge.xpReward} XP</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
