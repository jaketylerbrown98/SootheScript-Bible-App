import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider, useAppContext } from "@/context/AppContext";
import { BottomTabs } from "@/components/BottomTabs";

// Tabs
import { HomeTab } from "@/tabs/HomeTab";
import { SootheTab } from "@/tabs/SootheTab";
import { PrayerTab } from "@/tabs/PrayerTab";
import { JournalTab } from "@/tabs/JournalTab";
import { CalendarTab } from "@/tabs/CalendarTab";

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
    case "home": return <HomeTab />;
    case "soothe": return <SootheTab />;
    case "prayer": return <PrayerTab />;
    case "journal": return <JournalTab />;
    case "calendar": return <CalendarTab />;
    default: return <HomeTab />;
  }
}

function MainLayout() {
  return (
    <div className="min-h-[100dvh] bg-background text-foreground font-sans selection:bg-primary/20 selection:text-primary relative flex flex-col overflow-x-hidden">
      {/* Global abstract soft lighting backdrop */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/10 blur-[100px]" />
        <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/15 blur-[100px]" />
        <div className="absolute top-[40%] left-[30%] w-[30%] h-[30%] rounded-full bg-secondary/20 blur-[80px]" />
      </div>
      
      <main className="flex-1 w-full relative z-0">
        <TabRenderer />
      </main>
      
      <BottomTabs />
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
