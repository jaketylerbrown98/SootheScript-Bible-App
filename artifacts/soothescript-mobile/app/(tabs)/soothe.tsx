import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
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
import { useGetVersesByMultipleEmotions } from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAppContext } from "@/context/AppContext";

const EMOTIONS = [
  { id: "joy", label: "Joy", icon: "sun" as const, bg: "#fef9c3", text: "#854d0e" },
  { id: "anxiety", label: "Anxiety", icon: "wind" as const, bg: "#dbeafe", text: "#1e40af" },
  { id: "anger", label: "Anger", icon: "alert-circle" as const, bg: "#fee2e2", text: "#991b1b" },
  { id: "sadness", label: "Sadness", icon: "cloud-rain" as const, bg: "#e0e7ff", text: "#3730a3" },
  { id: "fear", label: "Fear", icon: "moon" as const, bg: "#f3e8ff", text: "#6b21a8" },
  { id: "peace", label: "Peace", icon: "feather" as const, bg: "#ccfbf1", text: "#134e4a" },
  { id: "gratitude", label: "Gratitude", icon: "heart" as const, bg: "#fce7f3", text: "#9d174d" },
  { id: "loneliness", label: "Lonely", icon: "star" as const, bg: "#fef3c7", text: "#92400e" },
  { id: "hope", label: "Hope", icon: "sunrise" as const, bg: "#ffedd5", text: "#9a3412" },
  { id: "stress", label: "Stress", icon: "activity" as const, bg: "#f1f5f9", text: "#334155" },
];

interface Verse {
  text: string;
  reference: string;
  translation?: string;
  emotionalContext?: string;
}

