import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { BottomTabs } from "@/components/BottomTabs";
import { RatingPrompt } from "@/components/RatingPrompt";
import { NotificationSetup } from "@/components/NotificationSetup";
import { PaymentSuccessModal } from "@/components/PaymentSuccessModal";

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
    // Detect redirect back from Stripe success page via URL param
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment_success") === "true") {
      localStorage.setItem("premiumUser", "true");
      triggerSuccessModal();
      const clean = new URL(window.location.href);
      clean.searchParams.delete("payment_success");
      window.history.replaceState({}, "", clean.toString());
      return;
    }

    // Detect redirect back from Stripe success page via localStorage flag
    // (set by the Stripe success page before redirecting here)
    const justSubscribed = localStorage.getItem("premiumUser") === "true"
      && sessionStorage.getItem("soothe_premium_welcomed") !== "true";
    if (justSubscribed) {
      triggerSuccessModal();
    }
  }, []);

  function triggerSuccessModal() {
    sessionStorage.setItem("soothe_premium_welcomed", "true");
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
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <MainLayout />
      </AppProvider>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
