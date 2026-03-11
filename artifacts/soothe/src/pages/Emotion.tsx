import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useState, useMemo } from "react";
import { 
  useGetVersesByEmotion, 
  useGeneratePrayer, 
  useListFavorites,
  getGetVersesByEmotionQueryKey,
  getListFavoritesQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@workspace/replit-auth-web";
import { useAudioPlayer } from "@/hooks/use-audio";
import { VerseCard } from "@/components/VerseCard";
import { PrayerCard } from "@/components/PrayerCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function EmotionPage() {
  const { emotionId } = useParams<{ emotionId: string }>();
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  
  const [generatedPrayer, setGeneratedPrayer] = useState<string | null>(null);
  const { playText, isPlaying, currentText, isLoading: isAudioLoading } = useAudioPlayer();

  const formattedEmotion = emotionId ? emotionId.charAt(0).toUpperCase() + emotionId.slice(1) : "";

  // Queries
  const { data: versesData, isLoading: versesLoading, error: versesError, refetch } = useGetVersesByEmotion(emotionId || "", {
    query: {
      enabled: !!emotionId,
      staleTime: 1000 * 60 * 60, // Cache for an hour
    }
  });

  const { data: favoritesData } = useListFavorites({
    query: {
      enabled: isAuthenticated,
    }
  });

  // Mutations
  const prayerMutation = useGeneratePrayer();

  const handleGeneratePrayer = async () => {
    if (!versesData?.verses) return;
    
    try {
      const response = await prayerMutation.mutateAsync({
        data: {
          emotion: formattedEmotion,
          verses: versesData.verses.slice(0, 3), // Send top 3 verses for context
          userName: user?.firstName || null
        }
      });
      setGeneratedPrayer(response.prayer);
    } catch (error) {
      console.error("Failed to generate prayer:", error);
    }
  };

  const invalidateFavorites = () => {
    queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
  };

  // Helper to check if a content string is favorited
  const getFavoriteInfo = (content: string) => {
    if (!favoritesData?.favorites) return { isFavorited: false, id: undefined };
    const fav = favoritesData.favorites.find(f => f.content === content);
    return { isFavorited: !!fav, id: fav?.id };
  };

  if (versesError) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold text-foreground mb-4">Something went wrong</h2>
        <p className="text-muted-foreground mb-8">We couldn't load the verses for this emotion.</p>
        <Button onClick={() => refetch()} variant="outline" className="rounded-xl hover-elevate">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 bg-gray-50/30">
      {/* Header Area */}
      <div className="bg-white border-b border-border/50 sticky top-20 z-40">
        <div className="max-w-4xl mx-auto px-4 py-6 sm:px-6">
          <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to emotions
          </Link>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-foreground capitalize">
            Verses for <span className="text-primary">{formattedEmotion}</span>
          </h1>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 mt-8 space-y-12">
        {/* Verses Section */}
        <section className="space-y-6">
          {versesLoading ? (
            Array(4).fill(0).map((_, i) => (
              <Skeleton key={i} className="w-full h-40 rounded-2xl" />
            ))
          ) : versesData?.verses?.map((verse) => {
            const { isFavorited, id } = getFavoriteInfo(verse.text);
            return (
              <VerseCard
                key={verse.reference}
                verse={verse}
                emotion={formattedEmotion}
                isFavorited={isFavorited}
                favoriteId={id}
                onFavoriteToggle={invalidateFavorites}
                onAudioPlay={playText}
                isAudioPlaying={isPlaying && currentText === verse.text}
                isAudioLoading={isAudioLoading && currentText === verse.text}
              />
            );
          })}
        </section>

        {/* Prayer Section */}
        <section className="pt-8 border-t border-border border-dashed">
          {!generatedPrayer ? (
            <div className="text-center py-12 bg-primary/5 rounded-3xl border border-primary/10">
              <Sparkles className="w-12 h-12 text-primary/40 mx-auto mb-4" />
              <h2 className="text-2xl font-display font-bold text-foreground mb-3">Need a personalized prayer?</h2>
              <p className="text-muted-foreground max-w-md mx-auto mb-8 px-4">
                Let AI craft a comforting prayer specific to {formattedEmotion.toLowerCase()}, drawing inspiration from these verses.
              </p>
              <Button 
                size="lg" 
                className="rounded-xl px-8 bg-primary hover:bg-primary/90 text-white font-semibold text-lg shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover-elevate"
                onClick={handleGeneratePrayer}
                disabled={prayerMutation.isPending || versesLoading}
              >
                {prayerMutation.isPending ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin mr-3" />
                    Generating Prayer...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate Prayer
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-2xl font-display font-bold text-center text-foreground mb-8">Your Personalized Prayer</h2>
              <PrayerCard 
                prayer={generatedPrayer}
                emotion={formattedEmotion}
                isFavorited={getFavoriteInfo(generatedPrayer).isFavorited}
                favoriteId={getFavoriteInfo(generatedPrayer).id}
                onFavoriteToggle={invalidateFavorites}
                onAudioPlay={playText}
                isAudioPlaying={isPlaying && currentText === generatedPrayer}
                isAudioLoading={isAudioLoading && currentText === generatedPrayer}
                onRegenerate={handleGeneratePrayer}
                isRegenerating={prayerMutation.isPending}
              />
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
