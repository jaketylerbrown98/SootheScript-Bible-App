import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Speech from "expo-speech";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGeneratePrayer } from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAppContext } from "@/context/AppContext";

export default function PrayerScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { selectedEmotions, bibleTranslation } = useAppContext();
  const { mutate: generatePrayer, data, isPending, reset } = useGeneratePrayer();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const handleGenerate = () => {
    if (selectedEmotions.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    generatePrayer({ data: { emotions: selectedEmotions, translation: bibleTranslation } });
  };

  const handleSpeak = () => {
    if (!data?.prayer) return;
    if (isSpeaking) {
      Speech.stop();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    Speech.speak(data.prayer, {
      rate: 0.84,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleAnother = () => {
    Speech.stop();
    setIsSpeaking(false);
    reset();
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 16,
          paddingBottom: botPad + 100,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="automatic"
      >
        {/* Header */}
        <View style={styles.header}>
          <LinearGradient
            colors={["#7c3aed", "#6366f1"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconWrap}
          >
            <Feather name="star" size={22} color="#fff" />
          </LinearGradient>
          <Text style={[styles.title, { color: theme.text }]}>Your Personal Prayer</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Let AI craft a compassionate, biblically-grounded prayer for your current emotional state.
          </Text>
        </View>

        {!data ? (
          <>
            {/* Emotions display */}
            <View style={[styles.emotionsCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
              <Text style={[styles.cardLabel, { color: theme.textSecondary }]}>Selected Emotions</Text>
              {selectedEmotions.length === 0 ? (
                <View style={styles.emptyEmotions}>
                  <Feather name="heart" size={24} color={theme.border} />
                  <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                    No emotions selected yet.{"\n"}Go to the Soothe tab first.
                  </Text>
                </View>
              ) : (
                <View style={styles.pillsRow}>
                  {selectedEmotions.map((e) => (
                    <View key={e} style={[styles.pill, { backgroundColor: theme.surfaceSecondary }]}>
                      <Text style={[styles.pillText, { color: theme.tint }]}>{e}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {/* Translation badge */}
            <View style={[styles.translationBadge, { backgroundColor: theme.surfaceSecondary }]}>
              <Feather name="book" size={14} color={theme.tint} />
              <Text style={[styles.translationText, { color: theme.textSecondary }]}>
                Using {bibleTranslation} translation
              </Text>
            </View>

            <Pressable
              onPress={handleGenerate}
              disabled={selectedEmotions.length === 0 || isPending}
              style={({ pressed }) => [
                styles.generateBtn,
                {
                  backgroundColor: selectedEmotions.length > 0 ? "#1a1633" : theme.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Feather name="feather" size={18} color="#fff" />
                  <Text style={styles.generateBtnText}>Generate Prayer</Text>
                </>
              )}
            </Pressable>
          </>
        ) : (
          <>
            {/* Prayer Card */}
            <LinearGradient
              colors={isDark ? ["#1a1630", "#231e3a"] : ["#faf9ff", "#f3f0ff"]}
              style={[styles.prayerCard, { borderColor: theme.cardBorder }]}
            >
              {/* Decorative border */}
              <View style={[styles.prayerBorder, { borderColor: theme.tint + "40" }]} />

              <View style={styles.prayerHeader}>
                <View style={[styles.prayerIconWrap, { backgroundColor: theme.surfaceSecondary }]}>
                  <Feather name="star" size={16} color={theme.tint} />
                </View>
                <Text style={[styles.prayerLabel, { color: theme.tint }]}>A Prayer For You</Text>
              </View>

              <Text style={[styles.prayerText, { color: theme.text }]}>{data.prayer}</Text>

              {data.emotions && data.emotions.length > 0 && (
                <View style={styles.emotionsPills}>
                  {data.emotions.map((e: string) => (
                    <View key={e} style={[styles.smallPill, { backgroundColor: theme.surfaceSecondary }]}>
                      <Text style={[styles.smallPillText, { color: theme.textSecondary }]}>{e}</Text>
                    </View>
                  ))}
                </View>
              )}
            </LinearGradient>

            {/* Actions */}
            <View style={styles.actions}>
              <Pressable
                onPress={handleSpeak}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: isSpeaking ? theme.tint : theme.surface,
                    borderColor: theme.cardBorder,
                    flex: 1,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Feather
                  name={isSpeaking ? "volume-x" : "volume-2"}
                  size={18}
                  color={isSpeaking ? "#fff" : theme.text}
                />
                <Text style={[styles.actionBtnText, { color: isSpeaking ? "#fff" : theme.text }]}>
                  {isSpeaking ? "Stop" : "Listen"}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleAnother}
                style={({ pressed }) => [
                  styles.actionBtn,
                  { backgroundColor: theme.surface, borderColor: theme.cardBorder, flex: 1, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Feather name="refresh-cw" size={18} color={theme.text} />
                <Text style={[styles.actionBtnText, { color: theme.text }]}>New Prayer</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { alignItems: "center", marginBottom: 28, gap: 10 },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 16,
  },
  emotionsCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    gap: 12,
  },
  cardLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  emptyEmotions: { alignItems: "center", gap: 8, paddingVertical: 12 },
  emptyText: { fontFamily: "Inter_400Regular", fontSize: 13, textAlign: "center", lineHeight: 19 },
  pillsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20 },
  pillText: { fontFamily: "Inter_500Medium", fontSize: 13, textTransform: "capitalize" },
  translationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginBottom: 20,
  },
  translationText: { fontFamily: "Inter_500Medium", fontSize: 13 },
  generateBtn: {
    borderRadius: 18,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  generateBtnText: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff" },
  prayerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    marginBottom: 20,
    position: "relative",
    overflow: "hidden",
  },
  prayerBorder: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 6,
    bottom: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
  },
  prayerHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 16 },
  prayerIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  prayerLabel: { fontFamily: "Inter_600SemiBold", fontSize: 12, letterSpacing: 1, textTransform: "uppercase" },
  prayerText: { fontFamily: "Inter_400Regular", fontSize: 16, lineHeight: 27 },
  emotionsPills: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 14 },
  smallPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  smallPillText: { fontFamily: "Inter_400Regular", fontSize: 11, textTransform: "capitalize" },
  actions: { flexDirection: "row", gap: 12 },
  actionBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  actionBtnText: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
});
