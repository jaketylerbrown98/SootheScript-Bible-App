import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import React, { useState, useEffect, useRef } from "react";
import {
  Alert,
  AppState,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  useColorScheme,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { useAppContext, type BibleTranslation } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";

const TRANSLATIONS: { value: BibleTranslation; label: string; full: string; premium: boolean }[] = [
  { value: "KJV", label: "KJV", full: "King James Version", premium: false },
  { value: "NIV", label: "NIV", full: "New International Version", premium: true },
  { value: "ESV", label: "ESV", full: "English Standard Version", premium: true },
  { value: "NKJV", label: "NKJV", full: "New King James Version", premium: true },
  { value: "NLT", label: "NLT", full: "New Living Translation", premium: true },
  { value: "AMP", label: "AMP", full: "Amplified Bible", premium: true },
  { value: "MSG", label: "MSG", full: "The Message", premium: true },
];

function SectionHeader({ title }: { title: string }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  return (
    <Text style={[styles.sectionHeader, { color: theme.textSecondary }]}>{title.toUpperCase()}</Text>
  );
}

function SettingRow({
  icon,
  iconBg,
  label,
  sublabel,
  right,
  onPress,
}: {
  icon: string;
  iconBg: string;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingRow,
        pressed && onPress ? { backgroundColor: theme.surfaceSecondary } : {},
      ]}
    >
      <View style={[styles.settingIcon, { backgroundColor: iconBg }]}>
        <Feather name={icon as any} size={16} color="#fff" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.settingLabel, { color: theme.text }]}>{label}</Text>
        {sublabel && <Text style={[styles.settingSubLabel, { color: theme.textSecondary }]}>{sublabel}</Text>}
      </View>
      {right !== undefined ? right : onPress ? (
        <Feather name="chevron-right" size={16} color={theme.textSecondary} />
      ) : null}
    </Pressable>
  );
}

function Divider() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  return <View style={[styles.divider, { backgroundColor: theme.border }]} />;
}

