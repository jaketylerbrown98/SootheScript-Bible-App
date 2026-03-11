import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { useUpsertJournalEntry, useGetJournalEntryByDate, useListJournalEntries } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BookOpen, Lock, Sparkles } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { PremiumModal } from "@/components/PremiumModal";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";

export function JournalTab() {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const { setActiveTab } = useAppContext();
  const [showPremium, setShowPremium] = useState(false);
  
  const isPremium = useIsPremium();
  
  const today = new Date();
  const dateString = format(today, "yyyy-MM-dd");
  
  const [content, setContent] = useState("");

  const { data: entryData, isLoading } = useGetJournalEntryByDate(dateString, {
    query: { enabled: isAuthenticated && isPremium }
  });

  const { data: allEntries } = useListJournalEntries({
    query: { enabled: isAuthenticated && isPremium }
  });

  const { mutate: saveEntry, isPending } = useUpsertJournalEntry({
    mutation: {
      onSuccess: () => {
        toast({
          title: "Journal saved",
          description: "Your thoughts have been safely stored.",
        });
      },
      onError: () => {
        toast({
          title: "Failed to save",
          description: "There was an error saving your entry.",
          variant: "destructive",
        });
      }
    }
  });

  useEffect(() => {
    if (entryData?.entry) {
      setContent(entryData.entry.content);
    }
  }, [entryData]);

  const handleSave = () => {
    if (!content.trim()) return;
    saveEntry({
      data: {
        date: dateString,
        content: content.trim(),
      }
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <BookOpen className="w-16 h-16 text-primary/30 mb-6" />
        <h2 className="text-2xl font-serif text-foreground font-medium mb-3">Your Private Journal</h2>
        <p className="text-muted-foreground mb-8 max-w-sm leading-relaxed">Sign in to write daily reflections, track your emotional journey, and view your past entries securely.</p>
        <button 
          onClick={login}
          className="px-8 py-3 rounded-2xl bg-primary text-white font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Sign In to Access
        </button>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <>
        <PremiumModal open={showPremium} onClose={() => setShowPremium(false)} />
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto">
              <BookOpen className="w-10 h-10 text-primary/60" />
            </div>
            <div className="absolute -top-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30">
              <Lock className="w-4 h-4 text-white" />
            </div>
          </div>
          
          <h2 className="text-2xl font-serif font-semibold text-foreground mb-2">Premium Journal</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-2 max-w-xs">
            Write daily reflections, track your spiritual journey, and return to past entries.
          </p>
          <p className="text-primary/70 text-sm font-medium mb-8">All for just $5 / month</p>

          <div className="space-y-2.5 w-full max-w-xs mb-8">
            {[
              "Private, encrypted daily entries",
              "View past entries in Calendar",
              "Ad-free, peaceful experience",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 bg-muted/50 rounded-xl px-4 py-3">
                <Sparkles className="w-4 h-4 text-primary flex-shrink-0" />
                <span className="text-sm text-foreground">{item}</span>
              </div>
            ))}
          </div>
          
          <button
            onClick={() => setShowPremium(true)}
            className="w-full max-w-xs py-4 rounded-2xl bg-primary text-white font-bold text-base shadow-lg shadow-primary/25 hover:bg-primary/90 hover:-translate-y-0.5 active:scale-[0.98] transition-all"
          >
            Unlock Premium — $5/mo
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen pb-28 pt-12 px-6 max-w-md mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-serif text-foreground font-semibold tracking-tight">
          {format(today, "EEEE")}
        </h1>
        <h2 className="text-xl text-primary font-medium mt-1">
          {format(today, "MMMM d, yyyy")}
        </h2>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/20 to-accent/20 rounded-3xl blur opacity-40 group-focus-within:opacity-70 transition duration-500"></div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts, reflections, and gratitude for today..."
            className="relative w-full min-h-[300px] p-6 rounded-3xl bg-white border border-border/60 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none leading-relaxed text-lg shadow-sm"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={isPending || isLoading || content.trim() === ""}
          className="w-full py-4 rounded-2xl bg-primary text-white font-semibold text-lg shadow-lg shadow-primary/20 disabled:opacity-50 hover:bg-primary/90 hover:-translate-y-0.5 transition-all"
        >
          {isPending ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : "Save Entry"}
        </button>

        {allEntries && allEntries.entries.length > 0 && (
          <div className="pt-4 pb-2 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              You have {allEntries.entries.length} past entries.
            </p>
            <button 
              onClick={() => setActiveTab("calendar")}
              className="px-6 py-2 bg-secondary text-secondary-foreground rounded-full text-sm font-medium hover:bg-secondary/80 transition-colors"
            >
              View in Calendar →
            </button>
          </div>
        )}

        {!isPremium && <AdBanner className="py-2" />}
      </div>
    </div>
  );
}
