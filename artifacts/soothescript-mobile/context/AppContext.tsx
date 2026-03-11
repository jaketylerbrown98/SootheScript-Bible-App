import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type BibleTranslation =
  | "KJV"
  | "NIV"
  | "ESV"
  | "NKJV"
  | "NLT"
  | "CSB"
  | "NASB"
  | "AMP"
  | "MSG";

interface AppContextType {
  selectedEmotions: string[];
  toggleEmotion: (emotion: string) => void;
  clearEmotions: () => void;
  bibleTranslation: BibleTranslation;
  setBibleTranslation: (t: BibleTranslation) => void;
  textSizeLarge: boolean;
  setTextSizeLarge: (v: boolean) => void;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (v: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [bibleTranslation, setBibleTranslationState] =
    useState<BibleTranslation>("KJV");
  const [textSizeLarge, setTextSizeLargeState] = useState(false);
  const [notificationsEnabled, setNotificationsEnabledState] = useState(true);

  useEffect(() => {
    AsyncStorage.multiGet([
      "soothe_translation",
      "soothe_text_size_large",
      "soothe_notifications",
    ]).then((pairs) => {
      const map = Object.fromEntries(pairs);
      if (map["soothe_translation"])
        setBibleTranslationState(map["soothe_translation"] as BibleTranslation);
      if (map["soothe_text_size_large"] !== null)
        setTextSizeLargeState(map["soothe_text_size_large"] === "true");
      if (map["soothe_notifications"] !== null)
        setNotificationsEnabledState(map["soothe_notifications"] !== "false");
    });
  }, []);

  const toggleEmotion = useCallback((emotion: string) => {
    setSelectedEmotions((prev) => {
      if (prev.includes(emotion)) return prev.filter((e) => e !== emotion);
      if (prev.length >= 3) return [...prev.slice(1), emotion];
      return [...prev, emotion];
    });
  }, []);

  const clearEmotions = useCallback(() => setSelectedEmotions([]), []);

  const setBibleTranslation = useCallback((t: BibleTranslation) => {
    setBibleTranslationState(t);
    AsyncStorage.setItem("soothe_translation", t);
  }, []);

  const setTextSizeLarge = useCallback((v: boolean) => {
    setTextSizeLargeState(v);
    AsyncStorage.setItem("soothe_text_size_large", String(v));
  }, []);

  const setNotificationsEnabled = useCallback((v: boolean) => {
    setNotificationsEnabledState(v);
    AsyncStorage.setItem("soothe_notifications", String(v));
  }, []);

  return (
    <AppContext.Provider
      value={{
        selectedEmotions,
        toggleEmotion,
        clearEmotions,
        bibleTranslation,
        setBibleTranslation,
        textSizeLarge,
        setTextSizeLarge,
        notificationsEnabled,
        setNotificationsEnabled,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