export default function SootheScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { selectedEmotions, toggleEmotion } = useAppContext();
  const [hasSearched, setHasSearched] = useState(false);
  const [speakingRef, setSpeakingRef] = useState<string | null>(null);

  const { mutate: fetchVerses, data, isPending, error, reset } = useGetVersesByMultipleEmotions();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const handleSoothe = () => {
    if (selectedEmotions.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setHasSearched(true);
    fetchVerses({ data: { emotions: selectedEmotions } });
  };

  const handleBack = () => {
    setHasSearched(false);
    reset();
  };

  const speakVerse = (text: string, ref: string) => {
    if (speakingRef === ref) {
      Speech.stop();
      setSpeakingRef(null);
      return;
    }
    Speech.stop();
    setSpeakingRef(ref);
    Speech.speak(text, {
      rate: 0.84,
      onDone: () => setSpeakingRef(null),
      onError: () => setSpeakingRef(null),
    });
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
        {!hasSearched || error ? (
          <>
            <Text style={[styles.title, { color: theme.text }]}>How are you feeling?</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Select up to 3 emotions to receive comforting scripture.
            </Text>

            <View style={styles.emotionsGrid}>
              {EMOTIONS.map((emotion) => {
                const isSelected = selectedEmotions.includes(emotion.id);
                return (
                  <Pressable
                    key={emotion.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      toggleEmotion(emotion.id);
                    }}
                    style={({ pressed }) => [
                      styles.emotionBtn,
                      {
                        backgroundColor: isSelected ? emotion.bg : theme.surface,
                        borderColor: isSelected ? "transparent" : theme.border,
                        borderWidth: 1.5,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    {isSelected && (
                      <View style={[styles.checkBadge, { backgroundColor: theme.tint }]}>
                        <Feather name="check" size={9} color="#fff" />
                      </View>
                    )}
                    <View
                      style={[
                        styles.emotionIconWrap,
                        { backgroundColor: isSelected ? "rgba(255,255,255,0.6)" : theme.surfaceSecondary },
                      ]}
                    >
                      <Feather name={emotion.icon} size={20} color={isSelected ? emotion.text : theme.tint} />
                    </View>
                    <Text
                      style={[
                        styles.emotionLabel,
                        { color: isSelected ? emotion.text : theme.text },
                      ]}
                    >
                      {emotion.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {selectedEmotions.length > 0 && (
              <View style={[styles.selectionBar, { backgroundColor: theme.surfaceSecondary }]}>
                {selectedEmotions.map((e) => {
                  const em = EMOTIONS.find((x) => x.id === e);
                  return (
                    <Pressable
                      key={e}
                      onPress={() => { Haptics.selectionAsync(); toggleEmotion(e); }}
                      style={[styles.selectionChip, { backgroundColor: em?.bg ?? theme.surface }]}
                    >
                      <Text style={[styles.selectionChipText, { color: em?.text ?? theme.text }]}>
                        {em?.label ?? e}
                      </Text>
                      <Feather name="x" size={12} color={em?.text ?? theme.text} />
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Pressable
              onPress={handleSoothe}
              disabled={selectedEmotions.length === 0}
              style={({ pressed }) => [
                styles.sootheBtn,
                {
                  backgroundColor: selectedEmotions.length > 0 ? theme.tint : theme.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={styles.sootheBtnText}>Soothe Me</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable onPress={handleBack} style={styles.backBtn}>
              <Feather name="arrow-left" size={16} color={theme.textSecondary} />
              <Text style={[styles.backBtnText, { color: theme.textSecondary }]}>Back to emotions</Text>
            </Pressable>

            <Text style={[styles.title, { color: theme.text }]}>Words of Comfort</Text>
            <View style={styles.emotionPills}>
              {selectedEmotions.map((e) => {
                const em = EMOTIONS.find((x) => x.id === e);
                return (
                  <View key={e} style={[styles.pill, { backgroundColor: em?.bg ?? theme.surfaceSecondary }]}>
                    <Text style={[styles.pillText, { color: em?.text ?? theme.text }]}>{em?.label ?? e}</Text>
                  </View>
                );
              })}
            </View>

            {isPending ? (
              <View style={styles.loadingWrap}>
                <ActivityIndicator size="large" color={theme.tint} />
                <Text style={[styles.loadingText, { color: theme.textSecondary }]}>
                  Finding comfort in the Word...
                </Text>
              </View>
            ) : data ? (
              <View style={{ gap: 16 }}>
                {(data.verses as Verse[]).map((verse, idx) => (
                  <View
                    key={idx}
                    style={[styles.verseCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}
                  >
                    <Text style={[styles.verseText, { color: theme.text }]}>"{verse.text}"</Text>
                    <View style={styles.verseFooter}>
                      <Text style={[styles.verseRef, { color: theme.tint }]}>{verse.reference}</Text>
                      <Pressable
                        onPress={() => speakVerse(verse.text, verse.reference)}
                        style={[styles.speakBtn, { backgroundColor: theme.surfaceSecondary }]}
                      >
                        <Feather
                          name={speakingRef === verse.reference ? "volume-x" : "volume-2"}
                          size={15}
                          color={theme.tint}
                        />
                      </Pressable>
                    </View>
                    {verse.emotionalContext && (
                      <Text style={[styles.contextText, { color: theme.textSecondary }]}>
                        {verse.emotionalContext}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 24,
  },
  emotionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  emotionBtn: {
    width: "47%",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    gap: 8,
    position: "relative",
  },
  checkBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  emotionIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  emotionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  selectionBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
  },
  selectionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  selectionChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textTransform: "capitalize",
  },
  sootheBtn: {
    borderRadius: 18,
    paddingVertical: 18,
    alignItems: "center",
    marginTop: 4,
  },
  sootheBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "#fff",
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
    alignSelf: "flex-start",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.06)",
  },
  backBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  emotionPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  pillText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textTransform: "capitalize",
  },
  loadingWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 16,
  },
  loadingText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },
  verseCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  verseText: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 25,
    fontStyle: "italic",
  },
  verseFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  verseRef: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  speakBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  contextText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 19,
    fontStyle: "italic",
  },
});
