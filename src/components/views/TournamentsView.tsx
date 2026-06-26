"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Swords, Clock, Award, Users, Check, Flame, Trophy } from "lucide-react";

export const TournamentsView: React.FC = () => {
  const { user, registerContest } = useApp();

  const contestId = "weekly-showdown-12";
  const isRegistered = user.registeredContests.includes(contestId);

  // Countdown timer logic
  const [timeLeft, setTimeLeft] = useState({ days: 2, hours: 14, minutes: 35, seconds: 12 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else if (prev.days > 0) {
          return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        } else {
          clearInterval(timer);
          return prev;
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleRegister = () => {
    registerContest(contestId);
  };

  const participants = [
    { name: "Nikita Dev", avatar: "🐲", xp: 32450 },
    { name: "Sarah Lee", avatar: "🦄", xp: 25410 },
    { name: "Guillaume", avatar: "🇫🇷", xp: 28120 },
    { name: "CodeGod", avatar: "🤖", xp: 22100 },
  ];

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Intro */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Активные турниры</h3>
        <p className="text-gray-400 text-sm mt-1">
          Участвуйте в алгоритмических дуэлях в реальном времени. Пишите точный код как можно быстрее, чтобы выиграть крупные призы XP.
        </p>
      </div>

      {/* Main Banner */}
      <div className="rounded-2xl border border-border bg-[#101010] p-6 md:p-8 relative overflow-hidden flex flex-col justify-between group hover:border-brand-orange/20 transition-all duration-500">
        <div className="absolute top-0 right-0 w-[30%] h-[30%] bg-brand-red/5 rounded-full blur-[80px]" />
        
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap justify-between items-center gap-4">
            <span className="text-xs font-bold text-brand-red bg-brand-red/5 border border-brand-red/20 px-2.5 py-1 rounded-lg flex items-center gap-1.5 uppercase tracking-wider">
              <Swords className="w-3.5 h-3.5 text-brand-red" /> Арена в реальном времени
            </span>
            <span className="text-xs font-bold text-gray-500 font-mono flex items-center gap-1">
              Участники: <strong className="text-white font-semibold font-mono">1 425 зарегистрировано</strong>
            </span>
          </div>

          <div>
            <h4 className="text-2xl font-extrabold text-white">
              Еженедельный поединок Code Arena #12
            </h4>
            <p className="text-gray-400 text-sm mt-2 leading-relaxed max-w-2xl">
              Решите 4 алгоритмические задачи (2 легкие, 1 среднюю, 1 сложную) менее чем за 2 часа. Штрафные очки начисляются за каждую неверную отправку кода. Подготовьте свое рабочее пространство!
            </p>
          </div>

          {/* Countdown Clock */}
          <div className="grid grid-cols-4 gap-4 max-w-sm">
            <div className="bg-[#050505] border border-border rounded-xl p-3 text-center">
              <span className="text-2xl font-black text-brand-orange font-mono block">
                {String(timeLeft.days).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-mono">Дней</span>
            </div>

            <div className="bg-[#050505] border border-border rounded-xl p-3 text-center">
              <span className="text-2xl font-black text-brand-orange font-mono block">
                {String(timeLeft.hours).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-mono">Часов</span>
            </div>

            <div className="bg-[#050505] border border-border rounded-xl p-3 text-center">
              <span className="text-2xl font-black text-brand-orange font-mono block">
                {String(timeLeft.minutes).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-mono">Минут</span>
            </div>

            <div className="bg-[#050505] border border-border rounded-xl p-3 text-center">
              <span className="text-2xl font-black text-brand-orange font-mono block">
                {String(timeLeft.seconds).padStart(2, "0")}
              </span>
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-mono">Секунд</span>
            </div>
          </div>
        </div>

        <div className="border-t border-border/40 mt-8 pt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="text-left font-mono">
              <span className="text-xs text-gray-500 block uppercase tracking-wider">Призовой фонд</span>
              <strong className="text-brand-orange text-lg font-black flex items-center gap-1">
                <Trophy className="w-5 h-5 text-brand-orange" /> 5 000 XP + Редкая иконка
              </strong>
            </div>

            <div className="text-left font-mono">
              <span className="text-xs text-gray-500 block uppercase tracking-wider">Длительность</span>
              <strong className="text-white text-base font-bold">120 минут</strong>
            </div>
          </div>

          {isRegistered ? (
            <div className="px-6 py-3 rounded-xl border border-green-500/20 bg-green-500/5 text-green-400 font-bold text-sm flex items-center justify-center gap-2">
              <Check className="w-4 h-4 stroke-[3]" /> Вы зарегистрированы
            </div>
          ) : (
            <button 
              onClick={handleRegister}
              className="px-6 py-3 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 active:scale-95 transition-all flex items-center justify-center gap-1.5"
            >
              Зарегистрироваться на турнир <Check className="w-4 h-4 text-black stroke-[3]" />
            </button>
          )}
        </div>
      </div>

      {/* Mini-table of opponents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Enrolled Challengers list */}
        <div className="lg:col-span-8 rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
          <h4 className="font-bold text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-brand-orange" /> Зарегистрированные соперники
          </h4>

          <div className="flex flex-col gap-2">
            {participants.map((p, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-[#050505]/40 border border-border/60 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-full bg-zinc-900 border border-border flex items-center justify-center text-xs text-gray-500 font-mono font-bold">
                    #{idx + 1}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-[#101010] border border-border flex items-center justify-center text-base select-none overflow-hidden">
                    {p.avatar && (p.avatar.startsWith("data:") || p.avatar.length > 4) ? (
                      <img src={p.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      p.avatar
                    )}
                  </div>
                  <span className="text-sm font-bold text-white">{p.name}</span>
                </div>
                <span className="text-xs text-brand-orange font-bold font-mono">Уровень {Math.ceil(p.xp / 1000)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rules & Warnings info */}
        <div className="lg:col-span-4 rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
          <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider">
            Правила турнира
          </h4>
          <ul className="text-xs text-gray-400 flex flex-col gap-2.5 text-left list-disc pl-4">
            <li>Любые переключения вкладок во время выполнения кода вызовут предупреждения.</li>
            <li>Копирование решений запрещено (работает система обнаружения плагиата).</li>
            <li>Баллы за решение определяются как: точность тестов + скорость решения.</li>
            <li>Используйте комментарии к коду, чтобы получить бонусные множители рейтинга разработчика.</li>
          </ul>
        </div>

      </div>
    </div>
  );
};
