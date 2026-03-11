import { useEffect, useState } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserStreak, useRecordDailyCheckin, useListJournalEntries } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Flame, BookOpen, Quote } from "lucide-react";

export function HomeTab() {
  const { user, isAuthenticated, login } = useAuth();
  const [timeOfDay, setTimeOfDay] = useState<"morning" | "midday" | "evening">("morning");

  const { data: streakData } = useGetUserStreak({
    query: { enabled: isAuthenticated }
  });

  const { data: journalData } = useListJournalEntries({
    query: { enabled: isAuthenticated }
  });

  const { mutate: checkin } = useRecordDailyCheckin();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setTimeOfDay("morning");
    else if (hour >= 12 && hour < 18) setTimeOfDay("midday");
    else setTimeOfDay("evening");

    // Record check-in if authenticated
    if (isAuthenticated) {
      checkin({});
    }
  }, [isAuthenticated, checkin]);

  const images = {
    morning: `${import.meta.env.BASE_URL}images/sunrise.png`,
    midday: `${import.meta.env.BASE_URL}images/midday.png`,
    evening: `${import.meta.env.BASE_URL}images/moonlight.png`,
  };

  const greetings = {
    morning: `Good morning, ${user?.firstName || "friend"}. A new day of grace awaits.`,
    midday: `Midday peace be with you, ${user?.firstName || "friend"}.`,
    evening: `Good evening, ${user?.firstName || "friend"}. Rest in His presence.`,
  };

  return (
    <div className="min-h-screen pb-24 animate-in fade-in duration-700">
      {/* Hero Header */}
      <div className="relative h-[45vh] w-full overflow-hidden rounded-b-[2.5rem] shadow-xl">
        <motion.img 
          initial={{ scale: 1.05 }}
          animate={{ scale: 1 }}
          transition={{ duration: 10, ease: "easeOut" }}
          src={images[timeOfDay]} 
          alt={`${timeOfDay} landscape`}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-black/20" />
        
        <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/40">
              <span className="text-white font-serif text-lg leading-none">+</span>
            </div>
            <span className="text-white font-bold tracking-tight text-xl text-glow">SootheScript</span>
          </div>
          
          {!isAuthenticated && (
            <button 
              onClick={login}
              className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/40 text-white text-sm font-medium hover:bg-white/30 transition-colors"
            >
              Sign In
            </button>
          )}
        </div>

        <div className="absolute bottom-10 left-6 right-6 z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-4xl font-serif text-foreground font-medium max-w-sm leading-tight"
          >
            {greetings[timeOfDay]}
          </motion.h1>
        </div>
      </div>

      <div className="max-w-md mx-auto px-6 pt-8 space-y-6">
        {/* Quick Stats */}
        {isAuthenticated && streakData && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{streakData.currentStreak}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">Day Streak</p>
              </div>
            </div>
            
            <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground leading-none">{journalData?.entries.length || 0}</p>
                <p className="text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider">Entries</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Daily Quote */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-panel rounded-3xl p-8 relative mt-8"
        >
          <Quote className="absolute top-6 left-6 w-8 h-8 text-primary/20" />
          <div className="relative z-10 text-center space-y-4">
            <p className="font-serif text-xl md:text-2xl text-foreground leading-relaxed italic">
              "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid."
            </p>
            <p className="text-sm font-bold text-primary tracking-widest uppercase">
              John 14:27
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
