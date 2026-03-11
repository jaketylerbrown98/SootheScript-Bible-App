import { useState, useEffect, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { BottomTabs } from "@/components/BottomTabs";
import { RatingPrompt } from "@/components/RatingPrompt";
import { NotificationSetup } from "@/components/NotificationSetup";
import { PaymentSuccessModal } from "@/components/PaymentSuccessModal";
import { SplashScreen } from "@/components/SplashScreen";

import { HomeTab } from "@/tabs/HomeTab";
import { SootheTab } from "@/tabs/SootheTab";
import { PrayerTab } from "@/tabs/PrayerTab";
import { JournalTab } from "@/tabs/JournalTab";
import { CalendarTab } from "@/tabs/CalendarTab";
import { AccountTab } from "@/tabs/AccountTab";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function TabRenderer() {
  const { activeTab } = useAppContext();

  switch (activeTab) {
    case "home":     return <HomeTab />;
    case "soothe":   return <SootheTab />;
    case "prayer":   return <PrayerTab />;
    case "journal":  return <JournalTab />;
    case "calendar": return <CalendarTab />;
    case "account":  return <AccountTab />;
    default:         return <HomeTab />;
  }
}

function MainLayout() {
  const { isDark, setActiveTab } = useAppContext();
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

  useEffect(() => {
    // Path 1: redirected back via ?payment_success=true URL param
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment_success") === "true") {
      localStorage.setItem("premiumUser", "true");
      triggerSuccessModal();
      const clean = new URL(window.location.href);
      clean.searchParams.delete("payment_success");
      window.history.replaceState({}, "", clean.toString());
      return;
    }

    // Path 2: redirected back from /payment-success.html which set a one-time flag
    if (localStorage.getItem("soothe_premium_just_subscribed") === "true") {
      localStorage.removeItem("soothe_premium_just_subscribed");
      triggerSuccessModal();
    }
  }, []);

  function triggerSuccessModal() {
    if (!localStorage.getItem("soothe_premium_start")) {
      localStorage.setItem("soothe_premium_start", new Date().toISOString());
    }
    setShowPaymentSuccess(true);
    setActiveTab("account");
  }

  return (
    <div className={`min-h-[100dvh] bg-background text-foreground font-sans selection:bg-primary/20 selection:text-primary relative flex flex-col overflow-x-hidden transition-colors duration-300 ${isDark ? "dark" : ""}`}>
      <main className="flex-1 w-full relative z-0">
        <TabRenderer />
      </main>

      <BottomTabs />
      <RatingPrompt />
      <NotificationSetup />
      <PaymentSuccessModal
        open={showPaymentSuccess}
        onClose={() => setShowPaymentSuccess(false)}
      />
    </div>
  );
}

function App() {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);

  return (
    <QueryClientProvider client={queryClient}>
      {!splashDone && <SplashScreen onDone={handleSplashDone} />}
      <AppProvider>
        <MainLayout />
      </AppProvider>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
