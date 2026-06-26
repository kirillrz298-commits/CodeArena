"use client";

import React, { useState, useMemo } from "react";
import { useApp, mockChallenges, Challenge } from "@/context/AppContext";
import { 
  Search, 
  Check, 
  Terminal, 
  ChevronRight, 
  Filter, 
  SlidersHorizontal,
  Flame,
  Award,
  Sparkles
} from "lucide-react";

export const ChallengesView: React.FC = () => {
  const { user, setCurrentChallenge, setActiveTab } = useApp();
  
  const [search, setSearch] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = [
    { id: "All", label: "Все темы" },
    { id: "Algorithms", label: "Алгоритмы" },
    { id: "Data Structures", label: "Структуры данных" },
    { id: "Strings", label: "Строки" },
    { id: "Math", label: "Математика" },
    { id: "Dynamic Programming", label: "Динамическое программирование" }
  ];

  const difficulties = [
    { id: "All", label: "Все сложности" },
    { id: "Easy", label: "Легкая" },
    { id: "Medium", label: "Средняя" },
    { id: "Hard", label: "Сложная" }
  ];

  const translateCategory = (cat: string) => {
    const found = categories.find(c => c.id === cat);
    return found ? found.label : cat;
  };

  const translateDifficulty = (diff: string) => {
    const found = difficulties.find(d => d.id === diff);
    return found ? found.label : diff;
  };

  const filteredChallenges = useMemo(() => {
    return mockChallenges.filter(c => {
      const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          c.description.toLowerCase().includes(search.toLowerCase());
      const matchDiff = selectedDifficulty === "All" || c.difficulty === selectedDifficulty;
      const matchCat = selectedCategory === "All" || c.category === selectedCategory;

      return matchSearch && matchDiff && matchCat;
    });
  }, [search, selectedDifficulty, selectedCategory]);

  const handleSolve = (challenge: Challenge) => {
    setCurrentChallenge(challenge);
    setActiveTab("challenge-detail");
  };

  const getDifficultyColor = (diff: Challenge["difficulty"]) => {
    switch (diff) {
      case "Easy": return "text-emerald-400 border-emerald-500/20 bg-emerald-500/5";
      case "Medium": return "text-brand-amber border-brand-amber/20 bg-brand-amber/5";
      case "Hard": return "text-brand-red border-brand-red/20 bg-brand-red/5";
      default: return "text-gray-400 border-border bg-white/5";
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Introduction */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Каталог задач</h3>
        <p className="text-gray-400 text-sm mt-1">
          Выберите задачу своего уровня, напишите чистый код и отправьте решение, чтобы заработать XP и подняться в списке лидеров.
        </p>
      </div>

      {/* Control Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Search */}
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-gray-500 absolute left-4 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск задач, ключевых слов..."
            className="w-full bg-[#101010] border border-border rounded-xl pl-11 pr-4 py-3 text-sm focus:border-brand-orange focus:outline-none transition-all placeholder:text-gray-700 text-white"
          />
        </div>

        {/* Difficulty Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="w-full bg-[#101010] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none text-gray-400 transition-all font-semibold"
          >
            {difficulties.map(d => (
              <option key={d.id} value={d.id}>{d.label}</option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-[#101010] border border-border rounded-xl px-4 py-3 text-sm focus:border-brand-orange focus:outline-none text-gray-400 transition-all font-semibold"
          >
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Topics scroll list */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 border ${
              selectedCategory === cat.id
                ? "bg-brand-orange/10 border-brand-orange/30 text-brand-orange"
                : "bg-[#101010] border-border text-gray-400 hover:text-white"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Challenges List */}
      <div className="flex flex-col gap-4">
        {filteredChallenges.length === 0 ? (
          <div className="text-center py-16 border border-border/80 bg-[#101010]/30 rounded-2xl">
            <SlidersHorizontal className="w-8 h-8 text-gray-700 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Нет задач, соответствующих фильтрам.</p>
            <button 
              onClick={() => { setSearch(""); setSelectedDifficulty("All"); setSelectedCategory("All"); }}
              className="text-brand-orange font-bold text-xs mt-2 hover:underline"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          filteredChallenges.map((challenge) => {
            const isSolved = user.solvedChallenges.includes(challenge.id);
            return (
              <div 
                key={challenge.id}
                className={`group rounded-2xl border bg-[#101010] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 hover:border-brand-orange/30 hover:scale-[1.005] ${
                  isSolved ? "border-brand-orange/10 bg-[#101010]/40" : "border-border"
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Solve Status Icon */}
                  <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                    isSolved 
                      ? "bg-brand-orange/10 border-brand-orange/20 text-brand-orange" 
                      : "bg-[#050505] border-border text-gray-700 group-hover:border-brand-orange/30 group-hover:text-brand-orange/50 transition-all"
                  }`}>
                    {isSolved ? (
                      <Check className="w-5 h-5 stroke-[2.5]" />
                    ) : (
                      <Terminal className="w-5 h-5" />
                    )}
                  </div>

                  <div className="text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-base text-white group-hover:text-brand-orange transition-colors">
                        {challenge.title === "Two Sum" ? "Две суммы" : challenge.title === "Fizz Buzz" ? "Физз-Базз (Fizz Buzz)" : challenge.title === "Reverse String" ? "Переворот строки" : challenge.title === "Valid Parentheses" ? "Правильные скобки" : challenge.title === "Longest Substring Without Repeating Characters" ? "Наибольшая подстрока без повторяющихся символов" : challenge.title === "LRU Cache" ? "LRU-кэш" : challenge.title}
                      </h4>
                      <span className="text-[10px] bg-[#050505] text-gray-500 border border-border px-2 py-0.5 rounded font-bold font-mono">
                        {translateCategory(challenge.category)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1 font-mono">
                      <span className={`px-2 py-0.5 rounded-lg border font-bold text-[10px] ${getDifficultyColor(challenge.difficulty)}`}>
                        {translateDifficulty(challenge.difficulty)}
                      </span>
                      <span>•</span>
                      <span>Решаемость: <strong className="text-gray-300 font-semibold">{challenge.successRate}%</strong></span>
                      <span>•</span>
                      <span>Решений: <strong className="text-gray-300 font-semibold">{challenge.solvedCount.toLocaleString()}</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-6 border-t md:border-t-0 border-border/40 pt-3 md:pt-0">
                  <div className="flex flex-col text-left md:text-right font-mono">
                    <span className="text-brand-orange font-bold text-sm">+{challenge.xpReward} XP</span>
                    <span className="text-[10px] text-gray-600">Награда</span>
                  </div>
                  <button
                    onClick={() => handleSolve(challenge)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      isSolved 
                        ? "bg-[#050505] border border-border text-gray-400 hover:border-brand-orange/30 hover:text-white" 
                        : "bg-gradient-to-r from-brand-orange to-brand-amber text-black hover:opacity-95 active:scale-95 shadow-lg shadow-brand-orange/5"
                    }`}
                  >
                    {isSolved ? "Решить заново" : "Решить задачу"} 
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
