import { useState, useMemo } from "react";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, addMonths, subMonths, getDaysInMonth,
} from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserStreak, useListJournalEntries, useGetJournalEntryByDate } from "@workspace/api-client-react";
import { ChevronLeft, ChevronRight, Flame, Trophy, Calendar as CalendarIcon, BookOpen, Loader2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";
import { getReadingForDate, getReadingForDay, getDayOfYear, type DailyReading } from "@/data/bibleReadingPlan";

type Tab = "streak" | "journal" | "bible";

const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "streak",  label: "Streak",  icon: <Flame  className="w-3.5 h-3.5" /> },
  { id: "journal", label: "Journal", icon: <BookOpen className="w-3.5 h-3.5" /> },
  { id: "bible",   label: "Bible",   icon: <CalendarIcon className="w-3.5 h-3.5" /> },
];

function MonthNav({
  current,
  onPrev,
  onNext,
}: {
  current: Date;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="flex items-center justify-between mb-5">
      <button onClick={onPrev} className="p-2 hover:bg-secondary rounded-full transition-colors">
        <ChevronLeft className="w-5 h-5 text-foreground" />
      </button>
      <h2 className="text-lg font-semibold text-foreground tracking-tight">
        {format(current, "MMMM yyyy")}
      </h2>
      <button onClick={onNext} className="p-2 hover:bg-secondary rounded-full transition-colors">
        <ChevronRight className="w-5 h-5 text-foreground" />
      </button>
    </div>
  );
}

const DAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function CalendarGrid({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="grid grid-cols-7 gap-y-1 text-center mb-1">
        {DAY_HEADERS.map((d) => (
          <div key={d} className="text-[10px] font-semibold text-muted-foreground py-1">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1">{children}</div>
    </>
  );
}

// ─── Streak Sub-tab ──────────────────────────────────────────────────────────
function StreakCalendar({ streakData }: { streakData: any }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

  return (
    <div className="space-y-6">
      {streakData && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: <Flame className="w-5 h-5 text-orange-500" />, value: streakData.currentStreak, label: "Current" },
            { icon: <Trophy className="w-5 h-5 text-yellow-500" />, value: streakData.longestStreak, label: "Longest" },
            { icon: <CalendarIcon className="w-5 h-5 text-primary" />, value: streakData.totalDays, label: "Total" },
          ].map((s) => (
            <div key={s.label} className="glass-card rounded-2xl p-4 flex flex-col items-center text-center gap-1">
              {s.icon}
              <span className="text-xl font-bold text-foreground">{s.value}</span>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</span>
            </div>
          ))}
        </div>
      )}

      <div className="glass-panel rounded-3xl p-5">
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
        />
        <CalendarGrid>
          {blanks.map((_, i) => <div key={`b${i}`} />)}
          {days.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const hasCheckin = streakData?.checkinDates?.includes(dateStr);
            const isToday = isSameDay(date, new Date());
            return (
              <div
                key={dateStr}
                className={`relative h-10 flex flex-col items-center justify-center rounded-full text-sm
                  ${isToday ? "border border-orange-400 font-bold text-orange-500" : "text-foreground"}
                  ${hasCheckin ? "bg-orange-400/15" : ""}`}
              >
                {format(date, "d")}
                {hasCheckin && (
                  <div className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-orange-400" />
                )}
              </div>
            );
          })}
        </CalendarGrid>
        <div className="flex justify-center gap-5 mt-5 pt-4 border-t border-border/50 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-orange-400" /> Check-in day
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Journal Sub-tab ─────────────────────────────────────────────────────────
function JournalCalendar({ journalData }: { journalData: any }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { isAuthenticated } = useAuth();

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

  const { data: selectedEntryData, isFetching } = useGetJournalEntryByDate(
    selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    { query: { enabled: !!selectedDate && isAuthenticated } }
  );

  const totalEntries = journalData?.entries?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-4 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-primary" />
        </div>
        <div>
          <p className="text-xl font-bold text-foreground">{totalEntries}</p>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">Journal Entries</p>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-5">
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
        />
        <CalendarGrid>
          {blanks.map((_, i) => <div key={`b${i}`} />)}
          {days.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const hasEntry = journalData?.entries?.some((e: any) => e.date === dateStr);
            const isToday = isSameDay(date, new Date());
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            return (
              <button
                key={dateStr}
                onClick={() => hasEntry ? setSelectedDate(isSelected ? null : date) : undefined}
                className={`relative h-10 flex flex-col items-center justify-center rounded-full text-sm transition-all
                  ${isSelected ? "bg-primary text-primary-foreground font-bold" : ""}
                  ${isToday && !isSelected ? "border border-primary/40 text-primary font-bold" : "text-foreground"}
                  ${hasEntry && !isSelected ? "bg-primary/10 hover:bg-primary/20" : ""}
                  ${!hasEntry ? "opacity-50 cursor-default" : "cursor-pointer"}`}
              >
                {format(date, "d")}
                {hasEntry && (
                  <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? "bg-primary-foreground/80" : "bg-primary"}`} />
                )}
              </button>
            );
          })}
        </CalendarGrid>
        <div className="flex justify-center mt-5 pt-4 border-t border-border/50 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary" /> Has journal entry (tap to read)
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedDate && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass-card rounded-3xl p-5 border border-white/40"
          >
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-border/50">
              <h3 className="font-semibold">{format(selectedDate, "MMMM d, yyyy")}</h3>
              <button onClick={() => setSelectedDate(null)} className="p-1 rounded-full hover:bg-secondary">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-48 overflow-y-auto">
              {isFetching ? (
                <div className="flex justify-center py-6"><Loader2 className="w-5 h-5 animate-spin text-primary" /></div>
              ) : selectedEntryData?.entry ? (
                <p className="whitespace-pre-wrap text-sm text-foreground/90 leading-relaxed">
                  {selectedEntryData.entry.content}
                </p>
              ) : (
                <p className="text-center text-muted-foreground text-sm py-6">No entry for this date.</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Bible Reading Sub-tab ───────────────────────────────────────────────────
function BibleCalendar() {
  const today = new Date();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedReading, setSelectedReading] = useState<DailyReading | null>(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth(); // 0-indexed
  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

  const todayReading = useMemo(() => getReadingForDate(today), []);

  return (
    <div className="space-y-4">
      {/* Today's reading card */}
      <div className="glass-card rounded-2xl p-4 border-l-4 border-primary">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Today's Reading</p>
        <p className="font-semibold text-foreground text-sm leading-snug">{todayReading.label}</p>
        <p className="text-xs text-muted-foreground mt-1">Day {todayReading.day} of 365 · Genesis → Revelation</p>
      </div>

      <div className="glass-panel rounded-3xl p-5">
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
        />
        <CalendarGrid>
          {blanks.map((_, i) => <div key={`b${i}`} />)}
          {days.map((date) => {
            const isToday = isSameDay(date, today);
            const isPast = date < today;
            const reading = getReadingForDate(date);
            const isSelected = selectedReading?.day === reading.day;

            return (
              <button
                key={date.toISOString()}
                onClick={() => setSelectedReading(isSelected ? null : reading)}
                title={reading.label}
                className={`relative h-10 flex flex-col items-center justify-center rounded-full text-sm transition-all hover:bg-secondary
                  ${isSelected ? "bg-primary text-primary-foreground font-bold" : ""}
                  ${isToday && !isSelected ? "border border-primary/50 text-primary font-bold" : "text-foreground"}
                  ${isPast && !isToday && !isSelected ? "text-muted-foreground" : ""}`}
              >
                {format(date, "d")}
                <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full transition-colors
                  ${isSelected ? "bg-primary-foreground/80" : isPast || isToday ? "bg-primary/60" : "bg-muted-foreground/30"}`} />
              </button>
            );
          })}
        </CalendarGrid>

        <div className="flex justify-center gap-5 mt-5 pt-4 border-t border-border/50 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary/60" /> Read
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-muted-foreground/30" /> Upcoming
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedReading && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="glass-card rounded-3xl p-5 border border-white/40"
          >
            <div className="flex justify-between items-center mb-3">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Day {selectedReading.day} of 365</p>
              <button onClick={() => setSelectedReading(null)} className="p-1 rounded-full hover:bg-secondary">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              {selectedReading.passages.map((p, i) => (
                <div key={i} className="flex items-baseline gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span className="text-foreground font-medium text-sm">
                    {p.book} <span className="font-normal text-muted-foreground">{p.chapters}</span>
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main CalendarTab ────────────────────────────────────────────────────────
export function CalendarTab() {
  const { isAuthenticated, login } = useAuth();
  const isPremium = useIsPremium();
  const [activeTab, setActiveTab] = useState<Tab>("streak");

  const { data: streakData } = useGetUserStreak({ query: { enabled: isAuthenticated } });
  const { data: journalData } = useListJournalEntries({ query: { enabled: isAuthenticated } });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <CalendarIcon className="w-16 h-16 text-primary/30 mb-6" />
        <h2 className="text-2xl font-serif text-foreground font-medium mb-3">Your Journey</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">
          Sign in to track your streaks, view your journal, and follow your Bible reading plan.
        </p>
        <button
          onClick={login}
          className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Sign In to Access
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 pt-8 px-5 max-w-md mx-auto animate-in fade-in duration-500">
      {/* Subtab Switcher */}
      <div className="flex gap-1 bg-secondary rounded-2xl p-1 mb-6">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition-all
              ${activeTab === t.id
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"}`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          {activeTab === "streak"  && <StreakCalendar streakData={streakData} />}
          {activeTab === "journal" && <JournalCalendar journalData={journalData} />}
          {activeTab === "bible"   && <BibleCalendar />}
        </motion.div>
      </AnimatePresence>

      {!isPremium && <AdBanner className="py-2 px-4 mt-6" />}
    </div>
  );
}
