import { Heart, Volume2, Sparkles, RefreshCcw } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@workspace/replit-auth-web';
import { useToast } from '@/hooks/use-toast';
import { useAddFavorite, useDeleteFavorite } from '@workspace/api-client-react';
import { motion } from 'framer-motion';

interface PrayerCardProps {
  prayer: string;
  emotion: string;
  isFavorited?: boolean;
  favoriteId?: number;
  onAudioPlay: (text: string) => void;
  isAudioPlaying: boolean;
  isAudioLoading: boolean;
  onFavoriteToggle?: () => void;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

export function PrayerCard({
  prayer,
  emotion,
  isFavorited = false,
  favoriteId,
  onAudioPlay,
  isAudioPlaying,
  isAudioLoading,
  onFavoriteToggle,
  onRegenerate,
  isRegenerating = false
}: PrayerCardProps) {
  const { isAuthenticated, login } = useAuth();
  const { toast } = useToast();
  
  const addMutation = useAddFavorite();
  const deleteMutation = useDeleteFavorite();

  const handleFavoriteClick = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You must be signed in to save favorites.",
        action: <Button variant="outline" size="sm" onClick={login}>Sign In</Button>
      });
      return;
    }

    try {
      if (isFavorited && favoriteId) {
        await deleteMutation.mutateAsync({ id: favoriteId });
        toast({ description: "Removed from favorites." });
      } else {
        await addMutation.mutateAsync({
          data: {
            type: "prayer",
            emotion,
            content: prayer
          }
        });
        toast({ description: "Prayer saved to favorites." });
      }
      onFavoriteToggle?.();
    } catch (error) {
      toast({ 
        variant: "destructive", 
        description: "Failed to update favorites. Please try again." 
      });
    }
  };

  const isPending = addMutation.isPending || deleteMutation.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <Card className="p-8 rounded-3xl bg-gradient-to-br from-primary/5 via-white to-accent/10 border border-primary/20 shadow-lg shadow-primary/5 overflow-hidden relative">
        {/* Decorative background blur */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center gap-2 mb-6 relative z-10">
          <Sparkles className="w-5 h-5 text-primary" />
          <h3 className="font-display font-bold text-lg text-primary uppercase tracking-wider">A Prayer for {emotion}</h3>
        </div>
        
        <div className={`relative z-10 transition-opacity duration-300 ${isRegenerating ? 'opacity-50' : 'opacity-100'}`}>
          <p className="text-lg md:text-xl leading-relaxed text-foreground font-serif whitespace-pre-wrap">
            {prayer}
          </p>
        </div>
        
        <div className="mt-8 flex items-center justify-between border-t border-primary/10 pt-6 relative z-10">
          <div className="flex items-center gap-2">
            {onRegenerate && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-xl text-muted-foreground border-border hover:bg-primary/5 hover:text-primary transition-colors hover-elevate"
                onClick={onRegenerate}
                disabled={isRegenerating}
              >
                <RefreshCcw className={`w-4 h-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
                New Prayer
              </Button>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={`rounded-full h-11 w-11 transition-colors hover-elevate ${
                isAudioPlaying ? 'bg-primary/15 text-primary' : 'bg-white/50 text-muted-foreground hover:text-primary hover:bg-white'
              }`}
              onClick={() => onAudioPlay(prayer)}
              disabled={isAudioLoading || isRegenerating}
            >
              {isAudioLoading ? (
                <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              ) : (
                <Volume2 className={`w-5 h-5 ${isAudioPlaying ? 'animate-pulse' : ''}`} />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className={`rounded-full h-11 w-11 transition-all hover-elevate ${
                isFavorited 
                  ? 'text-destructive bg-destructive/10 hover:bg-destructive/20' 
                  : 'bg-white/50 text-muted-foreground hover:text-destructive hover:bg-white'
              }`}
              onClick={handleFavoriteClick}
              disabled={isPending || isRegenerating}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''} ${isPending ? 'opacity-50' : ''}`} />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
