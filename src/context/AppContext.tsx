"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import confetti from "canvas-confetti";

export interface UserProfile {
  id?: number;
  name: string;
  email: string;
  avatar: string;
  bio: string;
  github: string;
  xp: number;
  level: number;
  streak: number;
  solvedChallenges: string[];
  unlockedAchievements: string[];
  completedLessons: string[];
  registeredContests: string[];
  selectedLanguage: string;
  theme: "dark" | "light";
  codeLanguage: string;
  firstName?: string;
  lastName?: string;
  skillLevel?: "beginner" | "intermediate" | "pro";
}

export interface AppNotification {
  id: string;
  title: string;
  text: string;
  type: "achievement" | "level" | "info" | "contest";
  read: boolean;
  timestamp: string;
}

export interface Challenge {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  category: "Algorithms" | "Data Structures" | "Strings" | "Math" | "Dynamic Programming";
  xpReward: number;
  solvedCount: number;
  successRate: number;
  description: string;
  starterTemplates: Record<string, string>;
  testCases: Array<{ input: string; expected: string; displayInput?: string }>;
  hints: string[];
}

export interface Course {
  id: string;
  title: string;
  language: string;
  description: string;
  iconName: string;
  lessons: Array<{
    id: string;
    title: string;
    duration: string;
    content: string;
    quiz: {
      question: string;
      options: string[];
      correctAnswer: number;
      explanation: string;
    };
  }>;
}

