import { Feather } from "@expo/vector-icons";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import * as Linking from "expo-linking";
import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetJournalEntryByDate,
  useGetUserStreak,
  useListJournalEntries,
} from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";
import { getReadingForDate, getDayOfYear, type DailyReading } from "@/data/bibleReadingPlan";

type Tab = "streak" | "journal" | "bible";

const DAY_HEADERS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function TabBar({
  active,
  onChange,
  theme,
}: {
  active: Tab;
  onChange: (t: Tab) => void;
  theme: typeof Colors.light;
}) {
  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "streak", label: "Streak", icon: "zap" },
    { id: "journal", label: "Journal", icon: "book-open" },
    { id: "bible", label: "Bible", icon: "book" },
  ];
  return (
    <View style={[styles.tabBar, { backgroundColor: theme.surfaceSecondary }]}>
      {tabs.map((t) => (
        <Pressable
          key={t.id}
          onPress={() => onChange(t.id)}
          style={[
            styles.tabBarItem,
            active === t.id && [styles.tabBarItemActive, { backgroundColor: theme.surface }],
          ]}
        >
          <Feather
            name={t.icon as any}
            size={13}
            color={active === t.id ? theme.tint : theme.textSecondary}
          />
          <Text
            style={[
              styles.tabBarLabel,
              { color: active === t.id ? theme.tint : theme.textSecondary },
              active === t.id && { fontFamily: "Inter_700Bold" },
            ]}
          >
            {t.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function MonthNav({
  current,
  onPrev,
  onNext,
  theme,
}: {
  current: Date;
  onPrev: () => void;
  onNext: () => void;
  theme: typeof Colors.light;
}) {
  return (
    <View style={styles.monthNav}>
      <Pressable onPress={onPrev} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
        <Feather name="chevron-left" size={20} color={theme.text} />
      </Pressable>
      <Text style={[styles.monthTitle, { color: theme.text }]}>
        {format(current, "MMMM yyyy")}
      </Text>
      <Pressable onPress={onNext} style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}>
        <Feather name="chevron-right" size={20} color={theme.text} />
      </Pressable>
    </View>
  );
}

// ─── Streak Tab ───────────────────────────────────────────────────────────────
function StreakTab({
  streakData,
  theme,
}: {
  streakData: any;
  theme: typeof Colors.light;
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

  return (
    <View style={{ gap: 16 }}>
      {streakData && (
        <View style={styles.statsRow}>
          {[
            { icon: "zap", color: "#f97316", bg: "#fff7ed", label: "Current", value: streakData.currentStreak },
            { icon: "award", color: "#eab308", bg: "#fefce8", label: "Longest", value: streakData.longestStreak },
            { icon: "calendar", color: "#7c3aed", bg: "#f5f3ff", label: "Total", value: streakData.totalDays },
          ].map((s) => (
            <View key={s.label} style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
              <View style={[styles.statIcon, { backgroundColor: s.bg }]}>
                <Feather name={s.icon as any} size={16} color={s.color} />
              </View>
              <Text style={[styles.statValue, { color: theme.text }]}>{s.value}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>{s.label}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={[styles.calendarCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
          theme={theme}
        />
        <View style={styles.dayHeaders}>
          {DAY_HEADERS.map((d) => (
            <Text key={d} style={[styles.dayHeader, { color: theme.textSecondary }]}>{d}</Text>
          ))}
        </View>
        <View style={styles.daysGrid}>
          {blanks.map((_, i) => <View key={`b${i}`} style={styles.dayCell} />)}
          {days.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const hasCheckin = streakData?.checkinDates?.includes(dateStr);
            const isToday = isSameDay(date, new Date());
            return (
              <View
                key={dateStr}
                style={[
                  styles.dayCell,
                  hasCheckin && { backgroundColor: "#f97316" + "22", borderRadius: 20 },
                  isToday && { borderWidth: 1.5, borderColor: "#f97316", borderRadius: 20 },
                ]}
              >
                <Text style={[styles.dayNum, { color: isToday ? "#f97316" : theme.text }, isToday && { fontFamily: "Inter_700Bold" }]}>
                  {format(date, "d")}
                </Text>
                {hasCheckin && <View style={[styles.dot, { backgroundColor: "#f97316", position: "absolute", bottom: 3 }]} />}
              </View>
            );
          })}
        </View>
        <View style={[styles.legend, { borderTopColor: theme.border }]}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: "#f97316" }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Check-in day</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── Journal Tab ──────────────────────────────────────────────────────────────
function JournalTab({
  journalData,
  theme,
  insets,
}: {
  journalData: any;
  theme: typeof Colors.light;
  insets: any;
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const { isAuthenticated } = useAuth();

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

  const { data: entryData, isFetching } = useGetJournalEntryByDate(
    selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    { query: { enabled: !!selectedDate && isAuthenticated } }
  );

  const totalEntries = journalData?.entries?.length ?? 0;

  return (
    <View style={{ gap: 16 }}>
      <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder, flexDirection: "row", gap: 12, alignItems: "center" }]}>
        <View style={[styles.statIcon, { backgroundColor: theme.surfaceSecondary }]}>
          <Feather name="book-open" size={18} color={theme.tint} />
        </View>
        <View>
          <Text style={[styles.statValue, { color: theme.text }]}>{totalEntries}</Text>
          <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Journal Entries</Text>
        </View>
      </View>

      <View style={[styles.calendarCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
          theme={theme}
        />
        <View style={styles.dayHeaders}>
          {DAY_HEADERS.map((d) => (
            <Text key={d} style={[styles.dayHeader, { color: theme.textSecondary }]}>{d}</Text>
          ))}
        </View>
        <View style={styles.daysGrid}>
          {blanks.map((_, i) => <View key={`b${i}`} style={styles.dayCell} />)}
          {days.map((date) => {
            const dateStr = format(date, "yyyy-MM-dd");
            const hasEntry = journalData?.entries?.some((e: any) => e.date === dateStr);
            const isToday = isSameDay(date, new Date());
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            return (
              <Pressable
                key={dateStr}
                onPress={() => hasEntry && setSelectedDate(isSelected ? null : date)}
                style={[
                  styles.dayCell,
                  isSelected && { backgroundColor: theme.tint, borderRadius: 20 },
                  !isSelected && hasEntry && { backgroundColor: theme.tint + "22", borderRadius: 20 },
                  isToday && !isSelected && { borderWidth: 1.5, borderColor: theme.tint, borderRadius: 20 },
                ]}
              >
                <Text style={[styles.dayNum, {
                  color: isSelected ? "#fff" : isToday ? theme.tint : hasEntry ? theme.tint : theme.textSecondary,
                }]}>
                  {format(date, "d")}
                </Text>
                {hasEntry && <View style={[styles.dot, { backgroundColor: isSelected ? "rgba(255,255,255,0.8)" : theme.tint, position: "absolute", bottom: 3 }]} />}
              </Pressable>
            );
          })}
        </View>
        <View style={[styles.legend, { borderTopColor: theme.border }]}>
          <View style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: theme.tint }]} />
            <Text style={[styles.legendText, { color: theme.textSecondary }]}>Has journal entry</Text>
          </View>
        </View>
      </View>

      <Modal
        visible={!!selectedDate}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedDate(null)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setSelectedDate(null)}>
          <Pressable
            style={[styles.modalSheet, { backgroundColor: theme.surface, paddingBottom: insets.bottom + 16 }]}
            onPress={() => {}}
          >
            <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {selectedDate ? format(selectedDate, "MMMM d, yyyy") : ""}
              </Text>
              <Pressable onPress={() => setSelectedDate(null)}>
                <Feather name="x" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 300 }}>
              {isFetching ? (
                <ActivityIndicator color={theme.tint} style={{ marginVertical: 40 }} />
              ) : entryData?.entry ? (
                <Text style={[styles.entryContent, { color: theme.text }]}>{entryData.entry.content}</Text>
              ) : (
                <View style={styles.noEntry}>
                  <Feather name="edit-3" size={28} color={theme.border} />
                  <Text style={[styles.noEntryText, { color: theme.textSecondary }]}>No entry for this date.</Text>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

// ─── Bible Tab ────────────────────────────────────────────────────────────────
function BibleTab({
  theme,
  insets,
}: {
  theme: typeof Colors.light;
  insets: any;
}) {
  const queryClient = useQueryClient();
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedReading, setSelectedReading] = useState<DailyReading | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const todayReading = useMemo(() => getReadingForDate(today), []);
  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const blanks = Array.from({ length: days[0].getDay() });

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
    <View style={{ gap: 16 }}>
      {/* Today's reading */}
      <View style={[styles.bibleCard, { backgroundColor: theme.surface, borderColor: "#10b981" }]}>
        <Text style={[styles.bibleCardLabel, { color: "#10b981" }]}>
          TODAY'S READING · DAY {todayReading.day} OF 365
        </Text>
        <Text style={[styles.bibleCardPassage, { color: theme.text }]}>{todayReading.label}</Text>
        <Text style={[styles.bibleCardMeta, { color: theme.textSecondary }]}>
          Genesis 1:1 → Revelation 22:21
        </Text>
      </View>

      <View style={[styles.calendarCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <Text style={[styles.tapHint, { color: theme.textSecondary }]}>TAP ANY DATE TO SEE ITS READING</Text>
        <MonthNav
          current={currentMonth}
          onPrev={() => setCurrentMonth(subMonths(currentMonth, 1))}
          onNext={() => setCurrentMonth(addMonths(currentMonth, 1))}
          theme={theme}
        />
        <View style={styles.dayHeaders}>
          {DAY_HEADERS.map((d) => (
            <Text key={d} style={[styles.dayHeader, { color: theme.textSecondary }]}>{d}</Text>
          ))}
        </View>
        <View style={styles.daysGrid}>
          {blanks.map((_, i) => <View key={`b${i}`} style={styles.dayCell} />)}
          {days.map((date) => {
            const isToday = isSameDay(date, today);
            const reading = getReadingForDate(date);
            const isSelected = selectedReading?.day === reading.day;
            return (
              <Pressable
                key={date.toISOString()}
                onPress={() => handleSelectDate(date, reading, isSelected)}
                style={[
                  styles.dayCell,
                  isSelected && { backgroundColor: "#10b981", borderRadius: 20 },
                  isToday && !isSelected && { borderWidth: 2, borderColor: "#10b981", borderRadius: 20 },
                ]}
              >
                <Text style={[
                  styles.dayNum,
                  { color: isSelected ? "#fff" : isToday ? "#10b981" : theme.text },
                  (isToday || isSelected) && { fontFamily: "Inter_700Bold" },
                ]}>
                  {format(date, "d")}
                </Text>
                <View style={[
                  styles.dot,
                  {
                    position: "absolute",
                    bottom: 3,
                    backgroundColor: isSelected ? "rgba(255,255,255,0.8)" : "#10b98155",
                  },
                ]} />
              </Pressable>
            );
          })}
        </View>
      </View>

      <Modal
        visible={!!selectedReading}
        transparent
        animationType="slide"
        onRequestClose={() => { setSelectedDate(null); setSelectedReading(null); }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <Pressable style={styles.modalOverlay} onPress={() => { setSelectedDate(null); setSelectedReading(null); }}>
            <Pressable
              style={[styles.modalSheet, { backgroundColor: theme.surface, paddingBottom: insets.bottom + 16 }]}
              onPress={() => {}}
            >
              <View style={[styles.modalHandle, { backgroundColor: theme.border }]} />
              <View style={styles.modalHeader}>
                <View>
                  <Text style={[styles.modalTitle, { color: theme.text }]}>Day {selectedReading?.day} of 365</Text>
                  <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>Daily Bible Reading Tracker</Text>
                </View>
                <Pressable onPress={() => { setSelectedDate(null); setSelectedReading(null); }}>
                  <Feather name="x" size={22} color={theme.textSecondary} />
                </Pressable>
              </View>

              {/* Passages */}
              <View style={{ gap: 10, marginBottom: 20 }}>
                {selectedReading?.passages.map((p, i) => (
                  <View key={i} style={[styles.passageRow, { backgroundColor: theme.surfaceSecondary }]}>
                    <View style={[styles.passageDot, { backgroundColor: "#10b981" }]} />
                    <View>
                      <Text style={[styles.passageBook, { color: theme.text }]}>{p.book}</Text>
                      <Text style={[styles.passageChapters, { color: theme.textSecondary }]}>
                        {p.chapters.includes("–") ? `Chapters ${p.chapters}` : `Chapter ${p.chapters}`}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Notes section */}
              <View style={[styles.notesDivider, { borderColor: theme.cardBorder }]} />
              <View style={styles.notesHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Feather name="edit-3" size={12} color={theme.textSecondary} />
                  <Text style={[styles.notesLabel, { color: theme.textSecondary }]}>NOTES</Text>
                </View>
                {noteSaved && (
                  <Text style={styles.notesSaved}>Saved ✓</Text>
                )}
                {saveMutation.isPending && (
                  <Text style={[styles.notesSaving, { color: theme.textSecondary }]}>Saving…</Text>
                )}
              </View>
              <TextInput
                value={noteContent}
                onChangeText={handleNoteChange}
                placeholder="Jot down your thoughts on this passage…"
                placeholderTextColor={theme.textSecondary}
                multiline
                numberOfLines={4}
                style={[
                  styles.notesInput,
                  { backgroundColor: theme.surfaceSecondary, color: theme.text, borderColor: theme.cardBorder },
                ]}
                textAlignVertical="top"
              />
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { isAuthenticated, login, isPremium, user } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const { data: streakData } = useGetUserStreak({ query: { enabled: isAuthenticated } });
  const { data: journalData } = useListJournalEntries({ query: { enabled: isAuthenticated } });

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.gateWrap, { paddingTop: topPad + 60 }]}>
          <View style={[styles.gateIcon, { backgroundColor: theme.surfaceSecondary }]}>
            <Feather name="calendar" size={32} color={theme.tint} />
          </View>
          <Text style={[styles.gateTitle, { color: theme.text }]}>Your Journey</Text>
          <Text style={[styles.gateText, { color: theme.textSecondary }]}>
            Sign in to track your streaks, journal, and Bible reading plan.
          </Text>
          <Pressable
            onPress={login}
            style={({ pressed }) => [styles.gateBtn, { backgroundColor: theme.tint, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={styles.gateBtnText}>Sign In to Access</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const PICKER_ITEMS: { id: Tab; label: string; desc: string; icon: string; color: string }[] = [
    { id: "streak",  label: "Streak Tracker",              desc: "See your daily check-in streak and longest run",           icon: "zap",      color: "#f97316" },
    { id: "journal", label: "Journal Tracker",             desc: "Browse days you've written and re-read past entries",      icon: "book-open", color: theme.tint },
    { id: "bible",   label: "Daily Bible Reading Tracker", desc: "Follow the 365-day plan from Genesis to Revelation",       icon: "book",     color: "#10b981" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 12,
          paddingHorizontal: 20,
          paddingBottom: botPad + 100,
        }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Back header when inside a tab */}
        {activeTab && (
          <Pressable
            onPress={() => setActiveTab(null)}
            style={({ pressed }) => [styles.backRow, { opacity: pressed ? 0.6 : 1 }]}
          >
            <Feather name="chevron-left" size={20} color={theme.text} />
            <Text style={[styles.backLabel, { color: theme.text }]}>
              {PICKER_ITEMS.find(p => p.id === activeTab)?.label}
            </Text>
          </Pressable>
        )}

        {/* Landing picker */}
        {!activeTab && (
          <View>
            <View style={styles.pickerHeader}>
              <Text style={[styles.pickerTitle, { color: theme.text }]}>Your Journey</Text>
              <Text style={[styles.pickerSubtitle, { color: theme.textSecondary }]}>Choose a calendar to view</Text>
            </View>
            <View style={{ gap: 12 }}>
              {PICKER_ITEMS.map((item) => {
                const isBibleLocked = item.id === "bible" && !isPremium;
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => setActiveTab(item.id)}
                    style={({ pressed }) => [
                      styles.pickerCard,
                      { backgroundColor: theme.surface, borderColor: theme.cardBorder, opacity: pressed ? 0.85 : 1 },
                    ]}
                  >
                    <View style={[styles.pickerIcon, { backgroundColor: item.color + "18" }]}>
                      <Feather name={item.icon as any} size={22} color={item.color} />
                    </View>
                    <View style={{ flex: 1, gap: 3 }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                        <Text style={[styles.pickerCardTitle, { color: theme.text }]}>{item.label}</Text>
                        {isBibleLocked && (
                          <View style={styles.premiumBadge}>
                            <Feather name="lock" size={9} color={theme.tint} />
                            <Text style={[styles.premiumBadgeText, { color: theme.tint }]}>Premium</Text>
                          </View>
                        )}
                      </View>
                      <Text style={[styles.pickerCardDesc, { color: theme.textSecondary }]}>{item.desc}</Text>
                    </View>
                    <Feather name={isBibleLocked ? "lock" : "chevron-right"} size={18} color={isBibleLocked ? theme.tint + "80" : theme.textSecondary} />
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* Tab content */}
        {activeTab && (
          <View style={{ marginTop: 16 }}>
            {activeTab === "streak"  && <StreakTab  streakData={streakData} theme={theme} />}
            {activeTab === "journal" && <JournalTab journalData={journalData} theme={theme} insets={insets} />}
            {activeTab === "bible" && !isPremium && (
              <View style={[styles.premiumGate, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
                <View style={styles.premiumGateIcon}>
                  <Feather name="lock" size={28} color={theme.tint} />
                </View>
                <Text style={[styles.premiumGateTitle, { color: theme.text }]}>Premium Feature</Text>
                <Text style={[styles.premiumGateDesc, { color: theme.textSecondary }]}>
                  The 365-day Bible reading plan is available to SootheScript Premium members.
                </Text>
                <Pressable
                  onPress={() => {
                    const url = new URL("https://buy.stripe.com/fZu8wR64rbfCh0R7z9e3e03");
                    if (user?.id) url.searchParams.set("client_reference_id", user.id);
                    Linking.openURL(url.toString());
                  }}
                  style={({ pressed }) => [styles.premiumGateBtn, { backgroundColor: theme.tint, opacity: pressed ? 0.85 : 1 }]}
                >
                  <Text style={styles.premiumGateBtnText}>Unlock Premium · $5/mo</Text>
                </Pressable>
              </View>
            )}
            {activeTab === "bible" && isPremium && <BibleTab theme={theme} insets={insets} />}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gateWrap: { flex: 1, alignItems: "center", paddingHorizontal: 32, gap: 14 },
  gateIcon: { width: 72, height: 72, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  gateTitle: { fontFamily: "Inter_700Bold", fontSize: 24, textAlign: "center" },
  gateText: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center", lineHeight: 21 },
  gateBtn: { paddingHorizontal: 40, paddingVertical: 16, borderRadius: 18 },
  gateBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  tabBar: { flexDirection: "row", gap: 4, borderRadius: 16, padding: 4 },
  tabBarItem: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 12 },
  tabBarItemActive: { shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3, elevation: 2 },
  tabBarLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
  statsRow: { flexDirection: "row", gap: 10 },
  statCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, alignItems: "center", gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statLabel: { fontFamily: "Inter_500Medium", fontSize: 9, letterSpacing: 1, textTransform: "uppercase" },
  calendarCard: { borderRadius: 20, borderWidth: 1, padding: 18 },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  monthTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  dayHeaders: { flexDirection: "row", marginBottom: 6 },
  dayHeader: { flex: 1, textAlign: "center", fontFamily: "Inter_600SemiBold", fontSize: 10, letterSpacing: 0.5 },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: { width: `${100 / 7}%` as any, height: 44, alignItems: "center", justifyContent: "center" },
  dayNum: { fontFamily: "Inter_400Regular", fontSize: 13 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  legend: { flexDirection: "row", justifyContent: "center", gap: 20, marginTop: 14, paddingTop: 14, borderTopWidth: 1 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontFamily: "Inter_400Regular", fontSize: 11 },
  bibleCard: { borderRadius: 16, borderWidth: 1, borderLeftWidth: 4, padding: 16, gap: 4 },
  bibleCardLabel: { fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 2 },
  bibleCardPassage: { fontFamily: "Inter_600SemiBold", fontSize: 15, lineHeight: 22 },
  bibleCardMeta: { fontFamily: "Inter_400Regular", fontSize: 11 },
  tapHint: { fontFamily: "Inter_600SemiBold", fontSize: 9, letterSpacing: 1.5, textAlign: "center", marginBottom: 10 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4, paddingVertical: 4 },
  backLabel: { fontFamily: "Inter_700Bold", fontSize: 16 },
  pickerHeader: { alignItems: "center", marginBottom: 28, marginTop: 12 },
  pickerTitle: { fontFamily: "Inter_700Bold", fontSize: 26, textAlign: "center" },
  pickerSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center", marginTop: 6 },
  pickerCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: 20, borderWidth: 1, padding: 18 },
  pickerIcon: { width: 52, height: 52, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  pickerCardTitle: { fontFamily: "Inter_700Bold", fontSize: 14 },
  pickerCardDesc: { fontFamily: "Inter_400Regular", fontSize: 12, lineHeight: 17 },
  premiumBadge: { flexDirection: "row", alignItems: "center", gap: 3, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 20, backgroundColor: "rgba(124,58,237,0.1)" },
  premiumBadgeText: { fontFamily: "Inter_700Bold", fontSize: 9, letterSpacing: 0.5, textTransform: "uppercase" },
  premiumGate: { borderRadius: 20, borderWidth: 1, padding: 28, alignItems: "center", gap: 14, marginTop: 8 },
  premiumGateIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: "rgba(124,58,237,0.1)", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  premiumGateTitle: { fontFamily: "Inter_700Bold", fontSize: 20, textAlign: "center" },
  premiumGateDesc: { fontFamily: "Inter_400Regular", fontSize: 14, textAlign: "center", lineHeight: 20 },
  premiumGateBtn: { paddingHorizontal: 32, paddingVertical: 14, borderRadius: 16, marginTop: 4 },
  premiumGateBtnText: { fontFamily: "Inter_700Bold", fontSize: 15, color: "#fff" },
  notesDivider: { borderTopWidth: 1, marginBottom: 14 },
  notesHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  notesLabel: { fontFamily: "Inter_700Bold", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase" },
  notesSaved: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#10b981" },
  notesSaving: { fontFamily: "Inter_400Regular", fontSize: 11 },
  notesInput: { borderRadius: 14, borderWidth: 1, padding: 12, fontFamily: "Inter_400Regular", fontSize: 14, lineHeight: 21, minHeight: 100 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  modalSubtitle: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 2 },
  passageRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14 },
  passageDot: { width: 8, height: 8, borderRadius: 4 },
  passageBook: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  passageChapters: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  entryContent: { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 24 },
  noEntry: { alignItems: "center", paddingVertical: 32, gap: 10 },
  noEntryText: { fontFamily: "Inter_400Regular", fontSize: 14 },
});
