import React, { createContext, useContext, useState, ReactNode } from "react";

type Tab = "home" | "soothe" | "prayer" | "journal" | "calendar";

interface AppContextType {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  selectedEmotions: string[];
  toggleEmotion: (emotion: string) => void;
  clearEmotions: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions((prev) => {
      if (prev.includes(emotion)) {
        return prev.filter((e) => e !== emotion);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), emotion]; // Remove oldest, add new
      }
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