function SectionCard({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  return (
    <View style={[styles.sectionCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
      {children}
    </View>
  );
}

const STRIPE_URL = "https://buy.stripe.com/fZu8wR64rbfCh0R7z9e3e03";

export default function AccountScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { user, isAuthenticated, isPremium, login, logout, refresh } = useAuth();
  const {
    bibleTranslation, setBibleTranslation,
    textSizeLarge, setTextSizeLarge,
    notificationsEnabled, setNotificationsEnabled,
  } = useAppContext();

  const [showTranslations, setShowTranslations] = useState(false);
  const appStateRef = useRef(AppState.currentState);

  // When the app comes back to the foreground (e.g. after paying on Stripe),
  // refresh the auth/premium state so it reflects the webhook update.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      if (appStateRef.current.match(/inactive|background/) && nextState === "active") {
        refresh();
      }
      appStateRef.current = nextState;
    });
    return () => sub.remove();
  }, [refresh]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const openStripe = (userId?: string) => {
    const url = new URL(STRIPE_URL);
    if (userId) url.searchParams.set("client_reference_id", userId);
    Linking.openURL(url.toString());
  };

  const handleSubscribe = () => {
    openStripe(user?.id);
  };

  const handleManage = () => {
    openStripe(user?.id);
  };

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.background }]}
      contentContainerStyle={{
        paddingTop: topPad + 16,
        paddingHorizontal: 20,
        paddingBottom: botPad + 100,
      }}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    >
      {/* Profile */}
      {isAuthenticated ? (
        <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <LinearGradient
            colors={["#7c3aed", "#6d28d9"]}
            style={styles.avatar}
          >
            <Text style={styles.avatarInitial}>
              {user?.firstName?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "U"}
            </Text>
          </LinearGradient>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: theme.text }]}>
              {[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "User"}
            </Text>
            {user?.email && (
              <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>{user.email}</Text>
            )}
            {isPremium && (
              <View style={styles.premiumBadge}>
                <Feather name="star" size={10} color="#7c3aed" />
                <Text style={styles.premiumBadgeText}>Premium</Text>
              </View>
            )}
          </View>
        </View>
      ) : (
        <Pressable
          onPress={login}
          style={({ pressed }) => [
            styles.signInCard,
            { backgroundColor: theme.tint, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <Feather name="user" size={20} color="#fff" />
          <Text style={styles.signInText}>Sign In to Access All Features</Text>
          <Feather name="chevron-right" size={16} color="rgba(255,255,255,0.7)" />
        </Pressable>
      )}

      {/* Premium */}
      {isAuthenticated && !isPremium && (
        <>
          <SectionHeader title="Premium" />
          <Pressable onPress={handleSubscribe} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}>
            <LinearGradient
              colors={["#6d28d9", "#7c3aed", "#8b5cf6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.premiumCard}
            >
              <View style={styles.premiumCardContent}>
                <View>
                  <Text style={styles.premiumCardTitle}>Unlock SootheScript Premium</Text>
                  <Text style={styles.premiumCardSub}>Journal, translations, ad-free · $5/mo</Text>
                </View>
                <View style={styles.premiumCardBtn}>
                  <Text style={styles.premiumCardBtnText}>Subscribe</Text>
                </View>
              </View>
              <View style={styles.premiumFeatures}>
                {["Daily journaling", "7 translations", "Ad-free"].map((f) => (
                  <View key={f} style={styles.premiumFeature}>
                    <Feather name="check" size={11} color="rgba(255,255,255,0.9)" />
                    <Text style={styles.premiumFeatureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </LinearGradient>
          </Pressable>
          <Pressable onPress={() => refresh()} style={styles.alreadySubBtn}>
            <Text style={[styles.alreadySubText, { color: theme.textSecondary }]}>Already subscribed? Tap to refresh</Text>
          </Pressable>
        </>
      )}

      {isPremium && (
        <>
          <SectionHeader title="Subscription" />
          <SectionCard>
            <SettingRow
              icon="star"
              iconBg="#7c3aed"
              label="Premium Active"
              sublabel="Manage or cancel your subscription"
              onPress={handleManage}
            />
          </SectionCard>
        </>
      )}

      {/* Bible Translation */}
      <SectionHeader title="Bible Translation" />
      <SectionCard>
        <SettingRow
          icon="book"
          iconBg="#6d28d9"
          label="Translation"
          sublabel={TRANSLATIONS.find((t) => t.value === bibleTranslation)?.full}
          onPress={() => setShowTranslations(!showTranslations)}
          right={
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <Text style={[styles.translationLabel, { color: theme.tint }]}>{bibleTranslation}</Text>
              <Feather name={showTranslations ? "chevron-up" : "chevron-down"} size={16} color={theme.textSecondary} />
            </View>
          }
        />
        {showTranslations && (
          <>
            <Divider />
            {TRANSLATIONS.map((t, i) => {
              const isSelected = bibleTranslation === t.value;
              const isLocked = t.premium && !isPremium;
              return (
                <React.Fragment key={t.value}>
                  <Pressable
                    onPress={() => {
                      if (isLocked) {
                        Alert.alert("Premium Required", "This translation requires a Premium subscription.");
                        return;
                      }
                      Haptics.selectionAsync();
                      setBibleTranslation(t.value);
                    }}
                    style={[styles.translationRow, isSelected && { backgroundColor: theme.surfaceSecondary }]}
                  >
                    <Text style={[styles.translationValue, { color: theme.text }]}>{t.label}</Text>
                    <Text style={[styles.translationFull, { color: theme.textSecondary }]}>{t.full}</Text>
                    {isLocked ? (
                      <Feather name="lock" size={14} color={theme.textSecondary} />
                    ) : isSelected ? (
                      <Feather name="check" size={16} color={theme.tint} />
                    ) : null}
                  </Pressable>
                  {i < TRANSLATIONS.length - 1 && <Divider />}
                </React.Fragment>
              );
            })}
          </>
        )}
      </SectionCard>

      {/* Preferences */}
      <SectionHeader title="Preferences" />
      <SectionCard>
        <SettingRow
          icon="bell"
          iconBg="#f59e0b"
          label="Daily Reminders"
          sublabel="Get prompted to check in daily"
          right={
            <Switch
              value={notificationsEnabled}
              onValueChange={(v) => { Haptics.selectionAsync(); setNotificationsEnabled(v); }}
              trackColor={{ false: "#ccc", true: Colors.primary + "70" }}
              thumbColor={notificationsEnabled ? Colors.primary : "#f4f3f4"}
            />
          }
        />
        <Divider />
        <SettingRow
          icon="type"
          iconBg="#3b82f6"
          label="Large Text"
          sublabel="Increase font size for readability"
          right={
            <Switch
              value={textSizeLarge}
              onValueChange={(v) => { Haptics.selectionAsync(); setTextSizeLarge(v); }}
              trackColor={{ false: "#ccc", true: Colors.primary + "70" }}
              thumbColor={textSizeLarge ? Colors.primary : "#f4f3f4"}
            />
          }
        />
      </SectionCard>

      {/* About */}
      <SectionHeader title="About" />
      <SectionCard>
        <SettingRow
          icon="info"
          iconBg="#8b5cf6"
          label="SootheScript"
          sublabel="Version 1.0.0 · Bible-based emotional support"
        />
        <Divider />
        <SettingRow
          icon="shield"
          iconBg="#10b981"
          label="Privacy Policy"
          onPress={() => Linking.openURL("https://soothescript.app/privacy")}
        />
      </SectionCard>

      {/* Sign out */}
      {isAuthenticated && (
        <>
          <SectionHeader title="Account" />
          <SectionCard>
            <SettingRow
              icon="log-out"
              iconBg="#ef4444"
              label="Sign Out"
              onPress={handleLogout}
            />
          </SectionCard>
        </>
      )}

      <Text style={[styles.motto, { color: theme.textSecondary }]}>
        Soothe. Pray. Journal. Track.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 20,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontFamily: "Inter_700Bold", fontSize: 22, color: "#fff" },
  profileName: { fontFamily: "Inter_700Bold", fontSize: 17 },
  profileEmail: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 2 },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
    backgroundColor: "#f3e8ff",
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  premiumBadgeText: { fontFamily: "Inter_600SemiBold", fontSize: 11, color: "#7c3aed" },
  signInCard: {
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  signInText: { fontFamily: "Inter_600SemiBold", fontSize: 15, color: "#fff", flex: 1 },
  sectionHeader: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 1.5,
    marginBottom: 8,
    marginTop: 16,
    paddingHorizontal: 4,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  premiumCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 4,
    overflow: "hidden",
  },
  premiumCardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  premiumCardTitle: { fontFamily: "Inter_700Bold", fontSize: 16, color: "#fff" },
  premiumCardSub: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.75)", marginTop: 2 },
  premiumCardBtn: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  premiumCardBtnText: { fontFamily: "Inter_700Bold", fontSize: 13, color: "#fff" },
  alreadySubBtn: { paddingVertical: 12, alignItems: "center" },
  alreadySubText: { fontFamily: "Inter_400Regular", fontSize: 12 },
  premiumFeatures: { flexDirection: "row", gap: 14 },
  premiumFeature: { flexDirection: "row", alignItems: "center", gap: 5 },
  premiumFeatureText: { fontFamily: "Inter_500Medium", fontSize: 12, color: "rgba(255,255,255,0.9)" },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { fontFamily: "Inter_500Medium", fontSize: 15 },
  settingSubLabel: { fontFamily: "Inter_400Regular", fontSize: 12, marginTop: 1 },
  divider: { height: StyleSheet.hairlineWidth, marginHorizontal: 16 },
  translationLabel: { fontFamily: "Inter_700Bold", fontSize: 14 },
  translationRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  translationValue: { fontFamily: "Inter_700Bold", fontSize: 14, width: 44 },
  translationFull: { fontFamily: "Inter_400Regular", fontSize: 13, flex: 1 },
  motto: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    textAlign: "center",
    letterSpacing: 2,
    marginTop: 28,
    marginBottom: 4,
  },
});
