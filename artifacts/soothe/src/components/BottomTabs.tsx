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
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-purple-100 shadow-[0_-2px_20px_rgba(120,90,200,0.08)]">
      <div className="max-w-md mx-auto flex justify-between items-center px-2 pt-2 pb-safe-offset-3 pb-3">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center w-16 h-14 rounded-2xl transition-all outline-none"
            >
              {isActive && (
                <motion.div
                  layoutId="activeTabIndicator"
                  className="absolute inset-0 bg-primary/12 rounded-xl"
                  initial={false}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              
              <div className="relative z-10 flex flex-col items-center gap-1">
                <Icon 
                  className={`w-6 h-6 transition-all duration-200 ${
                    isActive 
                      ? "text-primary stroke-[2.5px] scale-110" 
                      : "text-purple-400 stroke-[1.8px]"
                  }`} 
                />
                <span className={`text-[10px] font-semibold transition-all duration-200 ${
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
