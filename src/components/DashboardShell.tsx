"use client";

import React, { useState } from "react";
import { useApp, AppNotification } from "@/context/AppContext";
import { 
  Code2, 
  LayoutDashboard, 
  Terminal, 
  BookOpen, 
  Trophy, 
  Award, 
  Swords, 
  User, 
  Settings, 
  LogOut, 
  Bell, 
  Menu, 
  X, 
  ChevronRight, 
  Flame, 
  Sparkles,
  Check,
  Trash2,
  GraduationCap
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DashboardShellProps {
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({ children }) => {
  const { 
    user, 
    notifications, 
    activeTab, 
    setActiveTab, 
    logout, 
    markNotificationsAsRead, 
    clearNotifications 
  } = useApp();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const menuItems = [
    { id: "dashboard", label: "Панель", icon: LayoutDashboard },
    { id: "challenges", label: "Задачи", icon: Terminal },
    { id: "learning", label: "Академия", icon: GraduationCap },
    { id: "playground", label: "Песочница", icon: Code2 },
    { id: "courses", label: "Курс Python", icon: BookOpen },
    { id: "leaderboard", label: "Лидеры", icon: Trophy },
    { id: "achievements", label: "Достижения", icon: Award },
    { id: "tournaments", label: "Турниры", icon: Swords },
    { id: "profile", label: "Профиль", icon: User },
    { id: "settings", label: "Настройки", icon: Settings },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const getNotifIcon = (type: AppNotification["type"]) => {
    switch (type) {
      case "achievement": return <Award className="w-4 h-4 text-brand-amber" />;
      case "level": return <Sparkles className="w-4 h-4 text-brand-orange" />;
      case "contest": return <Swords className="w-4 h-4 text-brand-red" />;
      default: return <Bell className="w-4 h-4 text-brand-yellow" />;
    }
  };

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsSidebarOpen(false);
  };

  // XP Progress calculation
  const xpNeeded = user.level * 1000;
  const progressPercent = Math.min((user.xp / xpNeeded) * 100, 100);

  return (
    <div className="flex min-h-screen bg-[#050505] text-white relative">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[40vw] h-[40vh] bg-brand-orange/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[40vw] h-[40vh] bg-brand-amber/5 blur-[120px] pointer-events-none" />

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col justify-between w-64 border-r border-border bg-[#101010]/80 backdrop-blur-xl p-6 h-screen sticky top-0 z-20">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNavClick("dashboard")}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center shadow-lg shadow-brand-orange/20">
              <Code2 className="w-5 h-5 text-black stroke-[2.5]" />
            </div>
            <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-white via-white to-gray-500 bg-clip-text text-transparent text-glow-orange" translate="no">
              Code<span className="text-brand-orange">Arena</span>
            </span>
          </div>

          {/* Menu Items */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all relative ${
                    isActive 
                      ? "text-brand-orange border border-brand-orange/20 bg-brand-orange/5" 
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? "text-brand-orange" : "text-gray-400"}`} />
                    {item.label}
                  </span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="w-1.5 h-1.5 rounded-full bg-brand-orange"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User profile & logout footer */}
        <div className="border-t border-border pt-4 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-border bg-[#050505] flex items-center justify-center text-xl select-none overflow-hidden">
              {user.avatar && (user.avatar.startsWith("data:") || user.avatar.length > 4) ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                user.avatar
              )}
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-gray-500 font-mono truncate">Ур. {user.level} Разработчик</p>
            </div>
            <div className="flex items-center gap-1 text-brand-orange bg-brand-orange/5 px-2 py-0.5 rounded border border-brand-orange/10 font-bold text-xs">
              <Flame className="w-3.5 h-3.5 fill-brand-orange" /> {user.streak}
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-brand-red hover:bg-brand-red/5 transition-all w-full"
          >
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile drawer */}
      <AnimatePresence>
        {isSidebarOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            {/* Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black"
            />
            {/* Panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-64 bg-[#101010] border-r border-border h-full p-6 flex flex-col justify-between z-50 text-left"
            >
              <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-orange to-brand-amber flex items-center justify-center">
                      <Code2 className="w-4 h-4 text-black stroke-[2.5]" />
                    </div>
                    <span className="font-bold tracking-tight text-white" translate="no">CodeArena</span>
                  </div>
                  <button 
                    onClick={() => setIsSidebarOpen(false)}
                    className="p-1 rounded bg-[#050505] border border-border"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                </div>

                <nav className="flex flex-col gap-1.5">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                          isActive 
                            ? "text-brand-orange border border-brand-orange/20 bg-brand-orange/5" 
                            : "text-gray-400 hover:text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-border pt-4 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#050505] flex items-center justify-center text-lg overflow-hidden">
                    {user.avatar && (user.avatar.startsWith("data:") || user.avatar.length > 4) ? (
                      <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      user.avatar
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{user.name}</p>
                    <p className="text-[10px] text-gray-500 font-mono truncate">Ур. {user.level}</p>
                  </div>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center gap-3 px-4 py-2 rounded-xl text-xs font-bold text-gray-400 hover:text-brand-red hover:bg-brand-red/5 transition-all w-full"
                >
                  <LogOut className="w-4 h-4" />
                  Выйти
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 border-b border-border/80 bg-[#050505]/60 backdrop-blur-xl px-6 py-4 flex items-center justify-between shadow-lg shadow-black/40">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-border bg-[#101010]"
            >
              <Menu className="w-5 h-5 text-gray-400" />
            </button>
            <h2 className="text-xl font-bold tracking-tight text-white capitalize">
              {activeTab === "challenge-detail" ? "Рабочая область" 
               : activeTab === "dashboard" ? "Панель"
               : activeTab === "challenges" ? "Задачи"
               : activeTab === "learning" ? "Академия"
               : activeTab === "playground" ? "Песочница"
               : activeTab === "courses" ? "Курс Python"
               : activeTab === "leaderboard" ? "Таблица лидеров"
               : activeTab === "achievements" ? "Достижения"
               : activeTab === "tournaments" ? "Турниры"
               : activeTab === "profile" ? "Профиль"
               : activeTab === "settings" ? "Настройки"
               : activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-6">
            {/* Level & XP progression tracker */}
            <div className="hidden sm:flex flex-col gap-1 w-44">
              <div className="flex items-center justify-between text-xs font-bold font-mono">
                <span className="text-brand-orange">Ур. {user.level}</span>
                <span className="text-gray-500">{user.xp} / {xpNeeded} XP</span>
              </div>
              <div className="w-full h-1.5 bg-[#101010] border border-border rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-brand-orange via-brand-amber to-brand-yellow rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Streak indicator */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-brand-orange/20 bg-brand-orange/5 text-brand-orange font-bold text-sm heartbeat-glow">
              <Flame className="w-4 h-4 fill-brand-orange animate-pulse" />
              <span>{user.streak} дн.</span>
            </div>

            {/* Notifications panel */}
            <div className="relative">
              <button
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-2 rounded-xl border border-border bg-[#101010] hover:border-brand-orange/30 transition-all relative"
              >
                <Bell className="w-5 h-5 text-gray-400" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-brand-red text-black text-[9px] font-extrabold flex items-center justify-center animate-bounce">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    {/* Invisible clickaway handler */}
                    <div className="fixed inset-0 z-30" onClick={() => setIsNotifOpen(false)} />
                    <motion.div
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 15, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-3 w-80 bg-[#101010] border border-border rounded-2xl shadow-2xl p-4 z-40 text-left flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between border-b border-border pb-2.5">
                        <span className="font-bold text-sm">Уведомления</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => { markNotificationsAsRead(); }}
                            title="Прочитать все"
                            className="p-1 rounded border border-border hover:border-brand-orange/40 hover:text-brand-orange text-xs text-gray-500 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => { clearNotifications(); }}
                            title="Очистить все"
                            className="p-1 rounded border border-border hover:border-brand-red/40 hover:text-brand-red text-xs text-gray-500 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="max-h-60 overflow-y-auto flex flex-col gap-2">
                        {notifications.length === 0 ? (
                          <p className="text-xs text-gray-500 text-center py-4">Нет уведомлений.</p>
                        ) : (
                          notifications.map(notif => (
                            <div 
                              key={notif.id}
                              className={`p-2.5 rounded-xl border transition-all text-xs flex gap-2.5 items-start ${
                                notif.read 
                                  ? "bg-[#050505]/40 border-border/40 opacity-70" 
                                  : "bg-gradient-to-tr from-[#151515] to-[#101010] border-border/80"
                              }`}
                            >
                              <div className="mt-0.5 p-1 rounded bg-[#050505] border border-border">
                                {getNotifIcon(notif.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h6 className={`font-bold text-white ${!notif.read ? "text-brand-orange" : ""}`}>{notif.title}</h6>
                                <p className="text-gray-400 mt-0.5 leading-relaxed">{notif.text}</p>
                                <span className="text-[10px] text-gray-600 block mt-1 font-mono">{notif.timestamp}</span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Central Workspace Component */}
        <main className="flex-1 p-6 relative">
          {children}
        </main>
      </div>
    </div>
  );
};
