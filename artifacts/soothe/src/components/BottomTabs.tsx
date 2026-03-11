import { Home, Sparkles, HandHeart, BookHeart, CalendarDays } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { motion } from "framer-motion";

export function BottomTabs() {
  const { activeTab, setActiveTab } = useAppContext();

  const tabs = [
    { id: "home", label: "Home", icon: Home },
    { id: "soothe", label: "Soothe", icon: Sparkles },
    { id: "prayer", label: "Prayer", icon: HandHeart },
    { id: "journal", label: "Journal", icon: BookHeart },
    { id: "calendar", label: "Calendar", icon: CalendarDays },
  ] as const;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-safe-offset-4 pt-2 bg-white/80 dark:bg-black/60 backdrop-blur-2xl border-t border-border shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
      <div className="max-w-md mx-auto flex justify-between items-center pb-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-colors outline-none tap-highlight-transparent"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-primary/10 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <Icon 
                  className={`w-6 h-6 transition-all duration-300 ${
                    isActive ? "text-primary stroke-[2.5px] scale-110" : "text-muted-foreground stroke-[1.5px]"
                  }`} 
                />
                <span className={`text-[10px] font-medium transition-all duration-300 ${
                  isActive ? "text-primary" : "text-muted-foreground"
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
