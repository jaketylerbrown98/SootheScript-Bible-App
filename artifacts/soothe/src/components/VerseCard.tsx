import { Heart, Volume2, Loader2, Pause } from "lucide-react";
import { useAuth } from "@workspace/replit-auth-web";
import { useToast } from "@/hooks/use-toast";
import { useAddFavorite, useListFavorites } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useAudioPlayer } from "@/hooks/use-audio";
import { useAppContext } from "@/context/AppContext";

interface VerseCardProps {
  reference: string;
  text: string;
  emotion?: string | null;
}

export function VerseCard({ reference, text, emotion }: VerseCardProps) {
  const { isAuthenticated } = useAuth();
  const { bibleTranslation } = useAppContext();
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
          title: "Saved to favorites",
          description: "This verse has been added to your collection.",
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
    (f) => f.reference === reference && f.type === "verse"
  );

  const handleSave = () => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites.",
      });
      return;
    }
    if (isSaved) return;

    addFavorite({
      data: {
        type: "verse",
        emotion: emotion || "general",
        content: text,
        reference: reference,
      }
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-2xl p-6 relative overflow-hidden group"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-primary/40 rounded-l-2xl" />
      
      {emotion && (
        <span className="inline-block px-3 py-1 bg-secondary/50 text-secondary-foreground text-xs font-medium rounded-full mb-4 capitalize">
          {emotion}
        </span>
      )}
      
      <p className="font-serif text-xl leading-relaxed text-foreground mb-4">
        "{text}"
      </p>
      
      <div className="flex items-center justify-between mt-6">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-primary text-sm tracking-wide uppercase">
            {reference}
          </span>
          <span className="px-1.5 py-0.5 rounded-md bg-primary/8 text-primary/70 text-[10px] font-bold tracking-wider uppercase border border-primary/15">
            {bibleTranslation}
          </span>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => togglePlay(text)}
            disabled={isGenerating}
            className="p-2.5 rounded-full hover:bg-secondary/50 text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
            title="Listen to verse"
          >
            {isGenerating ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-5 h-5 text-primary" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>
          
          <button
            onClick={handleSave}
            disabled={isAdding || isSaved}
            className={`p-2.5 rounded-full hover:bg-secondary/50 transition-colors ${
              isSaved ? "text-destructive" : "text-muted-foreground hover:text-destructive"
            }`}
            title="Save to favorites"
          >
            {isAdding ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Heart className={`w-5 h-5 ${isSaved ? "fill-current" : ""}`} />
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
