"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { User, Award, Flame, Sparkles, Check, Edit2 } from "lucide-react";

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

export const ProfileView: React.FC = () => {
  const { user, updateProfile, addNotification } = useApp();

  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [github, setGithub] = useState(user.github);
  const [avatar, setAvatar] = useState(user.avatar);
  const [isEditing, setIsEditing] = useState(false);

  const avatars = ["🦊", "🦁", "🐲", "🐯", "🐼", "🐻", "🦄", "🤖", "🐱", "🐶"];

  const handleSave = async () => {
    const res = await updateProfile({ name, bio, github, avatar });
    if (res.success) {
      setIsEditing(false);
      addNotification("Профиль обновлен", "Данные вашего профиля успешно сохранены.", "info");
    } else {
      alert(res.error || "Ошибка при обновлении профиля.");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-6 text-left max-w-4xl">
      {/* Intro */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Резюме разработчика</h3>
        <p className="text-gray-400 text-sm mt-1">
          Настройте свою публичную карточку разработчика, привяжите репозитории и отслеживайте уровень своих навыков.
        </p>
      </div>

      {/* Profile Card */}
      <div className="rounded-2xl border border-border bg-[#101010] p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
        
        {/* Avatar block */}
        <div className="flex flex-col gap-3 items-center shrink-0 w-full md:w-auto">
          <div className="w-24 h-24 rounded-3xl bg-[#050505] border-2 border-brand-orange/40 flex items-center justify-center text-5xl shadow-lg select-none relative group overflow-hidden">
            {avatar && (avatar.startsWith("data:") || avatar.length > 4) ? (
              <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              avatar
            )}
          </div>

          {isEditing && (
            <div className="flex flex-col gap-2 items-center">
              <label className="px-3 py-1.5 rounded-xl border border-border bg-[#050505] hover:border-brand-orange/40 text-xs font-bold text-gray-400 hover:text-white transition-all cursor-pointer">
                Загрузить фото
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />
              </label>
              <div className="flex flex-wrap justify-center gap-1.5 max-w-[200px] mt-1">
                {avatars.map((av) => (
                  <button
                    key={av}
                    onClick={() => setAvatar(av)}
                    className={`w-7 h-7 rounded bg-zinc-950 hover:bg-zinc-800 border flex items-center justify-center text-sm transition-all ${
                      avatar === av ? "border-brand-orange" : "border-border"
                    }`}
                  >
                    {av}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Details Profile */}
        <div className="flex-1 flex flex-col gap-4 text-left w-full">
          {!isEditing ? (
            <>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <h4 className="text-2xl font-black text-white flex items-center gap-2">
                    {user.name} <span className="text-xs bg-brand-orange/5 border border-brand-orange/20 text-brand-orange font-bold font-mono px-2 py-0.5 rounded-lg">Ур. {user.level}</span>
                  </h4>
                  {user.github && (
                    <a href={`https://${user.github}`} target="_blank" rel="noreferrer" className="text-xs text-brand-orange font-semibold font-mono hover:underline flex items-center gap-1.5 mt-1">
                      <GithubIcon className="w-3.5 h-3.5 text-gray-500" /> {user.github}
                    </a>
                  )}
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 rounded-xl border border-border bg-[#050505] hover:border-brand-orange/40 text-gray-500 hover:text-white transition-all flex items-center gap-1 text-xs font-bold"
                >
                  <Edit2 className="w-3.5 h-3.5" /> Редактировать
                </button>
              </div>

              <p className="text-gray-400 text-sm leading-relaxed max-w-xl">
                {user.bio || "Описание профиля не добавлено. Нажмите «Редактировать», чтобы рассказать о себе!"}
              </p>
            </>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Имя пользователя</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">Имя пользователя GitHub</label>
                  <input
                    type="text"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="github.com/username"
                    className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-500 font-bold uppercase tracking-wider">О себе</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white leading-relaxed resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end mt-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-400 border border-border bg-[#050505] hover:bg-white/5 active:scale-95 transition-all"
                >
                  Отмена
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-brand-orange to-brand-amber hover:opacity-95 active:scale-95 transition-all"
                >
                  Сохранить профиль
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Stats details grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-border bg-[#101010] p-5 text-center font-mono">
          <span className="text-xs text-gray-500 block uppercase tracking-wider font-bold font-sans">Всего XP</span>
          <strong className="text-2xl font-black text-brand-orange mt-1 block">{(user.xp + (user.level - 1) * 1000).toLocaleString()}</strong>
        </div>

        <div className="rounded-2xl border border-border bg-[#101010] p-5 text-center font-mono">
          <span className="text-xs text-gray-500 block uppercase tracking-wider font-bold font-sans">Уровень</span>
          <strong className="text-2xl font-black text-brand-amber mt-1 block">{user.level}</strong>
        </div>

        <div className="rounded-2xl border border-border bg-[#101010] p-5 text-center font-mono">
          <span className="text-xs text-gray-500 block uppercase tracking-wider font-bold font-sans">Решено задач</span>
          <strong className="text-2xl font-black text-brand-yellow mt-1 block">{user.solvedChallenges.length}</strong>
        </div>

        <div className="rounded-2xl border border-border bg-[#101010] p-5 text-center font-mono">
          <span className="text-xs text-gray-500 block uppercase tracking-wider font-bold font-sans">Ударный режим</span>
          <strong className="text-2xl font-black text-brand-red mt-1 block flex items-center justify-center gap-1">
            <Flame className="w-5 h-5 fill-brand-red" /> {user.streak}
          </strong>
        </div>
      </div>

      {/* Achievements unlocked feed summary */}
      <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
        <h4 className="font-bold text-base flex items-center gap-2">
          <Award className="w-5 h-5 text-brand-orange" /> Открытые достижения
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user.unlockedAchievements.map((achId) => {
            const achNames: Record<string, string> = {
              "first_steps": "🏁 Первые шаги (Профиль зарегистрирован)",
              "first_solver": "⚔️ Воин кода (Решена 1 задача)",
              "five_solver": "✋ Дай пять (Решено 5 задач)",
              "student_start": "📚 Старт обучения (Решен 1 тест)",
            };
            return (
              <div 
                key={achId}
                className="p-3 bg-[#050505]/40 border border-border/80 rounded-xl text-xs font-semibold text-white flex items-center gap-2"
              >
                <Check className="w-4 h-4 text-brand-orange shrink-0 stroke-[3]" />
                <span className="truncate">{achNames[achId] || `⭐ Получен значок: ${achId}`}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
