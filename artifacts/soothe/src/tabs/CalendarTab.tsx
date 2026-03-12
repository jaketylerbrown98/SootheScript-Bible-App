import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, addMonths, subMonths,
} from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { useGetUserStreak, useListJournalEntries, useGetJournalEntryByDate } from "@workspace/api-client-react";
import { ChevronLeft, ChevronRight, Flame, Trophy, Calendar as CalendarIcon, BookOpen, Loader2, X, Lock } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { AdBanner } from "@/components/AdBanner";
import { PremiumModal } from "@/components/PremiumModal";
import { useIsPremium } from "@/hooks/use-premium";
import { getReadingForDate, getReadingForDay, getDayOfYear, type DailyReading } from "@/data/bibleReadingPlan";

type Tab = "streak" | "journal" | "bible";

const TABS: { id: Tab; label: string; icon: React.ReactNode; desc: string; color: string }[] = [
  { id: "streak",  label: "Streak Tracker",              icon: <Flame  className="w-6 h-6" />, desc: "See your daily check-in streak and longest run",            color: "text-orange-500" },
  { id: "journal", label: "Journal Tracker",             icon: <BookOpen className="w-6 h-6" />, desc: "Browse days you've written and re-read past entries",     color: "text-primary" },
  { id: "bible",   label: "Daily Bible Reading Tracker", icon: <CalendarIcon className="w-6 h-6" />, desc: "Follow the 365-day plan from Genesis to Revelation", color: "text-emerald-500" },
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
  const queryClient = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedReading, setSelectedReading] = useState<DailyReading | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });
  const todayReading = useMemo(() => getReadingForDate(today), []);

  const selectedDateStr = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;

  const { data: noteData } = useQuery({
    queryKey: ["bible-note", selectedDateStr],
    queryFn: async () => {
      const res = await fetch(`/api/bible-notes/${selectedDateStr}`, { credentials: "include" });
      if (!res.ok) return { note: null };
      return res.json();
    },
    enabled: !!selectedDateStr,
  });

  useEffect(() => {
    setNoteContent(noteData?.note?.content ?? "");
    setNoteSaved(false);
  }, [noteData]);

  const saveMutation = useMutation({
    mutationFn: async (content: string) => {
      await fetch("/api/bible-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ date: selectedDateStr, content }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bible-note", selectedDateStr] });
      setNoteSaved(true);
      setTimeout(() => setNoteSaved(false), 2000);
    },
  });

  const handleNoteChange = useCallback((value: string) => {
    setNoteContent(value);
    setNoteSaved(false);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveMutation.mutate(value);
    }, 1200);
  }, [saveMutation]);

  const handleSelectDate = (date: Date, reading: DailyReading, isSelected: boolean) => {
    if (isSelected) {
      setSelectedDate(null);
      setSelectedReading(null);
    } else {
      setSelectedDate(date);
      setSelectedReading(reading);
    }
  };

  return (
    <div className="space-y-4">
      {/* Today's reading card */}
      <div className="glass-card rounded-2xl p-4 border-l-4 border-emerald-500">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">Today's Reading · Day {todayReading.day} of 365</p>
        <p className="font-semibold text-foreground text-sm leading-snug">{todayReading.label}</p>
        <p className="text-xs text-muted-foreground mt-1">Genesis 1:1 → Revelation 22:21</p>
      </div>

      <div className="glass-panel rounded-3xl p-5">
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground text-center mb-3">Tap any date to see its reading</p>
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
        />
        <CalendarGrid>
          {blanks.map((_, i) => <div key={`b${i}`} />)}
          {days.map((date) => {
            const isToday = isSameDay(date, today);
            const reading = getReadingForDate(date);
            const isSelected = selectedReading?.day === reading.day;

            return (
              <button
                key={date.toISOString()}
                onClick={() => handleSelectDate(date, reading, isSelected)}
                title={reading.label}
                className={`relative h-10 flex flex-col items-center justify-center rounded-full text-sm transition-all hover:bg-secondary cursor-pointer
                  ${isSelected ? "bg-emerald-500 text-white font-bold" : "text-foreground"}
                  ${isToday && !isSelected ? "border-2 border-emerald-500 text-emerald-600 font-bold" : ""}`}
              >
                {format(date, "d")}
                <div className={`absolute bottom-0.5 w-1 h-1 rounded-full transition-colors
                  ${isSelected ? "bg-white/70" : "bg-emerald-500/50"}`} />
              </button>
            );
          })}
        </CalendarGrid>
      </div>

      {/* Fixed bottom overlay — always visible when a day is selected */}
      <AnimatePresence>
        {selectedReading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-4 bottom-24 z-50 glass-card rounded-3xl p-5 shadow-2xl border border-white/30"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Daily Bible Reading Tracker</p>
                <p className="font-semibold text-foreground mt-0.5">Day {selectedReading.day} of 365</p>
              </div>
              <button onClick={() => { setSelectedDate(null); setSelectedReading(null); }} className="p-1.5 rounded-full hover:bg-secondary mt-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 mb-4">
              {selectedReading.passages.map((p, i) => (
                <div key={i} className="flex items-center gap-3 bg-secondary/50 rounded-xl px-3 py-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-foreground font-medium text-sm">
                    {p.book} <span className="font-normal text-muted-foreground">
                      {p.chapters.includes("–") ? `chapters ${p.chapters}` : `chapter ${p.chapters}`}
                    </span>
                  </span>
                </div>
              ))}
            </div>

            {/* Notes section */}
            <div className="border-t border-border/50 pt-3">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                  <BookOpen className="w-3 h-3" /> Notes
                </p>
                {noteSaved && (
                  <span className="text-[10px] text-emerald-500 font-medium animate-in fade-in">Saved ✓</span>
                )}
                {saveMutation.isPending && (
                  <span className="text-[10px] text-muted-foreground">Saving…</span>
                )}
              </div>
              <textarea
                value={noteContent}
                onChange={(e) => handleNoteChange(e.target.value)}
                placeholder="Jot down your thoughts on today's reading…"
                rows={3}
                className="w-full bg-secondary/40 rounded-xl px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all"
              />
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
  const [activeTab, setActiveTab] = useState<Tab | null>(null);
  const [showPremiumModal, setShowPremiumModal] = useState(false);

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

      {/* Active tab header with back button */}
      {activeTab && (
        <div className="flex items-center gap-3 mb-5">
          <button
            onClick={() => setActiveTab(null)}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <h2 className="text-base font-semibold text-foreground">
            {TABS.find(t => t.id === activeTab)?.label}
          </h2>
        </div>
      )}

      {/* Picker landing — shown when no tab is selected */}
      {!activeTab && (
        <AnimatePresence mode="wait">
          <motion.div
            key="picker"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-serif font-medium text-foreground mb-1">Your Journey</h2>
              <p className="text-sm text-muted-foreground">Choose a calendar to view</p>
            </div>
            <div className="space-y-3">
              {TABS.map((t) => {
                const isBibleLocked = t.id === "bible" && !isPremium;
                return (
                  <button
                    key={t.id}
                    onClick={() => isBibleLocked ? setShowPremiumModal(true) : setActiveTab(t.id)}
                    className="w-full glass-card rounded-2xl p-5 flex items-center gap-4 text-left hover:scale-[1.01] active:scale-[0.99] transition-all shadow-sm hover:shadow-md"
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center bg-secondary shrink-0 ${t.color}`}>
                      {t.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground text-sm">{t.label}</p>
                        {isBibleLocked && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            <Lock className="w-2.5 h-2.5" /> Premium
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{t.desc}</p>
                    </div>
                    {isBibleLocked
                      ? <Lock className="w-5 h-5 text-primary/40 shrink-0" />
                      : <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Tab content */}
      <AnimatePresence mode="wait">
        {activeTab && (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.18 }}
          >
            {activeTab === "streak"  && <StreakCalendar streakData={streakData} />}
            {activeTab === "journal" && <JournalCalendar journalData={journalData} />}
            {activeTab === "bible"   && <BibleCalendar />}
          </motion.div>
        )}
      </AnimatePresence>

      {!isPremium && <AdBanner className="py-2 px-4 mt-6" />}

      <PremiumModal open={showPremiumModal} onClose={() => setShowPremiumModal(false)} />
    </div>
  );
}
