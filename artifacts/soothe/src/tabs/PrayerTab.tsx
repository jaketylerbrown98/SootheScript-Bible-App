import { useAppContext } from "@/context/AppContext";
import { useGeneratePrayer } from "@workspace/api-client-react";
import { PrayerCard } from "@/components/PrayerCard";
import { Loader2, Sparkles, X } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { useIsPremium } from "@/hooks/use-premium";

export function PrayerTab() {
  const { selectedEmotions, toggleEmotion, setActiveTab, bibleTranslation } = useAppContext();
  const { mutate: generatePrayer, data, isPending, reset } = useGeneratePrayer();
  const isPremium = useIsPremium();

  const handleGenerate = () => {
    if (selectedEmotions.length === 0) return;
    generatePrayer({
      data: { emotions: selectedEmotions, translation: bibleTranslation }
    });
  };

  return (
    <div className="min-h-screen pb-28 pt-12 px-6 max-w-md mx-auto animate-in fade-in duration-500">
      
      <div className="text-center space-y-3 mb-10">
        <h1 className="text-3xl font-serif text-foreground font-medium flex items-center justify-center gap-2">
          Your Personal Prayer
        </h1>
        <p className="text-muted-foreground text-sm">
          Let AI craft a compassionate, biblically-grounded prayer for your current emotional state.
        </p>
      </div>

      {!data ? (
        <div className="space-y-8">
          <div className="glass-card rounded-2xl p-6">
            <h3 className="font-medium text-foreground mb-4">Selected Emotions</h3>
            
            {selectedEmotions.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-muted-foreground text-sm mb-4">No emotions selected yet.</p>
                <button 
                  onClick={() => setActiveTab("soothe")}
                  className="text-primary font-medium hover:underline"
                >
                  Go to Soothe tab to select
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedEmotions.map((emotion) => (
                  <span 
                    key={emotion} 
                    className="flex items-center gap-1.5 pl-3 pr-2 py-1.5 bg-primary/10 text-primary font-medium text-sm rounded-full capitalize"
                  >
                    {emotion}
                    <button 
                      onClick={() => toggleEmotion(emotion)}
                      className="p-0.5 rounded-full hover:bg-primary/20 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={selectedEmotions.length === 0 || isPending}
            className="w-full py-4 rounded-2xl bg-foreground text-background font-semibold text-lg shadow-xl shadow-black/10 disabled:opacity-50 flex items-center justify-center gap-2 hover:bg-foreground/90 transition-all hover:-translate-y-0.5 active:translate-y-0"
          >
            {isPending ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-5 h-5" /> Generate Prayer
              </>
            )}
          </button>

          {!isPremium && <AdBanner className="pt-2" />}
        </div>
      ) : (
        <div className="space-y-6">
          <PrayerCard prayer={data.prayer} emotions={data.emotions} />

          {!isPremium && <AdBanner className="py-2" />}
          
          <div className="pt-2 text-center">
            <button 
              onClick={() => reset()}
              className="text-muted-foreground font-medium text-sm hover:text-primary transition-colors underline underline-offset-4"
            >
              Generate another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
