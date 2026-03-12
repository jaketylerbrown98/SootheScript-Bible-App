import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import React, { useState, useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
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
import { useSubscription } from "@/lib/revenuecat";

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

function PurchaseModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const { offerings, purchase, restore, isPurchasing, isRestoring } = useSubscription();

  const currentOffering = offerings?.current;
  const pkg = currentOffering?.availablePackages[0];
  const price = pkg?.product.priceString ?? "$4.99";

  const handlePurchase = async () => {
    if (!pkg) {
      Alert.alert("Not available", "No subscription package found. Please try again.");
      return;
    }
    try {
      await purchase(pkg);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onClose();
    } catch (e: any) {
      if (e?.userCancelled) return;
      Alert.alert("Purchase Failed", e?.message ?? "Something went wrong. Please try again.");
    }
  };

  const handleRestore = async () => {
    try {
      await restore();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Restored", "Your purchases have been restored.", [
        { text: "OK", onPress: onClose },
      ]);
    } catch (e: any) {
      Alert.alert("Restore Failed", e?.message ?? "No purchases to restore.");
    }
  };

  const isLoading = isPurchasing || isRestoring;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.modalContainer, { backgroundColor: theme.background }]}>
        <Pressable onPress={onClose} style={styles.modalClose}>
          <Feather name="x" size={22} color={theme.textSecondary} />
        </Pressable>

        <ScrollView contentContainerStyle={styles.modalContent} showsVerticalScrollIndicator={false}>
          <LinearGradient
            colors={["#6d28d9", "#7c3aed", "#8b5cf6"]}
            style={styles.modalHeader}
          >
            <Feather name="star" size={40} color="#fff" />
            <Text style={styles.modalTitle}>SootheScript Premium</Text>
            <Text style={styles.modalSubtitle}>Soothe. Pray. Journal. Track.</Text>
          </LinearGradient>

          <View style={styles.featureList}>
            {[
              { icon: "book-open", text: "Access all 7 Bible translations" },
              { icon: "edit-3", text: "Daily journaling" },
              { icon: "shield-off", text: "Ad-free experience" },
              { icon: "heart", text: "AI-powered personalized prayers" },
              { icon: "trending-up", text: "Advanced streak tracking" },
            ].map(({ icon, text }) => (
              <View key={text} style={styles.featureRow}>
                <View style={styles.featureIconWrap}>
                  <Feather name={icon as any} size={16} color="#7c3aed" />
                </View>
                <Text style={[styles.featureText, { color: theme.text }]}>{text}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={handlePurchase}
            disabled={isLoading}
            style={({ pressed }) => [styles.subscribeBtn, { opacity: pressed || isLoading ? 0.8 : 1 }]}
          >
            <LinearGradient
              colors={["#6d28d9", "#8b5cf6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.subscribeBtnGrad}
            >
              {isPurchasing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.subscribeBtnText}>Subscribe for {price}/mo</Text>
                  <Text style={styles.subscribeBtnSub}>Cancel anytime in the App Store</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={handleRestore}
            disabled={isLoading}
            style={({ pressed }) => [styles.restoreBtn, { opacity: pressed || isLoading ? 0.6 : 1 }]}
          >
            {isRestoring ? (
              <ActivityIndicator color={theme.textSecondary} size="small" />
            ) : (
              <Text style={[styles.restoreText, { color: theme.textSecondary }]}>Restore Purchases</Text>
            )}
          </Pressable>

          <Text style={[styles.legalText, { color: theme.textSecondary }]}>
            Subscription automatically renews monthly. Cancel anytime in your Apple ID settings.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

export default function AccountScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const theme = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();

  const { user, isAuthenticated, login, logout } = useAuth();
  const {
    bibleTranslation, setBibleTranslation,
    textSizeLarge, setTextSizeLarge,
    notificationsEnabled, setNotificationsEnabled,
  } = useAppContext();
  const { isSubscribed, refetchCustomerInfo } = useSubscription();

  const [showTranslations, setShowTranslations] = useState(false);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : 0;

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  const handleManageSubscription = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("https://apps.apple.com/account/subscriptions");
    } else {
      Linking.openURL("https://play.google.com/store/account/subscriptions");
    }
  };

  return (
    <>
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
              {isSubscribed && (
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

        {/* Premium upsell */}
        {isAuthenticated && !isSubscribed && (
          <>
            <SectionHeader title="Premium" />
            <Pressable
              onPress={() => setShowPurchaseModal(true)}
              style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1 }]}
            >
              <LinearGradient
                colors={["#6d28d9", "#7c3aed", "#8b5cf6"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.premiumCard}
              >
                <View style={styles.premiumCardContent}>
                  <View>
                    <Text style={styles.premiumCardTitle}>Unlock SootheScript Premium</Text>
                    <Text style={styles.premiumCardSub}>Journal, translations, ad-free · $4.99/mo</Text>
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
            <Pressable onPress={() => refetchCustomerInfo()} style={styles.alreadySubBtn}>
              <Text style={[styles.alreadySubText, { color: theme.textSecondary }]}>Already subscribed? Tap to refresh</Text>
            </Pressable>
          </>
        )}

        {/* Active subscription management */}
        {isSubscribed && (
          <>
            <SectionHeader title="Subscription" />
            <SectionCard>
              <SettingRow
                icon="star"
                iconBg="#7c3aed"
                label="Premium Active"
                sublabel="Manage or cancel in the App Store"
                onPress={handleManageSubscription}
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
                const isLocked = t.premium && !isSubscribed;
                return (
                  <React.Fragment key={t.value}>
                    <Pressable
                      onPress={() => {
                        if (isLocked) {
                          setShowPurchaseModal(true);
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
            onPress={() => Linking.openURL("https://soothescriptbibleapp.com/privacy")}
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

      <PurchaseModal
        visible={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
      />
    </>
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
  modalContainer: { flex: 1 },
  modalClose: {
    position: "absolute",
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 8,
  },
  modalContent: { paddingBottom: 40 },
  modalHeader: {
    paddingTop: 60,
    paddingBottom: 36,
    alignItems: "center",
    gap: 12,
  },
  modalTitle: { fontFamily: "Inter_700Bold", fontSize: 26, color: "#fff" },
  modalSubtitle: { fontFamily: "Inter_400Regular", fontSize: 14, color: "rgba(255,255,255,0.8)", letterSpacing: 1.5 },
  featureList: { paddingHorizontal: 28, paddingVertical: 28, gap: 16 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#f3e8ff",
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: { fontFamily: "Inter_500Medium", fontSize: 15, flex: 1 },
  subscribeBtn: { marginHorizontal: 24, borderRadius: 16, overflow: "hidden" },
  subscribeBtnGrad: { paddingVertical: 18, alignItems: "center", gap: 4 },
  subscribeBtnText: { fontFamily: "Inter_700Bold", fontSize: 17, color: "#fff" },
  subscribeBtnSub: { fontFamily: "Inter_400Regular", fontSize: 12, color: "rgba(255,255,255,0.75)" },
  restoreBtn: { marginTop: 16, alignItems: "center", paddingVertical: 10 },
  restoreText: { fontFamily: "Inter_500Medium", fontSize: 14 },
  legalText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    paddingHorizontal: 32,
    marginTop: 16,
    lineHeight: 16,
  },
});
