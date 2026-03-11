import { Heart, Volume2, Loader2, Pause } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useToast } from "@/hooks/use-toast";
import { useAddFavorite, useListFavorites } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useAudioPlayer } from "@/hooks/use-audio";

interface PrayerCardProps {
  prayer: string;
  emotions: string[];
}

export function PrayerCard({ prayer, emotions }: PrayerCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isPlaying, isGenerating, togglePlay } = useAudioPlayer();

  const { data: favoritesData } = useListFavorites({
    query: { enabled: isAuthenticated },
  });
  
  const { mutate: addFavorite, isPending: isAdding } = useAddFavorite({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
        toast({
          title: "Prayer saved",
          description: "This prayer has been added to your collection.",
        });
      },
      onError: () => {
        toast({
          title: "Could not save",
          description: "Please try again later.",
          variant: "destructive",
        });
      }
    }
  });

  const isSaved = favoritesData?.favorites.some(
    (f) => f.content === prayer && f.type === "prayer"
  );

  const handleSave = () => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save prayers.",
      });
      return;
    }
    if (isSaved) return;

    addFavorite({
      data: {
        type: "prayer",
        emotion: emotions.join(", "),
        content: prayer,
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-panel rounded-3xl p-8 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-accent/20 rounded-full blur-3xl -ml-10 -mb-10" />
      
      <div className="relative z-10">
        <div className="flex flex-wrap gap-2 mb-6">
          {emotions.map(e => (
            <span key={e} className="inline-block px-3 py-1 bg-white/50 dark:bg-black/20 text-foreground text-xs font-medium rounded-full capitalize border border-border/50">
              {e}
            </span>
          ))}
        </div>
        
        <p className="font-serif text-2xl md:text-3xl leading-relaxed text-foreground mb-8 whitespace-pre-wrap">
          {prayer}
        </p>
        
        <div className="flex items-center gap-3 pt-6 border-t border-border/50">
          <button
            onClick={() => togglePlay(prayer)}
            disabled={isGenerating}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 font-medium transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <>
                <Pause className="w-5 h-5" />
                <span className="animate-pulse">Listening...</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5" />
                <span>Listen Aloud</span>
              </>
            )}
          </button>
          
          <button
            onClick={handleSave}
            disabled={isAdding || isSaved}
            className={`flex items-center justify-center p-3 rounded-xl transition-colors ${
              isSaved 
                ? "bg-destructive/10 text-destructive" 
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
            title="Save Prayer"
          >
            {isAdding ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              <Heart className={`w-6 h-6 ${isSaved ? "fill-current" : ""}`} />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
