import { Link } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { useListFavorites, getListFavoritesQueryKey } from "@workspace/api-client-react";
import { VerseCard } from "@/components/VerseCard";
import { PrayerCard } from "@/components/PrayerCard";
import { useAudioPlayer } from "@/hooks/use-audio";
import { Button } from "@/components/ui/button";
import { Heart, BookOpen, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function FavoritesPage() {
  const { isAuthenticated, login } = useAuth();
  const queryClient = useQueryClient();
  const { playText, isPlaying, currentText, isLoading: isAudioLoading } = useAudioPlayer();

  const { data, isLoading } = useListFavorites({
    query: {
      enabled: isAuthenticated,
    }
  });

  const invalidateFavorites = () => {
    queryClient.invalidateQueries({ queryKey: getListFavoritesQueryKey() });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6 text-primary">
          <Heart className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-display font-bold text-foreground mb-4">Your Favorites</h1>
        <p className="text-lg text-muted-foreground max-w-md mx-auto mb-8">
          Sign in to save verses and prayers that bring you comfort so you can return to them anytime.
        </p>
        <Button size="lg" className="rounded-xl px-8 hover-elevate" onClick={login}>
          Sign In to Save Favorites
        </Button>
      </div>
    );
  }

  const verses = data?.favorites.filter(f => f.type === 'verse') || [];
  const prayers = data?.favorites.filter(f => f.type === 'prayer') || [];

  return (
    <div className="min-h-screen pb-24 max-w-4xl mx-auto px-4 sm:px-6 pt-12">
      <div className="mb-10">
        <h1 className="text-4xl font-display font-bold text-foreground flex items-center gap-3">
          <Heart className="w-8 h-8 text-destructive fill-destructive" />
          Saved Favorites
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">Your personal collection of comfort and peace.</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="w-full h-12 rounded-xl mb-8" />
          <Skeleton className="w-full h-40 rounded-2xl" />
          <Skeleton className="w-full h-40 rounded-2xl" />
        </div>
      ) : data?.favorites.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-border/50 border-dashed">
          <BookOpen className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-foreground mb-2">No favorites yet</h3>
          <p className="text-muted-foreground mb-6">Explore emotions and find verses that speak to you.</p>
          <Link href="/">
            <Button variant="outline" className="rounded-xl hover-elevate">Explore Home</Button>
          </Link>
        </div>
      ) : (
        <Tabs defaultValue={verses.length > 0 ? "verses" : "prayers"} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8 bg-muted/50 p-1 rounded-xl">
            <TabsTrigger value="verses" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">
              <BookOpen className="w-4 h-4 mr-2" />
              Verses ({verses.length})
            </TabsTrigger>
            <TabsTrigger value="prayers" className="rounded-lg text-base data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all">
              <Sparkles className="w-4 h-4 mr-2" />
              Prayers ({prayers.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="verses" className="space-y-6 animate-in fade-in-50 duration-500">
            {verses.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No saved verses yet.</p>
            ) : (
              verses.map(fav => (
                <div key={fav.id} className="relative">
                  <div className="absolute -left-2 top-6 bottom-6 w-1 bg-primary/20 rounded-r-md" />
                  <VerseCard
                    verse={{
                      text: fav.content,
                      reference: fav.reference || "Unknown",
                      book: "", chapter: 0, verse: 0 // Mocking required fields
                    }}
                    emotion={fav.emotion}
                    isFavorited={true}
                    favoriteId={fav.id}
                    onFavoriteToggle={invalidateFavorites}
                    onAudioPlay={playText}
                    isAudioPlaying={isPlaying && currentText === fav.content}
                    isAudioLoading={isAudioLoading && currentText === fav.content}
                  />
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent value="prayers" className="space-y-6 animate-in fade-in-50 duration-500">
            {prayers.length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No saved prayers yet.</p>
            ) : (
              prayers.map(fav => (
                <PrayerCard
                  key={fav.id}
                  prayer={fav.content}
                  emotion={fav.emotion}
                  isFavorited={true}
                  favoriteId={fav.id}
                  onFavoriteToggle={invalidateFavorites}
                  onAudioPlay={playText}
                  isAudioPlaying={isPlaying && currentText === fav.content}
                  isAudioLoading={isAudioLoading && currentText === fav.content}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
