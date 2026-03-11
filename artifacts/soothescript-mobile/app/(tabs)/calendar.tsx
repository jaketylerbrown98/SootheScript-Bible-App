import { Feather } from "@expo/vector-icons";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  subMonths,
} from "date-fns";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetJournalEntryByDate,
  useGetUserStreak,
  useListJournalEntries,
} from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";

export default function CalendarScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { isAuthenticated, login } = useAuth();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const { data: streakData } = useGetUserStreak({ query: { enabled: isAuthenticated } });
  const { data: journalData } = useListJournalEntries({ query: { enabled: isAuthenticated } });
  const { data: selectedEntryData, isFetching: entryFetching } = useGetJournalEntryByDate(
    selectedDate ? format(selectedDate, "yyyy-MM-dd") : "",
    { query: { enabled: !!selectedDate && isAuthenticated } }
  );

  // Not signed in
  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.gateWrap, { paddingTop: topPad + 60 }]}>
          <View style={[styles.gateIcon, { backgroundColor: theme.surfaceSecondary }]}>
            <Feather name="calendar" size={32} color={theme.tint} />
          </View>
          <Text style={[styles.gateTitle, { color: theme.text }]}>Your Journey</Text>
          <Text style={[styles.gateText, { color: theme.textSecondary }]}>
            Sign in to track your streaks, view check-ins, and read past journal entries.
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

  const days = eachDayOfInterval({ start: startOfMonth(currentMonth), end: endOfMonth(currentMonth) });
  const startOffset = days[0].getDay();
  const blanks = Array.from({ length: startOffset });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 16,
          paddingHorizontal: 20,
          paddingBottom: botPad + 100,
        }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Stats row */}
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

        {/* Calendar */}
        <View style={[styles.calendarCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          {/* Month Nav */}
          <View style={styles.monthNav}>
            <Pressable
              onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
              style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Feather name="chevron-left" size={20} color={theme.text} />
            </Pressable>
            <Text style={[styles.monthTitle, { color: theme.text }]}>
              {format(currentMonth, "MMMM yyyy")}
            </Text>
            <Pressable
              onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
              style={({ pressed }) => [styles.navBtn, { opacity: pressed ? 0.6 : 1 }]}
            >
              <Feather name="chevron-right" size={20} color={theme.text} />
            </Pressable>
          </View>

          {/* Day headers */}
          <View style={styles.dayHeaders}>
            {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
              <Text key={d} style={[styles.dayHeader, { color: theme.textSecondary }]}>{d}</Text>
            ))}
          </View>

          {/* Days grid */}
          <View style={styles.daysGrid}>
            {blanks.map((_, i) => <View key={`b${i}`} style={styles.dayCell} />)}
            {days.map((date) => {
              const dateStr = format(date, "yyyy-MM-dd");
              const hasCheckin = streakData?.checkinDates?.includes(dateStr);
              const hasJournal = journalData?.entries.some((e) => e.date === dateStr);
              const isToday = isSameDay(date, new Date());
              const isSelected = selectedDate && isSameDay(date, selectedDate);

              return (
                <Pressable
                  key={dateStr}
                  onPress={() => setSelectedDate(isSelected ? null : date)}
                  style={[
                    styles.dayCell,
                    isSelected && { backgroundColor: theme.tint, borderRadius: 20 },
                    isToday && !isSelected && {
                      borderWidth: 1.5,
                      borderColor: theme.tint,
                      borderRadius: 20,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.dayNum,
                      { color: isSelected ? "#fff" : isToday ? theme.tint : theme.text },
                      (isToday || isSelected) && { fontFamily: "Inter_700Bold" },
                    ]}
                  >
                    {format(date, "d")}
                  </Text>
                  <View style={styles.dayDots}>
                    {hasCheckin && (
                      <View style={[styles.dot, { backgroundColor: isSelected ? "rgba(255,255,255,0.8)" : "#f97316" }]} />
                    )}
                    {hasJournal && (
                      <View style={[styles.dot, { backgroundColor: isSelected ? "rgba(255,255,255,0.8)" : theme.tint }]} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Legend */}
          <View style={[styles.legend, { borderTopColor: theme.border }]}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: "#f97316" }]} />
              <Text style={[styles.legendText, { color: theme.textSecondary }]}>Check-in</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: theme.tint }]} />
              <Text style={[styles.legendText, { color: theme.textSecondary }]}>Journal</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Entry Detail Modal */}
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
            <ScrollView style={{ maxHeight: 320 }}>
              {entryFetching ? (
                <ActivityIndicator color={theme.tint} style={{ marginVertical: 40 }} />
              ) : selectedEntryData?.entry ? (
                <Text style={[styles.entryContent, { color: theme.text }]}>
                  {selectedEntryData.entry.content}
                </Text>
              ) : (
                <View style={styles.noEntry}>
                  <Feather name="edit-3" size={28} color={theme.border} />
                  <Text style={[styles.noEntryText, { color: theme.textSecondary }]}>
                    No journal entry for this date.
                  </Text>
                </View>
              )}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 20 },
  statCard: { flex: 1, borderRadius: 16, borderWidth: 1, padding: 14, alignItems: "center", gap: 4 },
  statIcon: { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center", marginBottom: 2 },
  statValue: { fontFamily: "Inter_700Bold", fontSize: 22 },
  statLabel: { fontFamily: "Inter_500Medium", fontSize: 9, letterSpacing: 1, textTransform: "uppercase" },
  calendarCard: { borderRadius: 20, borderWidth: 1, padding: 18 },
  monthNav: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 },
  navBtn: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  monthTitle: { fontFamily: "Inter_700Bold", fontSize: 17 },
  dayHeaders: { flexDirection: "row", marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: "center", fontFamily: "Inter_600SemiBold", fontSize: 11, letterSpacing: 0.5 },
  daysGrid: { flexDirection: "row", flexWrap: "wrap" },
  dayCell: {
    width: `${100 / 7}%`,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNum: { fontFamily: "Inter_400Regular", fontSize: 14 },
  dayDots: { flexDirection: "row", gap: 2, position: "absolute", bottom: 2 },
  dot: { width: 4, height: 4, borderRadius: 2 },
  legend: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
  },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  legendText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
  modalHandle: { width: 36, height: 4, borderRadius: 2, alignSelf: "center", marginBottom: 16 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 18 },
  entryContent: { fontFamily: "Inter_400Regular", fontSize: 15, lineHeight: 24 },
  noEntry: { alignItems: "center", paddingVertical: 32, gap: 10 },
  noEntryText: { fontFamily: "Inter_400Regular", fontSize: 14 },
});
