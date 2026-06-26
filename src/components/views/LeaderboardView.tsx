"use client";

import React, { useMemo } from "react";
import { useApp } from "@/context/AppContext";
import { Trophy, Award, Crown, Zap, Flame, Globe2 } from "lucide-react";

interface LeaderboardUser {
  rank: number;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  solved: number;
  flag: string;
  isCurrentUser?: boolean;
}

export const LeaderboardView: React.FC = () => {
  const { user } = useApp();

  const leaders: LeaderboardUser[] = useMemo(() => {
    const list: LeaderboardUser[] = [
      { rank: 1, name: "Nikita Dev", avatar: "🐲", level: 32, xp: 32450, solved: 142, flag: "🇷🇺" },
      { rank: 2, name: "Guillaume", avatar: "🇫🇷", level: 28, xp: 28120, solved: 118, flag: "🇫🇷" },
      { rank: 3, name: "Sarah Lee", avatar: "🦄", level: 25, xp: 25410, solved: 104, flag: "🇺🇸" },
      { rank: 4, name: "CodeGod", avatar: "🤖", level: 22, xp: 22100, solved: 95, flag: "🇨🇦" },
      { rank: 5, name: "Alex Dev", avatar: user.avatar, level: user.level, xp: user.xp + (user.level - 1) * 1000 + 4000, solved: user.solvedChallenges.length + 8, flag: "🇷🇺", isCurrentUser: true },
      { rank: 6, name: "Hacker404", avatar: "👻", level: 19, xp: 19820, solved: 82, flag: "🇩🇪" },
      { rank: 7, name: "BugCrusher", avatar: "🤠", level: 18, xp: 18450, solved: 76, flag: "🇬🇧" },
      { rank: 8, name: "LinusJr", avatar: "🐧", level: 17, xp: 17120, solved: 70, flag: "🇫🇮" },
    ];

    // Sort again dynamically based on current user progress modifications
    return list.sort((a, b) => b.xp - a.xp).map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [user.level, user.xp, user.solvedChallenges.length, user.avatar]);

  // Top 3 Podium rankings
  const topThree = useMemo(() => {
    const gold = leaders.find(l => l.rank === 1);
    const silver = leaders.find(l => l.rank === 2);
    const bronze = leaders.find(l => l.rank === 3);
    return { gold, silver, bronze };
  }, [leaders]);

  // Rest of rankings
  const restOfLeaders = useMemo(() => {
    return leaders.filter(l => l.rank > 3);
  }, [leaders]);

  return (
    <div className="flex flex-col gap-6 text-left">
      {/* Intro */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Мировой рейтинг</h3>
        <p className="text-gray-400 text-sm mt-1">
          Соревнуйтесь с элитными разработчиками со всего мира. Решайте задачи, получайте достижения и поднимайтесь на вершину.
        </p>
      </div>

      {/* Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end max-w-4xl mx-auto w-full pt-10 pb-6">
        
        {/* Silver Medalist (2nd) */}
        {topThree.silver && (
          <div className="order-2 md:order-1 rounded-2xl border border-border bg-[#101010]/60 p-6 flex flex-col items-center text-center gap-3 relative h-fit shadow-xl hover:border-gray-500/30 transition-all duration-300">
            <span className="text-4xl font-extrabold text-gray-500 font-mono absolute -top-8 border border-border bg-[#101010] w-12 h-12 rounded-full flex items-center justify-center">2</span>
            
            <div className="w-16 h-16 rounded-full bg-[#050505] border-2 border-gray-500 flex items-center justify-center text-3xl select-none mt-2 overflow-hidden">
              {topThree.silver.avatar && (topThree.silver.avatar.startsWith("data:") || topThree.silver.avatar.length > 4) ? (
                <img src={topThree.silver.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                topThree.silver.avatar
              )}
            </div>

            <div>
              <h4 className="font-bold text-base flex items-center gap-1.5 justify-center">
                {topThree.silver.name} {topThree.silver.flag}
              </h4>
              <p className="text-xs text-gray-500 font-mono mt-0.5">Разработчик Ур. {topThree.silver.level}</p>
            </div>

            <div className="flex flex-col items-center font-mono">
              <span className="text-gray-300 font-bold text-sm">{topThree.silver.xp.toLocaleString()} XP</span>
              <span className="text-[10px] text-gray-500">{topThree.silver.solved} Решено</span>
            </div>
          </div>
        )}

        {/* Gold Medalist (1st) */}
        {topThree.gold && (
          <div className="order-1 md:order-2 rounded-2xl border border-brand-orange/40 bg-gradient-to-t from-[#101010] to-[#151210] p-8 flex flex-col items-center text-center gap-4 relative md:-translate-y-4 shadow-2xl hover:border-brand-orange transition-all duration-300">
            <Crown className="w-8 h-8 text-brand-orange absolute -top-10 animate-bounce stroke-[2.5]" />
            <span className="text-5xl font-black text-brand-orange font-mono absolute -top-8 border border-brand-orange/30 bg-[#101010] w-14 h-14 rounded-full flex items-center justify-center shadow-lg shadow-brand-orange/20">1</span>

            <div className="w-20 h-20 rounded-full bg-[#050505] border-2 border-brand-orange flex items-center justify-center text-4xl select-none mt-2 shadow-inner overflow-hidden">
              {topThree.gold.avatar && (topThree.gold.avatar.startsWith("data:") || topThree.gold.avatar.length > 4) ? (
                <img src={topThree.gold.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                topThree.gold.avatar
              )}
            </div>

            <div>
              <h4 className="font-extrabold text-lg flex items-center gap-1.5 justify-center text-white">
                {topThree.gold.name} {topThree.gold.flag}
              </h4>
              <p className="text-xs text-brand-orange font-mono font-bold mt-0.5 uppercase tracking-wider">Лучший кодер</p>
            </div>

            <div className="flex flex-col items-center font-mono">
              <span className="text-brand-orange font-extrabold text-base">{topThree.gold.xp.toLocaleString()} XP</span>
              <span className="text-[10px] text-gray-400">{topThree.gold.solved} Решено</span>
            </div>
          </div>
        )}

        {/* Bronze Medalist (3rd) */}
        {topThree.bronze && (
          <div className="order-3 rounded-2xl border border-border bg-[#101010]/60 p-6 flex flex-col items-center text-center gap-3 relative h-fit shadow-xl hover:border-amber-700/30 transition-all duration-300">
            <span className="text-4xl font-extrabold text-amber-700 font-mono absolute -top-8 border border-border bg-[#101010] w-12 h-12 rounded-full flex items-center justify-center">3</span>

            <div className="w-16 h-16 rounded-full bg-[#050505] border-2 border-amber-700 flex items-center justify-center text-3xl select-none mt-2 overflow-hidden">
              {topThree.bronze.avatar && (topThree.bronze.avatar.startsWith("data:") || topThree.bronze.avatar.length > 4) ? (
                <img src={topThree.bronze.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                topThree.bronze.avatar
              )}
            </div>

            <div>
              <h4 className="font-bold text-base flex items-center gap-1.5 justify-center">
                {topThree.bronze.name} {topThree.bronze.flag}
              </h4>
              <p className="text-xs text-gray-500 font-mono mt-0.5">Разработчик Ур. {topThree.bronze.level}</p>
            </div>

            <div className="flex flex-col items-center font-mono">
              <span className="text-gray-300 font-bold text-sm">{topThree.bronze.xp.toLocaleString()} XP</span>
              <span className="text-[10px] text-gray-500">{topThree.bronze.solved} Решено</span>
            </div>
          </div>
        )}

      </div>

      {/* Leaderboard Table List */}
      <div className="border border-border bg-[#101010] rounded-2xl overflow-hidden max-w-4xl mx-auto w-full">
        {/* Table Header */}
        <div className="grid grid-cols-12 px-6 py-4 border-b border-border bg-[#050505]/40 text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">
          <div className="col-span-2 text-left">Место</div>
          <div className="col-span-5 text-left">Разработчик</div>
          <div className="col-span-2 text-center">Уровень</div>
          <div className="col-span-1 text-center">Решено</div>
          <div className="col-span-2 text-right">Опыт</div>
        </div>

        {/* Rows */}
        <div className="flex flex-col">
          {restOfLeaders.map((lead) => (
            <div 
              key={lead.name}
              className={`grid grid-cols-12 px-6 py-4 items-center border-b border-border/40 hover:bg-white/5 transition-all duration-150 ${
                lead.isCurrentUser ? "bg-brand-orange/5 border-y border-brand-orange/20" : ""
              }`}
            >
              <div className="col-span-2 text-left font-mono font-bold text-sm text-gray-400">
                {lead.isCurrentUser ? (
                  <span className="text-brand-orange animate-pulse">#{lead.rank} Вы</span>
                ) : (
                  <span>#{lead.rank}</span>
                )}
              </div>
              <div className="col-span-5 text-left flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#050505] border border-border flex items-center justify-center text-base select-none overflow-hidden">
                  {lead.avatar && (lead.avatar.startsWith("data:") || lead.avatar.length > 4) ? (
                    <img src={lead.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    lead.avatar
                  )}
                </div>
                <span className="font-bold text-sm text-white flex items-center gap-1">
                  {lead.name} {lead.flag}
                </span>
              </div>
              <div className="col-span-2 text-center text-xs font-bold font-mono text-gray-400">
                {lead.level}
              </div>
              <div className="col-span-1 text-center text-xs font-semibold font-mono text-gray-300">
                {lead.solved}
              </div>
              <div className="col-span-2 text-right font-mono font-bold text-sm text-brand-orange">
                {lead.xp.toLocaleString()} XP
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
