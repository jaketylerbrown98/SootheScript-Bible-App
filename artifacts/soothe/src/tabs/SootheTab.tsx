import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppContext } from "@/context/AppContext";
import { useGetVersesByMultipleEmotions } from "@workspace/api-client-react";
import { VerseCard } from "@/components/VerseCard";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";
import { Loader2, ArrowRight } from "lucide-react";

const EMOTIONS = [
  { id: "joy", label: "Joy", icon: "✨", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  { id: "anxiety", label: "Anxiety", icon: "🌊", color: "bg-blue-100 text-blue-800 border-blue-200" },
  { id: "anger", label: "Anger", icon: "🍃", color: "bg-red-100 text-red-800 border-red-200" },
  { id: "sadness", label: "Sadness", icon: "🌧️", color: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  { id: "fear", label: "Fear", icon: "🕯️", color: "bg-purple-100 text-purple-800 border-purple-200" },
  { id: "peace", label: "Peace", icon: "🕊️", color: "bg-teal-100 text-teal-800 border-teal-200" },
  { id: "gratitude", label: "Gratitude", icon: "🌸", color: "bg-pink-100 text-pink-800 border-pink-200" },
  { id: "loneliness", label: "Loneliness", icon: "⭐", color: "bg-amber-100 text-amber-800 border-amber-200" },
  { id: "hope", label: "Hope", icon: "🌅", color: "bg-orange-100 text-orange-800 border-orange-200" },
  { id: "stress", label: "Stress", icon: "⛰️", color: "bg-slate-100 text-slate-800 border-slate-200" },
];

export function SootheTab() {
  const { selectedEmotions, toggleEmotion, setActiveTab } = useAppContext();
  const isPremium = useIsPremium();
  const [hasSearched, setHasSearched] = useState(false);
  
  const { mutate: fetchVerses, data, isPending, error } = useGetVersesByMultipleEmotions();

  const handleSoothe = () => {
    if (selectedEmotions.length === 0) return;
    setHasSearched(true);
    fetchVerses({ data: { emotions: selectedEmotions } });
  };

  return (
    <div className="min-h-screen pb-28 pt-12 px-6 max-w-md mx-auto animate-in fade-in duration-500">
      
      {!hasSearched || error ? (
        <div className="space-y-8">
          <div className="text-center space-y-3">
            <h1 className="text-3xl font-serif text-foreground font-medium">How are you feeling?</h1>
            <p className="text-muted-foreground text-sm">Select up to 3 emotions to receive comforting scripture.</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {EMOTIONS.map((emotion) => {
              const isSelected = selectedEmotions.includes(emotion.id);
              return (
                <button
                  key={emotion.id}
                  onClick={() => toggleEmotion(emotion.id)}
                  className={`
                    relative p-4 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-3 hover-elevate outline-none
                    ${isSelected 
                      ? `ring-2 ring-primary ring-offset-2 ring-offset-background ${emotion.color}` 
                      : "bg-card border-border text-foreground hover:border-primary/30"
                    }
                  `}
                >
                  <span className="text-3xl">{emotion.icon}</span>
                  <span className="font-medium text-sm">{emotion.label}</span>
                  
                  {isSelected && (
                    <motion.div layoutId="selectedBadge" className="absolute -top-2 -right-2 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-bold border-2 border-background shadow-sm">
                      ✓
                    </motion.div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-4 pb-8">
            <button
              onClick={handleSoothe}
              disabled={selectedEmotions.length === 0}
              className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-semibold text-lg shadow-lg shadow-primary/25 disabled:opacity-50 disabled:shadow-none hover:shadow-xl hover:shadow-primary/30 transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:transform-none"
            >
              Soothe Me
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <button 
              onClick={() => setHasSearched(false)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 bg-secondary/50 rounded-full"
            >
              ← Back to emotions
            </button>
            <div className="flex gap-1">
              {selectedEmotions.map(e => (
                <span key={e} className="w-2 h-2 rounded-full bg-primary" />
              ))}
            </div>
          </div>

          {isPending ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
              <p className="text-muted-foreground font-medium animate-pulse">Finding comfort in the Word...</p>
            </div>
          ) : data ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-serif font-medium text-center pb-4 border-b border-border/50">
                Words of Comfort
              </h2>
              
              <div className="space-y-5">
                {data.verses.map((verse, idx) => (
                  <VerseCard key={`${verse.reference}-${idx}`} {...verse} />
                ))}
              </div>

              <div className="pt-8 pb-4 space-y-4">
                {!isPremium && <AdBanner className="py-2" />}
                <button
                  onClick={() => setActiveTab("prayer")}
                  className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-secondary text-secondary-foreground font-semibold text-lg shadow-sm hover:bg-secondary/80 transition-all hover-elevate"
                >
                  Generate AI Prayer <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
