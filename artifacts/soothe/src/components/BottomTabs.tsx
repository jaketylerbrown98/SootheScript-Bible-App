import { Home, Sparkles, HandHeart, BookHeart, CalendarDays, UserCircle2 } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { motion } from "framer-motion";

export function BottomTabs() {
  const { activeTab, setActiveTab, isDark } = useAppContext();

  const tabs = [
    { id: "home",     label: "Home",     icon: Home },
    { id: "soothe",   label: "Soothe",   icon: Sparkles },
    { id: "prayer",   label: "Prayer",   icon: HandHeart },
    { id: "journal",  label: "Journal",  icon: BookHeart },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
    { id: "account",  label: "Account",  icon: UserCircle2 },
  ] as const;

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-50 border-t shadow-[0_-2px_20px_rgba(120,90,200,0.08)] transition-colors
      ${isDark ? "bg-gray-950 border-purple-900/40" : "bg-white border-purple-100"}`}>
      <div className="max-w-sm mx-auto flex justify-between items-center px-1 pt-2 pb-safe-offset-2 pb-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all outline-none"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-primary/12 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}

              <div className="relative z-10 flex flex-col items-center gap-0.5">
                <Icon
                  className={`w-5 h-5 transition-all duration-200 ${
                    isActive
                      ? "text-primary stroke-[2.5px] scale-110"
                      : isDark ? "text-purple-400 stroke-[1.8px]" : "text-purple-400 stroke-[1.8px]"
                  }`}
                />
                <span className={`text-[9px] font-semibold transition-all duration-200 ${
                  isActive ? "text-primary" : "text-purple-400"
                }`}>
                  {tab.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
