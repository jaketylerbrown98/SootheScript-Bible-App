import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useGetJournalEntryByDate,
  useListJournalEntries,
  useUpsertJournalEntry,
} from "@workspace/api-client-react";

import Colors from "@/constants/colors";
import { useAuth } from "@/context/AuthContext";

export default function JournalScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { isAuthenticated, isPremium, login } = useAuth();
  const [content, setContent] = useState("");
  const [saved, setSaved] = useState(false);

  const today = new Date();
  const dateString = format(today, "yyyy-MM-dd");

  const { data: entryData, isLoading } = useGetJournalEntryByDate(dateString, {
    query: { enabled: isAuthenticated && isPremium },
  });

  const { data: allEntries } = useListJournalEntries({
    query: { enabled: isAuthenticated && isPremium },
  });

  const { mutate: saveEntry, isPending } = useUpsertJournalEntry({
    mutation: {
      onSuccess: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      },
      onError: () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        Alert.alert("Error", "Failed to save your journal entry. Please try again.");
      },
    },
  });

  useEffect(() => {
    if (entryData?.entry) {
      setContent(entryData.entry.content);
    }
  }, [entryData]);

  const handleSave = () => {
    if (!content.trim()) return;
    saveEntry({ data: { date: dateString, content: content.trim() } });
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  // Not signed in
  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.gateWrap, { paddingTop: topPad + 40 }]}>
          <View style={[styles.gateIcon, { backgroundColor: theme.surfaceSecondary }]}>
            <Feather name="book-open" size={32} color={theme.tint} />
          </View>
          <Text style={[styles.gateTitle, { color: theme.text }]}>Your Private Journal</Text>
          <Text style={[styles.gateText, { color: theme.textSecondary }]}>
            Sign in to write daily reflections, track your emotional journey, and view past entries securely.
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

  // Not premium
  if (!isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.gateWrap, { paddingTop: topPad + 40 }]}>
          <View style={styles.premiumIconWrap}>
            <View style={[styles.gateIcon, { backgroundColor: theme.surfaceSecondary }]}>
              <Feather name="book-open" size={32} color={theme.tint} />
            </View>
            <View style={[styles.lockBadge, { backgroundColor: theme.tint }]}>
              <Feather name="lock" size={12} color="#fff" />
            </View>
          </View>
          <Text style={[styles.gateTitle, { color: theme.text }]}>Premium Journal</Text>
          <Text style={[styles.gateText, { color: theme.textSecondary }]}>
            Write daily reflections, track your spiritual journey, and return to past entries.
          </Text>
          <Text style={[styles.priceText, { color: theme.tint }]}>All for just $5 / month</Text>

          <View style={styles.featuresList}>
            {[
              "Private, encrypted daily entries",
              "View past entries in Calendar",
              "Ad-free, peaceful experience",
              "Multiple Bible translations",
            ].map((f) => (
              <View key={f} style={[styles.featureRow, { backgroundColor: theme.surfaceSecondary }]}>
                <Feather name="check" size={14} color={theme.tint} />
                <Text style={[styles.featureText, { color: theme.text }]}>{f}</Text>
              </View>
            ))}
          </View>

          <LinearGradient
            colors={["#7c3aed", "#6d28d9"]}
            style={styles.premiumBtn}
          >
            <Pressable
              onPress={() => Alert.alert("Premium", "Go to Account tab to subscribe.")}
              style={({ pressed }) => [{ opacity: pressed ? 0.85 : 1, padding: 18, alignItems: "center" }]}
            >
              <Text style={styles.premiumBtnText}>Unlock Premium — $5/mo</Text>
            </Pressable>
          </LinearGradient>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={0}
    >
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 16,
          paddingHorizontal: 20,
          paddingBottom: botPad + 100,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        <Text style={[styles.dayTitle, { color: theme.text }]}>{format(today, "EEEE")}</Text>
        <Text style={[styles.dateSubtitle, { color: theme.tint }]}>{format(today, "MMMM d, yyyy")}</Text>

        {isLoading ? (
          <View style={{ height: 200, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator color={theme.tint} />
          </View>
        ) : (
          <>
            <View style={[styles.textareaWrap, { borderColor: theme.cardBorder }]}>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Write your thoughts, reflections, and gratitude for today..."
                placeholderTextColor={theme.textSecondary + "80"}
                multiline
                style={[styles.textarea, { color: theme.text, backgroundColor: theme.surface }]}
                textAlignVertical="top"
              />
            </View>

            <Pressable
              onPress={handleSave}
              disabled={isPending || content.trim() === ""}
              style={({ pressed }) => [
                styles.saveBtn,
                {
                  backgroundColor: content.trim() ? theme.tint : theme.border,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              {isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : saved ? (
                <>
                  <Feather name="check" size={18} color="#fff" />
                  <Text style={styles.saveBtnText}>Saved!</Text>
                </>
              ) : (
                <Text style={styles.saveBtnText}>Save Entry</Text>
              )}
            </Pressable>

            {allEntries && allEntries.entries.length > 0 && (
              <View style={[styles.pastEntries, { backgroundColor: theme.surfaceSecondary }]}>
                <Feather name="clock" size={14} color={theme.textSecondary} />
                <Text style={[styles.pastEntriesText, { color: theme.textSecondary }]}>
                  You have {allEntries.entries.length} past {allEntries.entries.length === 1 ? "entry" : "entries"}.
                  View them in Calendar.
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  gateWrap: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    gap: 14,
  },
  gateIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  premiumIconWrap: { position: "relative" },
  lockBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  gateTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  gateText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 21,
  },
  priceText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  featuresList: { gap: 8, width: "100%", marginVertical: 4 },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 12,
  },
  featureText: { fontFamily: "Inter_400Regular", fontSize: 14 },
  gateBtn: {
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 18,
    marginTop: 4,
  },
  gateBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  premiumBtn: { width: "100%", borderRadius: 18, overflow: "hidden", marginTop: 4 },
  premiumBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  dayTitle: { fontFamily: "Inter_700Bold", fontSize: 36, letterSpacing: -1, lineHeight: 42 },
  dateSubtitle: { fontFamily: "Inter_600SemiBold", fontSize: 17, marginBottom: 24, marginTop: 2 },
  textareaWrap: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 16,
  },
  textarea: {
    padding: 18,
    fontSize: 16,
    lineHeight: 26,
    minHeight: 280,
    fontFamily: "Inter_400Regular",
  },
  saveBtn: {
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
  },
  saveBtnText: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  pastEntries: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  pastEntriesText: { fontFamily: "Inter_400Regular", fontSize: 13, flex: 1, lineHeight: 18 },
});
