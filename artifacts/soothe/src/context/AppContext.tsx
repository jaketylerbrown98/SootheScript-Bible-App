import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Tab = "home" | "soothe" | "prayer" | "journal" | "calendar" | "account";
type Theme = "light" | "dark" | "system";
type TextSize = "normal" | "large";
export type BibleTranslation = "KJV" | "NIV" | "ESV" | "NKJV" | "NLT" | "CSB" | "NASB" | "AMP" | "MSG";

interface AppContextType {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  selectedEmotions: string[];
  toggleEmotion: (emotion: string) => void;
  clearEmotions: () => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  isDark: boolean;
  textSize: TextSize;
  setTextSize: (s: TextSize) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
  reminderTime: string;
  setReminderTime: (t: string) => void;
  readingReminders: boolean;
  setReadingReminders: (v: boolean) => void;
  bibleTranslation: BibleTranslation;
  setBibleTranslation: (t: BibleTranslation) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

function getSystemDark() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);

  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem("soothe_theme") as Theme) ?? "light";
  });
  const [systemDark, setSystemDark] = useState(getSystemDark);
  const [textSize, setTextSizeState] = useState<TextSize>(() => {
    return (localStorage.getItem("soothe_text_size") as TextSize) ?? "normal";
  });
  const [notificationsEnabled, setNotificationsEnabledState] = useState(() => {
    return localStorage.getItem("soothe_notifications") !== "false";
  });
  const [reminderTime, setReminderTimeState] = useState(() => {
    return localStorage.getItem("soothe_reminder_time") ?? "09:00";
  });
  const [readingReminders, setReadingRemindersState] = useState(() => {
    return localStorage.getItem("soothe_reading_reminders") !== "false";
  });
  const [bibleTranslation, setBibleTranslationState] = useState<BibleTranslation>(() => {
    return (localStorage.getItem("soothe_bible_translation") as BibleTranslation) ?? "KJV";
  });

  const isDark = theme === "dark" || (theme === "system" && systemDark);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    if (textSize === "large") {
      root.style.fontSize = "18px";
    } else {
      root.style.fontSize = "";
    }
  }, [textSize]);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    localStorage.setItem("soothe_theme", t);
  };

  const setTextSize = (s: TextSize) => {
    setTextSizeState(s);
    localStorage.setItem("soothe_text_size", s);
  };

  const setNotificationsEnabled = (v: boolean) => {
    setNotificationsEnabledState(v);
    localStorage.setItem("soothe_notifications", String(v));
  };

  const setReminderTime = (t: string) => {
    setReminderTimeState(t);
    localStorage.setItem("soothe_reminder_time", t);
  };

  const setReadingReminders = (v: boolean) => {
    setReadingRemindersState(v);
    localStorage.setItem("soothe_reading_reminders", String(v));
  };

  const setBibleTranslation = (t: BibleTranslation) => {
    setBibleTranslationState(t);
    localStorage.setItem("soothe_bible_translation", t);
  };

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions((prev) => {
      if (prev.includes(emotion)) return prev.filter((e) => e !== emotion);
      if (prev.length >= 3) return [...prev.slice(1), emotion];
      return [...prev, emotion];
    });
  };

  const clearEmotions = () => setSelectedEmotions([]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        selectedEmotions,
        toggleEmotion,
        clearEmotions,
        theme,
        setTheme,
        isDark,
        textSize,
        setTextSize,
        notificationsEnabled,
        setNotificationsEnabled,
        reminderTime,
        setReminderTime,
        readingReminders,
        setReadingReminders,
        bibleTranslation,
        setBibleTranslation,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
