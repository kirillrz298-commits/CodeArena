"use client";

import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { 
  Settings, 
  Shield, 
  Bell, 
  Check, 
  Save, 
  User, 
  Mail, 
  Lock, 
  Upload, 
  RefreshCw,
  Flame,
  Volume2
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const { user, updateProfile, addNotification } = useApp();

  // Profile Info
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [bio, setBio] = useState(user.bio || "");
  const [github, setGithub] = useState(user.github || "");
  const [avatar, setAvatar] = useState(user.avatar || "🦊");

  // Account credentials
  const [email, setEmail] = useState(user.email || "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Preferences
  const [soundNotifs, setSoundNotifs] = useState(false);
  const [platformLang, setPlatformLang] = useState("Russian");

  // UI status states
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const emojis = ["🦊", "🦁", "🐲", "🐯", "🐼", "🐻", "🦄", "🤖", "🐱", "🐶", "💻", "🚀"];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Size limit verification (1.5MB max)
    if (file.size > 1.5 * 1024 * 1024) {
      setErrorMsg("Размер изображения не должен превышать 1.5 MB.");
      return;
    }

    setErrorMsg("");
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    if (!firstName.trim()) {
      setErrorMsg("Пожалуйста, укажите имя.");
      setIsLoading(false);
      return;
    }

    if (!email.trim()) {
      setErrorMsg("Пожалуйста, введите адрес почты.");
      setIsLoading(false);
      return;
    }

    if (password) {
      if (password !== confirmPassword) {
        setErrorMsg("Пароли не совпадают.");
        setIsLoading(false);
        return;
      }
      if (password.length < 6) {
        setErrorMsg("Длина пароля должна быть не менее 6 символов.");
        setIsLoading(false);
        return;
      }
    }

    const payload = {
      firstName,
      lastName: lastName || undefined,
      bio: bio || undefined,
      github: github || undefined,
      avatar,
      email,
      password: password || undefined,
    };

    const res = await updateProfile(payload);
    setIsLoading(false);

    if (res.success) {
      setSuccessMsg("Настройки сохранены в БД!");
      addNotification("Настройки сохранены", "Параметры аккаунта и фото успешно обновлены.", "info");
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => setSuccessMsg(""), 3500);
    } else {
      setErrorMsg(res.error || "Ошибка сохранения настроек.");
    }
  };

  return (
    <div className="flex flex-col gap-6 text-left max-w-4xl pb-12">
      {/* Page Header */}
      <div>
        <h3 className="text-2xl font-extrabold tracking-tight">Настройки профиля</h3>
        <p className="text-gray-400 text-sm mt-1">
          Управляйте личными данными, электронной почтой, безопасностью пароля и фотографией аккаунта в базе SQLite.
        </p>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="bg-green-950/40 border border-green-500/40 text-green-400 text-sm rounded-xl p-4 font-semibold flex items-center gap-2">
          <Check className="w-5 h-5 text-green-400 shrink-0" /> {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="bg-brand-red/10 border border-brand-red/20 text-brand-red text-sm rounded-xl p-4 font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Data forms */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Block 1: Profile Info */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2 border-b border-border/40 pb-3">
              <User className="w-4 h-4 text-brand-orange" /> Личная информация
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-bold">Имя *</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Иван"
                  className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-bold">Фамилия</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Иванов"
                  className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-bold">О себе (Bio)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Расскажите о себе, технологиях и целях в кодинге..."
                rows={3}
                className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white resize-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-bold font-sans">GitHub Аккаунт</label>
              <input
                type="text"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="github.com/ivan-coder"
                className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-mono"
              />
            </div>
          </div>

          {/* Block 2: Account Security */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2 border-b border-border/40 pb-3">
              <Shield className="w-4 h-4 text-brand-orange" /> Учетные данные и безопасность
            </h4>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-bold flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-gray-500" /> Электронная почта
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gray-500" /> Новый пароль
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Оставьте пустым, если не меняете"
                  className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-gray-400 font-bold flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-gray-500" /> Подтвердите пароль
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повторите новый пароль"
                  className="w-full bg-[#050505] border border-border rounded-xl px-4 py-2.5 text-sm focus:border-brand-orange focus:outline-none text-white"
                />
              </div>
            </div>
          </div>

          {/* Block 3: Preferences */}
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col gap-4">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider flex items-center gap-2 border-b border-border/40 pb-3">
              <Settings className="w-4 h-4 text-brand-orange" /> Предпочтения интерфейса
            </h4>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-white">Язык платформы</p>
                <p className="text-xs text-gray-500 mt-0.5">Выберите язык уроков и ментор-помощника.</p>
              </div>
              <select
                value={platformLang}
                onChange={(e) => setPlatformLang(e.target.value)}
                className="bg-[#050505] border border-border rounded-xl px-3 py-2 text-xs text-gray-400 focus:outline-none focus:border-brand-orange font-semibold"
              >
                <option value="Russian">Русский</option>
                <option value="English">English</option>
              </select>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-border/20">
              <div>
                <p className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-gray-500" /> Звуковые эффекты
                </p>
                <p className="text-xs text-gray-500 mt-0.5">Воспроизводить звуки при проверке тестов и решении.</p>
              </div>
              <button
                type="button"
                onClick={() => setSoundNotifs(!soundNotifs)}
                className={`w-10 h-6 rounded-full p-1 transition-all ${
                  soundNotifs ? "bg-brand-orange" : "bg-zinc-800"
                }`}
              >
                <div className={`w-4 h-4 bg-black rounded-full transition-transform ${
                  soundNotifs ? "translate-x-4" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Avatar upload / selection */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="rounded-2xl border border-border bg-[#101010] p-6 flex flex-col items-center gap-6">
            <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider self-start flex items-center gap-2 border-b border-border/40 pb-3 w-full">
              <RefreshCw className="w-4 h-4 text-brand-orange" /> Фото аккаунта
            </h4>

            {/* Avatar display block */}
            <div className="w-32 h-32 rounded-3xl bg-[#050505] border-2 border-brand-orange/40 flex items-center justify-center text-6xl shadow-xl shadow-brand-orange/5 relative group overflow-hidden select-none">
              {avatar && (avatar.startsWith("data:") || avatar.length > 4) ? (
                <img src={avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                avatar
              )}
            </div>

            {/* File Upload action */}
            <div className="flex flex-col gap-2 w-full">
              <label className="py-2.5 rounded-xl border border-border bg-[#050505] hover:border-brand-orange/40 text-xs font-bold text-gray-400 hover:text-white transition-all text-center cursor-pointer flex items-center justify-center gap-1.5">
                <Upload className="w-4 h-4" /> Загрузить файл
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />
              </label>
              <button
                type="button"
                onClick={() => setAvatar("🦊")}
                className="py-2.5 rounded-xl text-xs font-bold text-gray-500 border border-transparent hover:text-white transition-all text-center"
              >
                Сбросить на 🦊
              </button>
            </div>

            {/* Quick emoji selection */}
            <div className="w-full flex flex-col gap-2">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-wider self-start">Быстрый выбор эмодзи</span>
              <div className="grid grid-cols-4 gap-2">
                {emojis.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => setAvatar(em)}
                    className={`h-10 rounded-xl bg-zinc-950 hover:bg-zinc-800 border flex items-center justify-center text-lg transition-all ${
                      avatar === em ? "border-brand-orange" : "border-border"
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-orange to-brand-amber font-bold text-black text-sm flex items-center justify-center gap-2 active:scale-98 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" /> Сохранить изменения
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
