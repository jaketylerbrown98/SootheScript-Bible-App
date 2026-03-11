import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGetUserStreak, useListJournalEntries, useRecordDailyCheckin } from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";

const ALL_VERSES = [
  { text: "Peace I leave with you, my peace I give unto you. Let not your heart be troubled, neither let it be afraid.", ref: "John 14:27" },
  { text: "The Lord is my shepherd; I shall not want. He maketh me to lie down in green pastures.", ref: "Psalm 23:1-2" },
  { text: "I can do all things through Christ which strengtheneth me.", ref: "Philippians 4:13" },
  { text: "Be still, and know that I am God: I will be exalted among the heathen.", ref: "Psalm 46:10" },
  { text: "Trust in the Lord with all thine heart; and lean not unto thine own understanding.", ref: "Proverbs 3:5-6" },
  { text: "Come unto me, all ye that labour and are heavy laden, and I will give you rest.", ref: "Matthew 11:28" },
  { text: "Fear thou not; for I am with thee: be not dismayed; for I am thy God.", ref: "Isaiah 41:10" },
  { text: "For God so loved the world, that he gave his only begotten Son.", ref: "John 3:16" },
  { text: "But they that wait upon the Lord shall renew their strength; they shall mount up with wings as eagles.", ref: "Isaiah 40:31" },
  { text: "Casting all your care upon him; for he careth for you.", ref: "1 Peter 5:7" },
  { text: "For I know the thoughts that I think toward you, saith the Lord, thoughts of peace.", ref: "Jeremiah 29:11" },
  { text: "Thy word is a lamp unto my feet, and a light unto my path.", ref: "Psalm 119:105" },
];

const GRADIENTS: [string, string][] = [
  ["#6d28d9", "#4f46e5"],
  ["#7c3aed", "#6366f1"],
  ["#5b21b6", "#7c3aed"],
  ["#4338ca", "#6d28d9"],
];

function getDailyVerses() {
  const day = Math.floor(Date.now() / 86400000);
  const start = (day * 7) % ALL_VERSES.length;
  const result = [];
  for (let i = 0; i < 4; i++) {
    result.push(ALL_VERSES[(start + i) % ALL_VERSES.length]);
  }
  return result;
}

function timeOfDay(): "morning" | "midday" | "evening" {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "morning";
  if (h >= 12 && h < 18) return "midday";
  return "evening";
}

