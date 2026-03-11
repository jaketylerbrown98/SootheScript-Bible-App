import { useState, useEffect } from "react";
import { format } from "date-fns";
import { useAuth } from "@workspace/replit-auth-web";
import { useUpsertJournalEntry, useGetJournalEntryByDate, useListJournalEntries } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Loader2, BookOpen } from "lucide-react";
import { useAppContext } from "@/context/AppContext";

export function JournalTab() {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  const { setActiveTab } = useAppContext();
  
  const today = new Date();
  const dateString = format(today, "yyyy-MM-dd");
  
  const [content, setContent] = useState("");

  const { data: entryData, isLoading } = useGetJournalEntryByDate(dateString, {
    query: { enabled: isAuthenticated }
  });

  const { data: allEntries } = useListJournalEntries({
    query: { enabled: isAuthenticated }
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
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
        <BookOpen className="w-16 h-16 text-primary/30 mb-6" />
        <h2 className="text-2xl font-serif text-foreground font-medium mb-3">Your Private Journal</h2>
        <p className="text-muted-foreground mb-8 max-w-sm">Sign in to write daily reflections, track your emotional journey, and view your past entries securely.</p>
        <button 
          onClick={login}
          className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Sign In to Access
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-28 pt-12 px-6 max-w-md mx-auto animate-in fade-in duration-500">
      <div className="mb-8">
        <h1 className="text-4xl font-serif text-foreground font-semibold tracking-tight text-glow">
          {format(today, "EEEE")}
        </h1>
        <h2 className="text-xl text-primary font-medium mt-1">
          {format(today, "MMMM d, yyyy")}
        </h2>
      </div>

      <div className="space-y-6">
        <div className="relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/30 to-accent/30 rounded-3xl blur opacity-30 group-focus-within:opacity-60 transition duration-500"></div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your thoughts, reflections, and gratitude for today..."
            className="relative w-full min-h-[300px] p-6 rounded-3xl bg-card border-border/50 text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none leading-relaxed text-lg"
          />
        </div>

        <button
          onClick={handleSave}
          disabled={isPending || isLoading || content.trim() === ""}
          className="w-full py-4 rounded-2xl bg-foreground text-background font-semibold text-lg shadow-xl shadow-black/5 disabled:opacity-50 hover:bg-foreground/90 transition-all"
        >
          {isPending ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : "Save Entry"}
        </button>

        {allEntries && allEntries.entries.length > 0 && (
          <div className="pt-8 pb-4 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              You have {allEntries.entries.length} past entries.
            </p>
            <button 
              onClick={() => setActiveTab("calendar")}
              className="px-6 py-2 bg-secondary/50 text-secondary-foreground rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              View in Calendar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
