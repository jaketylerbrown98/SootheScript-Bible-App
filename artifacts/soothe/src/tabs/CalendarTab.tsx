import { useState } from "react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserStreak, useListJournalEntries, useGetJournalEntryByDate } from "@workspace/api-client-react";
import { ChevronLeft, ChevronRight, Flame, Trophy, Calendar as CalendarIcon, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";

export function CalendarTab() {
  const { isAuthenticated, login } = useAuth();
  const isPremium = useIsPremium();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const { data: streakData } = useGetUserStreak({
    query: { enabled: isAuthenticated }
  });

  const { data: journalData } = useListJournalEntries({
    query: { enabled: isAuthenticated }
  });

  const { data: selectedEntryData, isFetching } = useGetJournalEntryByDate(
    selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    { query: { enabled: !!selectedDate && isAuthenticated } }
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <CalendarIcon className="w-16 h-16 text-primary/30 mb-6" />
        <h2 className="text-2xl font-serif text-foreground font-medium mb-3">Your Journey</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">Sign in to track your streaks, view your check-ins, and read past journal entries.</p>
        <button 
          onClick={login}
          className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Sign In to Access
        </button>
      </div>
    );
  }

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  // Offset for first day of month to align grid
  const startDayOffset = days[0].getDay();
  const blanks = Array.from({ length: startDayOffset }).map((_, i) => i);

  return (
    <div className="min-h-screen pb-28 pt-8 px-6 max-w-md mx-auto animate-in fade-in duration-500">
      
      {/* Streak Stats */}
      {streakData && (
        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center text-center">
            <Flame className="w-6 h-6 text-orange-500 mb-2" />
            <span className="text-xl font-bold text-foreground">{streakData.currentStreak}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">Current</span>
          </div>
          <div className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center text-center">
            <Trophy className="w-6 h-6 text-yellow-500 mb-2" />
            <span className="text-xl font-bold text-foreground">{streakData.longestStreak}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">Longest</span>
          </div>
          <div className="glass-card rounded-2xl p-4 flex flex-col items-center justify-center text-center">
            <CalendarIcon className="w-6 h-6 text-primary mb-2" />
            <span className="text-xl font-bold text-foreground">{streakData.totalDays}</span>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">Total</span>
          </div>
        </div>
      )}

      {/* Calendar UI */}
      <div className="glass-panel rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <button onClick={prevMonth} className="p-2 hover:bg-secondary rounded-full transition-colors">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h2 className="text-xl font-semibold text-foreground tracking-tight">
            {format(currentMonth, "MMMM yyyy")}
          </h2>
          <button onClick={nextMonth} className="p-2 hover:bg-secondary rounded-full transition-colors">
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-y-4 text-center mb-2">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(d => (
            <div key={d} className="text-xs font-semibold text-muted-foreground">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-2 gap-x-1">
          {blanks.map(b => <div key={`blank-${b}`} />)}
          
          {days.map((date, i) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const hasCheckin = streakData?.checkinDates.includes(dateStr);
            const hasJournal = journalData?.entries.some(e => e.date === dateStr);
            const isToday = isSameDay(date, new Date());
            const isSelected = selectedDate && isSameDay(date, selectedDate);

            return (
              <button
                key={i}
                onClick={() => setSelectedDate(date)}
                className={`
                  relative h-10 w-full flex items-center justify-center rounded-full text-sm transition-all
                  ${isSelected ? "bg-primary text-primary-foreground font-bold" : "hover:bg-secondary"}
                  ${isToday && !isSelected ? "text-primary font-bold border border-primary/30" : "text-foreground"}
                `}
              >
                {format(date, "d")}
                
                {/* Dots indicator container */}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                  {hasCheckin && <div className={`w-1 h-1 rounded-full ${isSelected ? "bg-primary-foreground/80" : "bg-orange-400"}`} />}
                  {hasJournal && <div className={`w-1 h-1 rounded-full ${isSelected ? "bg-primary-foreground/80" : "bg-primary"}`} />}
                </div>
              </button>
            )
          })}
        </div>
        
        <div className="flex justify-center gap-6 mt-6 pt-6 border-t border-border/50 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-400" /> Check-in
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" /> Journal
          </div>
        </div>
      </div>

      {/* Entry Modal Overlay */}
      <AnimatePresence>
        {selectedDate && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-4 bottom-24 z-50 glass-card rounded-3xl p-6 shadow-2xl border border-white/40"
          >
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-border/50">
              <h3 className="font-semibold text-lg">{format(selectedDate, "MMMM d, yyyy")}</h3>
              <button onClick={() => setSelectedDate(null)} className="p-1 rounded-full bg-secondary hover:bg-secondary/80">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="max-h-[40vh] overflow-y-auto pr-2">
              {isFetching ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : selectedEntryData?.entry ? (
                <p className="whitespace-pre-wrap text-foreground/90 leading-relaxed">
                  {selectedEntryData.entry.content}
                </p>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No journal entry for this date.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isPremium && <AdBanner className="py-2 px-4" />}
    </div>
  );
}