function greeting(name: string | null, tod: "morning" | "midday" | "evening") {
  const n = name || "friend";
  if (tod === "morning") return `Good morning, ${n}.\nA new day of grace awaits.`;
  if (tod === "midday") return `Midday peace be with you, ${n}.`;
  return `Good evening, ${n}.\nRest in His presence.`;
}

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { user, isAuthenticated, login, isPremium } = useAuth();
  const [tod] = useState(timeOfDay);
  const [verses] = useState(getDailyVerses);
  const [index, setIndex] = useState(0);

  const { data: streakData } = useGetUserStreak({ query: { enabled: isAuthenticated } });
  const { data: journalData } = useListJournalEntries({ query: { enabled: isAuthenticated } });
  const { mutate: checkin } = useRecordDailyCheckin();

  useEffect(() => {
    if (isAuthenticated) checkin({});
  }, [isAuthenticated, checkin]);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % verses.length), 9000);
    return () => clearInterval(t);
  }, [verses.length]);

  const prev = () => setIndex((i) => (i - 1 + verses.length) % verses.length);
  const next = () => setIndex((i) => (i + 1) % verses.length);

  const verse = verses[index];
  const gradient = GRADIENTS[index % GRADIENTS.length];

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{ paddingBottom: botPad + 100 }}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Hero Header */}
      <LinearGradient
        colors={["#4c1d95", "#6d28d9", "#7c3aed"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.hero, { paddingTop: topPad + 16 }]}
      >
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroTitle}>SootheScript</Text>
            <Text style={styles.heroMotto}>Soothe · Pray · Journal · Track</Text>
          </View>
          {!isAuthenticated && (
            <Pressable
              onPress={login}
              style={({ pressed }) => [styles.signInBtn, pressed && { opacity: 0.75 }]}
            >
              <Text style={styles.signInText}>Sign In</Text>
            </Pressable>
          )}
        </View>
        <Text style={styles.heroGreeting}>{greeting(user?.firstName ?? null, tod)}</Text>
      </LinearGradient>

      <View style={styles.content}>
        {/* Stats */}
        {isAuthenticated && streakData && (
          <View style={styles.statsRow}>
            <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
              <View style={styles.statIcon}>
                <Feather name="zap" size={20} color="#f97316" />
              </View>
              <Text style={[styles.statNumber, { color: theme.text }]}>{streakData.currentStreak}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Day Streak</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
              <View style={[styles.statIcon, { backgroundColor: "#eff6ff" }]}>
                <Feather name="book-open" size={20} color="#3b82f6" />
              </View>
              <Text style={[styles.statNumber, { color: theme.text }]}>{journalData?.entries.length || 0}</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Entries</Text>
            </View>
          </View>
        )}

        {/* Scripture label */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>SCRIPTURE OF THE DAY</Text>
          <Text style={[styles.sectionCounter, { color: theme.textSecondary }]}>{index + 1}/{verses.length}</Text>
        </View>

        {/* Verse Card */}
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.verseCard}
        >
          {/* Decorative cross */}
          <View style={styles.crossVert} />
          <View style={styles.crossHoriz} />

          <Text style={styles.verseQuote}>"</Text>
          <Text style={styles.verseText}>"{verse.text}"</Text>
          <View style={styles.verseFooter}>
            <Text style={styles.verseRef}>{verse.ref}</Text>
            <View style={styles.crossSmall}>
              <View style={styles.crossSmallV} />
              <View style={styles.crossSmallH} />
            </View>
          </View>
        </LinearGradient>

        {/* Navigation */}
        <View style={styles.navRow}>
          <Pressable
            onPress={prev}
            style={({ pressed }) => [
              styles.navBtn,
              { backgroundColor: theme.surface, borderColor: theme.cardBorder },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Feather name="chevron-left" size={20} color={theme.text} />
          </Pressable>

          <View style={styles.dots}>
            {verses.map((_, i) => (
              <Pressable key={i} onPress={() => setIndex(i)}>
                <View
                  style={[
                    styles.dot,
                    i === index
                      ? [styles.dotActive, { backgroundColor: theme.tint }]
                      : { backgroundColor: theme.border },
                  ]}
                />
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={next}
            style={({ pressed }) => [
              styles.navBtn,
              { backgroundColor: theme.surface, borderColor: theme.cardBorder },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Feather name="chevron-right" size={20} color={theme.text} />
          </Pressable>
        </View>

        {/* Motivational Banner */}
        <View style={[styles.banner, { backgroundColor: theme.surfaceSecondary, borderColor: theme.cardBorder }]}>
          <Feather name="sun" size={16} color={theme.tint} />
          <Text style={[styles.bannerText, { color: theme.textSecondary }]}>
            His mercies are new every morning.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  heroTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#fff",
    letterSpacing: -0.5,
  },
  heroMotto: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1.5,
    marginTop: 2,
  },
  signInBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  signInText: {
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
    fontSize: 13,
  },
  heroGreeting: {
    fontFamily: "Inter_500Medium",
    fontSize: 26,
    color: "#fff",
    lineHeight: 34,
  },
  content: { padding: 20, gap: 20 },
  statsRow: { flexDirection: "row", gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    gap: 4,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff7ed",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statNumber: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    lineHeight: 30,
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  sectionCounter: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  verseCard: {
    borderRadius: 24,
    padding: 28,
    overflow: "hidden",
    position: "relative",
  },
  crossVert: {
    position: "absolute",
    top: "10%",
    bottom: "10%",
    left: "50%",
    width: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  crossHoriz: {
    position: "absolute",
    left: "10%",
    right: "10%",
    top: "50%",
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  verseQuote: {
    fontFamily: "Inter_700Bold",
    fontSize: 72,
    color: "rgba(255,255,255,0.12)",
    lineHeight: 60,
    marginTop: -8,
    marginLeft: -4,
  },
  verseText: {
    fontFamily: "Inter_500Medium",
    fontSize: 17,
    color: "#fff",
    lineHeight: 26,
    fontStyle: "italic",
    marginTop: 8,
  },
  verseFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  verseRef: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "rgba(255,255,255,0.65)",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  crossSmall: {
    width: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.5,
  },
  crossSmallV: { position: "absolute", width: 1.5, height: 16, backgroundColor: "#fff" },
  crossSmallH: { position: "absolute", height: 1.5, width: 16, backgroundColor: "#fff" },
  navRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dots: { flexDirection: "row", gap: 6, alignItems: "center" },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 20, height: 8, borderRadius: 4 },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  bannerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    flex: 1,
  },
});