interface AppContextType {
  user: UserProfile;
  notifications: AppNotification[];
  currentChallenge: Challenge | null;
  activeTab: string;
  isAuthenticated: boolean;
  addXP: (amount: number, currentUser?: UserProfile) => void;
  solveChallenge: (id: string, code: string, lang: string) => boolean;
  completeLesson: (courseId: string, lessonId: string) => void;
  registerContest: (contestId: string) => void;
  updateProfile: (profile: Partial<UserProfile> & { firstName?: string; lastName?: string; password?: string }) => Promise<{ success: boolean; error?: string }>;
  addNotification: (title: string, text: string, type: AppNotification["type"]) => void;
  markNotificationsAsRead: () => void;
  clearNotifications: () => void;
  setCurrentChallenge: (challenge: Challenge | null) => void;
  setActiveTab: (tab: string) => void;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, firstName: string, lastName?: string, skillLevel?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);

  // Initial dummy state structure for local storage fallback
  const [user, setUser] = useState<UserProfile>({
    name: "Alex Dev",
    email: "alex@codearena.dev",
    avatar: "🦊",
    bio: "Passionate developer learning Python and React. Building CodeArena!",
    github: "github.com/alex-dev",
    xp: 650,
    level: 1,
    streak: 1,
    solvedChallenges: [],
    unlockedAchievements: ["first_steps"],
    completedLessons: [],
    registeredContests: [],
    selectedLanguage: "javascript",
    theme: "dark",
    codeLanguage: "javascript",
    skillLevel: "beginner",
  });

  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: "init_1",
      title: "Добро пожаловать в CodeArena!",
      text: "Решайте задачи, зарабатывайте очки опыта (XP) и разблокируйте достижения.",
      type: "info",
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      id: "init_2",
      title: "Достижение получено: Первые шаги",
      text: "Вы успешно зарегистрировались на платформе CodeArena!",
      type: "achievement",
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);

  // Load from session API on startup
  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.authenticated && data.user) {
          setIsAuthenticated(true);
          const formatted = {
            ...data.user,
            name: data.user.lastName 
              ? `${data.user.firstName} ${data.user.lastName}` 
              : data.user.firstName,
          };
          setUser(formatted);
          localStorage.setItem("ca_user", JSON.stringify(formatted));
        }
      } catch (err) {
        console.error("Auth check failed:", err);
      }
    }
    checkSession();
  }, []);

  // Save updates locally helper
  const saveUserDataLocally = (updatedUser: UserProfile) => {
    setUser(updatedUser);
    localStorage.setItem("ca_user", JSON.stringify(updatedUser));
  };

  const saveNotificationsLocally = (updatedNotifications: AppNotification[]) => {
    setNotifications(updatedNotifications);
    localStorage.setItem("ca_notifications", JSON.stringify(updatedNotifications));
  };

  // Sync state to SQLite DB
  const syncProgressToDb = async (updatedUser: UserProfile) => {
    try {
      await fetch("/api/user/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          xp: updatedUser.xp,
          level: updatedUser.level,
          solvedChallenges: updatedUser.solvedChallenges,
          unlockedAchievements: updatedUser.unlockedAchievements,
          completedLessons: updatedUser.completedLessons,
          registeredContests: updatedUser.registeredContests,
        }),
      });
    } catch (err) {
      console.error("Progress sync failed:", err);
    }
  };

  const addNotification = (title: string, text: string, type: AppNotification["type"]) => {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}`,
      title,
      text,
      type,
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    saveNotificationsLocally([newNotif, ...notifications]);
  };

  const addXP = (amount: number, currentUser?: UserProfile) => {
    const baseUser = currentUser || user;
    let newXp = baseUser.xp + amount;
    let newLevel = baseUser.level;
    const xpNeeded = newLevel * 1000;

    let leveledUp = false;
    while (newXp >= xpNeeded) {
      newXp -= xpNeeded;
      newLevel += 1;
      leveledUp = true;
    }

    const updatedUser = { ...baseUser, xp: newXp, level: newLevel };
    saveUserDataLocally(updatedUser);
    syncProgressToDb(updatedUser);

    if (leveledUp) {
      addNotification("Новый уровень!", `Поздравляем! Вы достигли уровня ${newLevel}!`, "level");
      triggerConfetti();
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#ff7a00", "#ffae00", "#ff3b30", "#ffcc00"],
    });
  };

  const solveChallenge = (id: string, code: string, lang: string) => {
    if (user.solvedChallenges.includes(id)) {
      return false; // Already solved
    }

    const solvedChallenges = [...user.solvedChallenges, id];
    const unlockedAchievements = [...user.unlockedAchievements];

    // Award XP based on challenge difficulty
    let xp = 100;
    const targetChallenge = mockChallenges.find(c => c.id === id);
    if (targetChallenge) {
      xp = targetChallenge.xpReward;
    }

    // Check achievement conditions
    if (solvedChallenges.length === 1 && !unlockedAchievements.includes("first_solver")) {
      unlockedAchievements.push("first_solver");
      setTimeout(() => {
        addNotification("Достижение получено: Воин кода", "Вы решили свою первую задачу по программированию!", "achievement");
      }, 1000);
    }

    if (solvedChallenges.length === 5 && !unlockedAchievements.includes("five_solver")) {
      unlockedAchievements.push("five_solver");
      setTimeout(() => {
        addNotification("Достижение получено: Дай пять", "Вы решили 5 задач по программированию!", "achievement");
      }, 1000);
    }

    if (lang === "python" && solvedChallenges.filter(cid => mockChallenges.find(mc => mc.id === cid)?.starterTemplates.python).length >= 2 && !unlockedAchievements.includes("python_ninja")) {
      unlockedAchievements.push("python_ninja");
      setTimeout(() => {
        addNotification("Достижение получено: Питон-Ниндзя", "Вы освоили базовые задачи на Python!", "achievement");
      }, 1000);
    }

    const updatedUser = {
      ...user,
      solvedChallenges,
      unlockedAchievements,
    };
    addXP(xp, updatedUser);
    triggerConfetti();
    return true;
  };

  const completeLesson = (courseId: string, lessonId: string) => {
    const lessonKey = `${courseId}_${lessonId}`;
    if (user.completedLessons.includes(lessonKey)) {
      return;
    }

    const completedLessons = [...user.completedLessons, lessonKey];
    const unlockedAchievements = [...user.unlockedAchievements];

    if (completedLessons.length === 1 && !unlockedAchievements.includes("student_start")) {
      unlockedAchievements.push("student_start");
      setTimeout(() => {
        addNotification("Достижение получено: Старт обучения", "Вы прошли свой самый первый урок!", "achievement");
      }, 1000);
    }

    // Check if Python course completed (all 15 module quizzes)
    const pythonCompletedQuizzes = completedLessons.filter(k => k.startsWith("python-course_module-") && k.endsWith("_quiz"));
    if (pythonCompletedQuizzes.length === 15 && !unlockedAchievements.includes("python_master")) {
      unlockedAchievements.push("python_master");
      setTimeout(() => {
        addNotification("Достижение получено: Мастер Python", "Вы успешно прошли все 15 модулей курса Python!", "achievement");
      }, 2000);
    }

    const updatedUser = {
      ...user,
      completedLessons,
      unlockedAchievements,
    };
    addXP(50, updatedUser);
    addNotification("Урок завершен", `Вы получили +50 XP за прохождение урока!`, "info");
  };

  const registerContest = (contestId: string) => {
    if (user.registeredContests.includes(contestId)) return;
    const registeredContests = [...user.registeredContests, contestId];
    const updatedUser = { ...user, registeredContests };
    saveUserDataLocally(updatedUser);
    syncProgressToDb(updatedUser);
    addNotification("Registered successfully!", "You are now registered for the tournament. We'll remind you when it starts.", "contest");
  };

  const updateProfile = async (profile: Partial<UserProfile> & { firstName?: string; lastName?: string; password?: string }): Promise<{ success: boolean; error?: string }> => {
    try {
      let firstName = profile.firstName;
      let lastName = profile.lastName;

      if (!firstName && profile.name) {
        firstName = profile.name;
        lastName = "";
        if (profile.name.includes(" ")) {
          const parts = profile.name.split(" ");
          firstName = parts[0];
          lastName = parts.slice(1).join(" ");
        }
      }

      const res = await fetch("/api/user/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName,
          bio: profile.bio,
          github: profile.github,
          avatar: profile.avatar,
          email: profile.email,
          password: profile.password,
        }),
      });
      const data = await res.json();
      if (res.status === 200 && data.success && data.user) {
        const formatted = {
          ...data.user,
          name: data.user.lastName 
            ? `${data.user.firstName} ${data.user.lastName}` 
            : data.user.firstName,
        };
        saveUserDataLocally(formatted);
        return { success: true };
      }
      return { success: false, error: data.error || "Ошибка при обновлении профиля." };
    } catch (err) {
      console.error("Update profile failed:", err);
      return { success: false, error: "Ошибка соединения с сервером." };
    }
  };

  const markNotificationsAsRead = () => {
    const updated = notifications.map(n => ({ ...n, read: true }));
    saveNotificationsLocally(updated);
  };

  const clearNotifications = () => {
    saveNotificationsLocally([]);
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      
      if (res.status === 200 && data.success && data.user) {
        setIsAuthenticated(true);
        const formatted = {
          ...data.user,
          name: data.user.lastName 
            ? `${data.user.firstName} ${data.user.lastName}` 
            : data.user.firstName,
        };
        saveUserDataLocally(formatted);
        return { success: true };
      } else {
        return { success: false, error: data.error || "Failed to authenticate." };
      }
    } catch (err) {
      return { success: false, error: "Network connection error." };
    }
  };

  const register = async (email: string, password: string, firstName: string, lastName?: string, skillLevel: string = "beginner"): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, firstName, lastName, skillLevel }),
      });
      const data = await res.json();

      if (res.status === 200 && data.success && data.user) {
        setIsAuthenticated(true);
        const formatted = {
          ...data.user,
          name: data.user.lastName 
            ? `${data.user.firstName} ${data.user.lastName}` 
            : data.user.firstName,
        };
        saveUserDataLocally(formatted);
        return { success: true };
      } else {
        return { success: false, error: data.error || "Registration failed." };
      }
    } catch (err) {
      return { success: false, error: "Network connection error." };
    }
  };

  const logout = () => {
    // Clear session cookies
    document.cookie = "ca_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;";
    setIsAuthenticated(false);
    setActiveTab("dashboard");
    // Clear local storage
    localStorage.removeItem("ca_user");
  };

  return (
    <AppContext.Provider
      value={{
        user,
        notifications,
        currentChallenge,
        activeTab,
        isAuthenticated,
        addXP,
        solveChallenge,
        completeLesson,
        registerContest,
        updateProfile,
        addNotification,
        markNotificationsAsRead,
        clearNotifications,
        setCurrentChallenge,
        setActiveTab,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};

// Mock challenges list
export const mockChallenges: Challenge[] = [
  {
    id: "two-sum",
    title: "Сумма двух чисел (Two Sum)",
    difficulty: "Easy",
    category: "Algorithms",
    xpReward: 150,
    solvedCount: 125430,
    successRate: 98.2,
    description: "Дан массив целых чисел `nums` и целое число `target`. Верните индексы двух чисел, сумма которых дает `target`.\n\nВы можете предположить, что каждый входной массив будет иметь ровно одно решение, и вы не можете использовать один и тот же элемент дважды.",
    starterTemplates: {
      javascript: `function twoSum(nums, target) {\n    // Напишите ваш код здесь\n    \n}`,
      python: `def two_sum(nums, target):\n    # Напишите ваш код здесь\n    pass`,
      cpp: `#include <vector>\n\nclass Solution {\npublic:\n    std::vector<int> twoSum(std::vector<int>& nums, int target) {\n        \n    }\n};`,
      java: `import java.util.*;\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        \n    }\n}`,
      typescript: `function twoSum(nums: number[], target: number): number[] {\n    // Напишите ваш код здесь\n    \n}`
    },
    testCases: [
      { input: "[2,7,11,15], 9", expected: "[0, 1]" },
      { input: "[3,2,4], 6", expected: "[1, 2]" },
      { input: "[3,3], 6", expected: "[0, 1]" }
    ],
    hints: [
      "Попробуйте использовать хэш-таблицу (словарь), чтобы отслеживать индексы уже просмотренных элементов.",
      "Дополнение (target - nums[i]) — это то число, которое мы ищем на каждом шаге."
    ]
  },
  {
    id: "fizzbuzz",
    title: "Fizz Buzz",
    difficulty: "Easy",
    category: "Algorithms",
    xpReward: 100,
    solvedCount: 94215,
    successRate: 99.5,
    description: "Дано целое число `n`. Верните массив строк `answer` (индексация с 1), где:\n- `answer[i] == \"FizzBuzz\"`, если `i` делится на 3 и на 5.\n- `answer[i] == \"Fizz\"`, если `i` делится на 3.\n- `answer[i] == \"Buzz\"`, если `i` делится на 5.\n- `answer[i] == i` (в виде строки), если ни одно из условий выше не выполнено.",
    starterTemplates: {
      javascript: `function fizzBuzz(n) {\n    // Напишите ваш код здесь\n    \n}`,
      python: `def fizz_buzz(n):\n    # Напишите ваш код здесь\n    pass`,
      cpp: `#include <vector>\n#include <string>\n\nstd::vector<std::string> fizzBuzz(int n) {\n    \n}`,
      java: `import java.util.*;\n\nclass Solution {\n    public List<String> fizzBuzz(int n) {\n        \n    }\n}`,
      typescript: `function fizzBuzz(n: number): string[] {\n    // Напишите ваш код здесь\n    \n}`
    },
    testCases: [
      { input: "3", expected: '["1", "2", "Fizz"]' },
      { input: "5", expected: '["1", "2", "Fizz", "4", "Buzz"]' },
      { input: "15", expected: '["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8", "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]' }
    ],
    hints: [
      "Итерируйтесь в цикле от 1 до n включительно.",
      "Используйте оператор остатка от деления (%) для проверки делимости на 3, 5 или оба числа."
    ]
  },
  {
    id: "reverse-string",
    title: "Переворот строки (Reverse String)",
    difficulty: "Easy",
    category: "Strings",
    xpReward: 100,
    solvedCount: 84310,
    successRate: 98.7,
    description: "Напишите функцию, которая переворачивает строку. Входная строка передается как массив символов `s`.\n\nВы должны сделать это, изменив входной массив на месте (in-place) с O(1) дополнительной памяти.",
    starterTemplates: {
      javascript: `function reverseString(s) {\n    // Напишите ваш код здесь\n    \n}`,
      python: `def reverse_string(s):\n    # Напишите ваш код здесь\n    pass`,
      cpp: `#include <vector>\n\nvoid reverseString(std::vector<char>& s) {\n    \n}`,
      java: `class Solution {\n    public void reverseString(char[] s) {\n        \n    }\n}`
    },
    testCases: [
      { input: '["h","e","l","l","o"]', expected: '["o","l","l","e","h"]' },
      { input: '["H","a","n","n","a","H"]', expected: '["h","a","n","n","a","H"]' }
    ],
    hints: [
      "Используйте метод двух указателей (левый и правый), сходящихся к центру.",
      "Меняйте местами символы под левым и правым указателями, затем сдвигайте левый указатель вправо, а правый — влево."
    ]
  },
  {
    id: "valid-parentheses",
    title: "Правильные скобки (Valid Parentheses)",
    difficulty: "Medium",
    category: "Data Structures",
    xpReward: 300,
    solvedCount: 54122,
    successRate: 88.4,
    description: "Дана строка `s`, состоящая только из символов `(`, `)`, `{`, `}`, `[` и `]`. Определите, является ли входная строка правильной скобочной последовательностью.\n\nСтрока является правильной, если:\n1. Открывающие скобки должны быть закрыты скобками того же типа.\n2. Открывающие скобки должны быть закрыты в правильном порядке.\n3. Каждой закрывающей скобке соответствует открывающая скобка того же типа.",
    starterTemplates: {
      javascript: `function isValid(s) {\n    // Напишите ваш код здесь\n    \n}`,
      python: `def is_valid(s):\n    # Напишите ваш код здесь\n    pass`,
      typescript: `function isValid(s: string): boolean {\n    // Напишите ваш код здесь\n    \n}`
    },
    testCases: [
      { input: '"()"', expected: "true" },
      { input: '"()[]{}"', expected: "true" },
      { input: '"(]"', expected: "false" }
    ],
    hints: [
      "Стек — идеальная структура данных для решения этой задачи.",
      "Помещайте открывающие скобки в стек. При встрече закрывающей скобки извлекайте верхний элемент из стека и проверяйте их на соответствие."
    ]
  },
  {
    id: "longest-substring",
    title: "Наибольшая подстрока без повторений",
    difficulty: "Medium",
    category: "Strings",
    xpReward: 350,
    solvedCount: 41235,
    successRate: 82.1,
    description: "Дана строка `s`. Найдите длину самой длинной подстроки без повторяющихся символов.",
    starterTemplates: {
      javascript: `function lengthOfLongestSubstring(s) {\n    // Напишите ваш код здесь\n    \n}`,
      python: `def length_of_longest_substring(s):\n    # Напишите ваш код здесь\n    pass`
    },
    testCases: [
      { input: '"abcabcbb"', expected: "3" },
      { input: '"bbbbb"', expected: "1" },
      { input: '"pwwkew"', expected: "3" }
    ],
    hints: [
      "Используйте подход скользящего окна (sliding window) с левым и правым указателями.",
      "Отслеживайте уникальные символы в текущем окне с помощью множества (Set) или словаря (Map)."
    ]
  },
  {
    id: "lru-cache",
    title: "LRU Кэш (LRU Cache)",
    difficulty: "Hard",
    category: "Data Structures",
    xpReward: 600,
    solvedCount: 12054,
    successRate: 64.8,
    description: "Разработайте структуру данных, удовлетворяющую требованиям Least Recently Used (LRU) кэша.\n\nРеализуйте класс `LRUCache`:\n- `LRUCache(int capacity)` — инициализирует LRU кэш с положительным размером емкости (capacity).\n- `int get(int key)` — возвращает значение ключа, если ключ существует в кэше, иначе возвращает -1.\n- `void put(int key, int value)` — обновляет значение ключа, если он существует. В противном случае добавляет пару ключ-значение в кэш. Если количество ключей превышает емкость кэша при этой операции, вытесняет наименее используемый (LRU) ключ.\n\nФункции get и put должны работать со средней временной сложностью O(1).",
    starterTemplates: {
      javascript: `class LRUCache {\n    constructor(capacity) {\n        \n    }\n    \n    get(key) {\n        \n    }\n    \n    put(key, value) {\n        \n    }\n}`,
      python: `class LRUCache:\n    def __init__(self, capacity: int):\n        pass\n        \n    def get(self, key: int) -> int:\n        pass\n        \n    def put(self, key: int, value: int) -> None:\n        pass`
    },
    testCases: [
      { input: '["LRUCache", "put", "put", "get", "put", "get", "put", "get", "get", "get"]\\n[[2], [1, 1], [2, 2], [1], [3, 3], [2], [4, 4], [1], [3], [4]]', expected: '[null, null, null, 1, null, -1, null, -1, 3, 4]', displayInput: "Cache operations with capacity 2" }
    ],
    hints: [
      "Чтобы добиться O(1) сложности операций, объедините хэш-таблицу (Map) с двусвязным списком.",
      "Хэш-таблица будет связывать ключи с узлами списка для поиска за O(1), а двусвязный список будет отслеживать порядок использования элементов."
    ]
  }
];
