import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@workspace/replit-auth-web";
import { useAppContext, type BibleTranslation } from "@/context/AppContext";
import { useGetUserPremiumStatus, useGetUserStreak } from "@workspace/api-client-react";
import { PremiumModal } from "@/components/PremiumModal";
import { motion } from "framer-motion";
import {
  Sun,
  Moon,
  Monitor,
  Bell,
  BookOpen,
  Type,
  Crown,
  LogOut,
  ChevronRight,
  Shield,
  Star,
  Flame,
  User,
  Check,
  BookMarked,
} from "lucide-react";

function Toggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${
        enabled ? "bg-primary" : "bg-gray-200 dark:bg-gray-700"
      }`}
    >
      <motion.span
        animate={{ x: enabled ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="inline-block h-5 w-5 rounded-full bg-white shadow-sm"
      />
    </button>
  );
}

function SettingsRow({
  icon: Icon,
  iconColor,
  label,
  sublabel,
  right,
  onClick,
}: {
  icon: React.ElementType;
  iconColor: string;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => e.key === "Enter" && onClick() : undefined}
      className={`w-full flex items-center gap-3 px-4 py-3.5 transition-colors ${onClick ? "hover:bg-muted/50 active:bg-muted cursor-pointer" : ""}`}
    >
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${iconColor}`}>
        <Icon className="w-[18px] h-[18px] text-white" />
      </div>
      <div className="flex-1 text-left min-w-0">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {sublabel && <p className="text-xs text-muted-foreground mt-0.5">{sublabel}</p>}
      </div>
      {right ?? (onClick && <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />)}
    </div>
  );
}

function SectionCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-card rounded-2xl border border-border overflow-hidden shadow-sm ${className}`}>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="mx-4 h-px bg-border" />;
}

export function AccountTab() {
  const { user, isAuthenticated, login, logout } = useAuth();
  const {
    theme, setTheme, textSize, setTextSize,
    notificationsEnabled, setNotificationsEnabled,
    reminderTime, setReminderTime,
    readingReminders, setReadingReminders,
    bibleTranslation, setBibleTranslation,
  } = useAppContext();

  const TRANSLATIONS: { value: BibleTranslation; label: string; full: string }[] = [
    { value: "KJV",  label: "KJV",  full: "King James Version" },
    { value: "NIV",  label: "NIV",  full: "New International Version" },
    { value: "ESV",  label: "ESV",  full: "English Standard Version" },
    { value: "NKJV", label: "NKJV", full: "New King James Version" },
    { value: "NLT",  label: "NLT",  full: "New Living Translation" },
    { value: "CSB",  label: "CSB",  full: "Christian Standard Bible" },
    { value: "NASB", label: "NASB", full: "New American Standard Bible" },
    { value: "AMP",  label: "AMP",  full: "Amplified Bible" },
    { value: "MSG",  label: "MSG",  full: "The Message" },
  ];
  const [showPremium, setShowPremium] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const { data: premiumData, refetch: refetchPremium } = useGetUserPremiumStatus({
    query: { enabled: isAuthenticated }
  });
  const { data: streakData } = useGetUserStreak({
    query: { enabled: isAuthenticated }
  });

  const nextBillingDate = (() => {
    const apiDate = premiumData?.subscriptionEndsAt;
    if (apiDate) return new Date(apiDate);
    const expiresStr = localStorage.getItem("soothe_premium_expires");
    if (expiresStr) return new Date(expiresStr);
    const start = localStorage.getItem("soothe_premium_start");
    if (!start) return null;
    const d = new Date(start);
    d.setMonth(d.getMonth() + 1);
    return d;
  })();

  const isCancelled = localStorage.getItem("soothe_premium_cancelled") === "true";

  const isPremium = (() => {
    if (premiumData?.isPremium === true) return true;
    if (localStorage.getItem("premiumUser") !== "true") return false;
    if (!isCancelled) return true;
    const exp = localStorage.getItem("soothe_premium_expires");
    return exp ? new Date(exp) > new Date() : true;
  })();

  // If premium lapses while a non-KJV translation is selected, reset to KJV
  // Refresh premium status when the user returns to this tab after paying.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") refetchPremium();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", () => refetchPremium());
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refetchPremium]);

  useEffect(() => {
    if (!isPremium && bibleTranslation !== "KJV") {
      setBibleTranslation("KJV");
    }
  }, [isPremium, bibleTranslation, setBibleTranslation]);

  const handleCancelSubscription = useCallback(() => {
    const expires = nextBillingDate ?? (() => {
      const d = new Date();
      d.setMonth(d.getMonth() + 1);
      return d;
    })();
    localStorage.setItem("soothe_premium_cancelled", "true");
    localStorage.setItem("soothe_premium_expires", expires.toISOString());
    setShowCancelConfirm(false);
  }, [nextBillingDate]);

  const themeOptions: { value: typeof theme; label: string; icon: React.ElementType }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark",  label: "Dark",  icon: Moon },
    { value: "system", label: "Auto", icon: Monitor },
  ];

  return (
    <>
      <PremiumModal open={showPremium} onClose={() => setShowPremium(false)} />

      <div className="min-h-screen pb-28 pt-10 animate-in fade-in duration-500">
        <div className="max-w-md mx-auto px-4 space-y-5">

          {/* ── Profile ── */}
          <SectionCard>
            {isAuthenticated ? (
              <div className="flex items-center gap-4 p-5">
                {user?.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt="Profile"
                    className="w-16 h-16 rounded-2xl object-cover flex-shrink-0 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-primary/60" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-foreground text-lg truncate">
                    {user?.firstName && user?.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user?.firstName ?? "Friend"}
                  </p>
                  {user?.email && (
                    <p className="text-sm text-muted-foreground truncate mt-0.5">{user.email}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2">
                    {isPremium ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-500 dark:bg-yellow-900/30 text-white dark:text-yellow-400 text-xs font-semibold rounded-full">
                        <Crown className="w-3 h-3" /> Premium
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-muted text-muted-foreground text-xs font-medium rounded-full">
                        Free plan
                      </span>
                    )}
                    {streakData && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Flame className="w-3.5 h-3.5 text-orange-500" />
                        {streakData.currentStreak} day streak
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-5 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-3">
                  <User className="w-8 h-8 text-muted-foreground" />
                </div>
                <p className="font-semibold text-foreground mb-1">Sign in to your account</p>
                <p className="text-sm text-muted-foreground mb-4">Access your journal, streak, and personalized settings.</p>
                <button
                  onClick={login}
                  className="px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm shadow-sm shadow-primary/20 hover:bg-primary/90 transition-colors"
                >
                  Sign In
                </button>
              </div>
            )}
          </SectionCard>

          {/* ── Subscription ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-2">Subscription</p>
            <SectionCard>
              {isPremium ? (
                <div className="p-5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 dark:bg-yellow-900/30 flex items-center justify-center flex-shrink-0">
                      <Crown className="w-5 h-5 text-white dark:text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">SootheScript Premium</p>
                      {isCancelled ? (
                        <p className="text-sm text-orange-500 font-medium mt-0.5">Cancelled</p>
                      ) : (
                        <p className="text-sm text-muted-foreground mt-0.5">$5 / month · Active</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {isCancelled && nextBillingDate
                          ? `Access until ${nextBillingDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
                          : nextBillingDate
                          ? `Next billing: ${nextBillingDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`
                          : "Subscription active"}
                      </p>
                    </div>
                  </div>

                  {/* Cancelled notice */}
                  {isCancelled && (
                    <div className="mt-3 p-3 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/30">
                      <p className="text-xs text-orange-700 dark:text-orange-400 leading-relaxed">
                        Your subscription has been cancelled. You'll keep full access to all premium features until{" "}
                        <span className="font-semibold">
                          {nextBillingDate
                            ? nextBillingDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                            : "the end of your billing period"}
                        </span>
                        . No further charges will be made.
                      </p>
                    </div>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {["Private Journal", "Ad-free", "Streak tracking", "Prayer TTS"].map((f) => (
                      <div key={f} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Check className="w-3.5 h-3.5 text-green-500 flex-shrink-0" /> {f}
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-3">
                    <button
                      onClick={() => {
                        const url = new URL("https://buy.stripe.com/fZu8wR64rbfCh0R7z9e3e03");
                        if (user?.id) url.searchParams.set("client_reference_id", user.id);
                        window.open(url.toString(), "_blank");
                      }}
                      className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
                    >
                      Manage subscription
                    </button>
                    {!isCancelled && (
                      <>
                        <span className="text-muted-foreground/40 text-xs">·</span>
                        <button
                          onClick={() => setShowCancelConfirm(true)}
                          className="text-xs text-destructive/70 underline underline-offset-2 hover:text-destructive transition-colors"
                        >
                          Cancel subscription
                        </button>
                      </>
                    )}
                  </div>

                  {/* Inline cancel confirmation */}
                  {showCancelConfirm && !isCancelled && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 p-4 rounded-2xl bg-destructive/8 border border-destructive/20"
                    >
                      <p className="text-sm font-semibold text-destructive mb-1">Cancel your subscription?</p>
                      <p className="text-xs text-muted-foreground leading-relaxed mb-3">
                        You'll keep full access until{" "}
                        <span className="font-semibold text-foreground">
                          {nextBillingDate
                            ? nextBillingDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
                            : "the end of your billing period"}
                        </span>
                        . After that, premium features will no longer be available.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCancelSubscription}
                          className="flex-1 py-2 rounded-xl bg-destructive text-white text-xs font-semibold hover:bg-destructive/90 transition-colors"
                        >
                          Yes, cancel
                        </button>
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          className="flex-1 py-2 rounded-xl bg-muted text-foreground text-xs font-semibold hover:bg-muted/70 transition-colors"
                        >
                          Keep Premium
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                <>
                  <button
                    onClick={() => setShowPremium(true)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-muted/40 transition-colors"
                  >
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center flex-shrink-0">
                      <Star className="w-[18px] h-[18px] text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-foreground">Upgrade to Premium</p>
                      <p className="text-xs text-muted-foreground">Journal, ad-free & more · $5/month</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  </button>
                  <button
                    onClick={() => refetchPremium()}
                    className="w-full py-2 text-xs text-muted-foreground hover:text-foreground transition-colors border-t border-border/40"
                  >
                    Already subscribed? Tap to refresh
                  </button>
                </>
              )}
            </SectionCard>
          </div>

          {/* ── Appearance ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-2">Appearance</p>
            <SectionCard>
              <div className="p-4 space-y-3">
                <p className="text-sm font-medium text-foreground px-1">Theme</p>
                <div className="grid grid-cols-3 gap-2">
                  {themeOptions.map(({ value, label, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setTheme(value)}
                      className={`flex flex-col items-center gap-2 py-3 rounded-xl border-2 transition-all ${
                        theme === value
                          ? "border-primary bg-primary/8 text-primary"
                          : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30"
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <Divider />
              <div className="p-4 space-y-2">
                <p className="text-sm font-medium text-foreground px-1">Text Size</p>
                <div className="flex gap-2">
                  {(["normal", "large"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setTextSize(s)}
                      className={`flex-1 py-2.5 rounded-xl border-2 text-sm font-semibold transition-all capitalize ${
                        textSize === s
                          ? "border-primary bg-primary/8 text-primary"
                          : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30"
                      }`}
                      style={{ fontSize: s === "large" ? "15px" : "13px" }}
                    >
                      {s === "normal" ? "Normal" : "Large Aa"}
                    </button>
                  ))}
                </div>
              </div>
            </SectionCard>
          </div>

          {/* ── Scripture ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-2">Scripture</p>
            <SectionCard>
              <div className="p-4 space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <BookMarked className="w-4 h-4 text-primary" />
                  <p className="text-sm font-medium text-foreground">Bible Translation</p>
                  <span className="ml-auto text-xs text-muted-foreground font-medium">
                    {TRANSLATIONS.find(t => t.value === bibleTranslation)?.full}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {TRANSLATIONS.map(({ value, label }) => {
                    const locked = value !== "KJV" && !isPremium;
                    const active = bibleTranslation === value;
                    return (
                      <button
                        key={value}
                        onClick={() => {
                          if (locked) {
                            setShowPremium(true);
                          } else {
                            setBibleTranslation(value);
                          }
                        }}
                        className={`relative py-2.5 rounded-xl border-2 text-xs font-bold transition-all ${
                          active
                            ? "border-primary bg-primary/8 text-primary"
                            : locked
                            ? "border-border bg-muted/20 text-muted-foreground/50 cursor-pointer"
                            : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30"
                        }`}
                      >
                        {label}
                        {locked && (
                          <Crown className="absolute top-1 right-1 w-2.5 h-2.5 text-amber-500" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {!isPremium && (
                  <p className="text-[11px] text-muted-foreground px-1 flex items-center gap-1.5">
                    <Crown className="w-3 h-3 text-amber-500 flex-shrink-0" />
                    Premium unlocks NIV, ESV, NKJV, and 5 more translations
                  </p>
                )}
              </div>
            </SectionCard>
          </div>

          {/* ── Notifications ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-2">Notifications</p>
            <SectionCard>
              <SettingsRow
                icon={Bell}
                iconColor="bg-purple-500"
                label="Daily Reminders"
                sublabel="Open your heart to Scripture each day"
                right={
                  <Toggle
                    enabled={notificationsEnabled}
                    onToggle={() => setNotificationsEnabled(!notificationsEnabled)}
                  />
                }
              />
              {notificationsEnabled && (
                <>
                  <Divider />
                  <div className="flex items-center gap-3 px-4 py-3.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                      <Bell className="w-[18px] h-[18px] text-purple-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">Reminder Time</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        You'll be reminded at {(() => {
                          const [h, m] = reminderTime.split(":").map(Number);
                          const period = h >= 12 ? "PM" : "AM";
                          const displayH = h % 12 === 0 ? 12 : h % 12;
                          return `${displayH}:${String(m).padStart(2, "0")} ${period}`;
                        })()}
                      </p>
                    </div>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
                    />
                  </div>
                </>
              )}
              <Divider />
              <SettingsRow
                icon={BookOpen}
                iconColor="bg-blue-500"
                label="Reading Reminders"
                sublabel="Evening nudge to journal your day"
                right={
                  <Toggle
                    enabled={readingReminders}
                    onToggle={() => setReadingReminders(!readingReminders)}
                  />
                }
              />
            </SectionCard>
          </div>

          {/* ── About ── */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest px-1 mb-2">About</p>
            <SectionCard>
              <SettingsRow
                icon={Shield}
                iconColor="bg-green-500"
                label="Privacy Policy"
                onClick={() => window.open("https://example.com/privacy", "_blank")}
              />
              <Divider />
              <SettingsRow
                icon={Type}
                iconColor="bg-orange-500"
                label="Terms of Service"
                onClick={() => window.open("https://example.com/terms", "_blank")}
              />
              <Divider />
              <div className="px-4 py-3 flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Version</span>
                <span className="text-sm font-medium text-foreground">1.0.0</span>
              </div>
            </SectionCard>
          </div>

          {/* ── Sign Out ── */}
          {isAuthenticated && (
            <SectionCard>
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-4 text-destructive font-semibold hover:bg-destructive/5 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </SectionCard>
          )}

          <div className="h-2" />
        </div>
      </div>
    </>
  );
}
