import { Heart, Volume2, SquareSquare } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@workspace/replit-auth-web';
import { useToast } from '@/hooks/use-toast';
import { useAddFavorite, useDeleteFavorite, type Favorite, type BibleVerse } from '@workspace/api-client-react';
import { motion } from 'framer-motion';

interface VerseCardProps {
  verse: BibleVerse;
  emotion: string;
  isFavorited?: boolean;
  favoriteId?: number;
  onAudioPlay: (text: string) => void;
  isAudioPlaying: boolean;
  isAudioLoading: boolean;
  onFavoriteToggle?: () => void; // Used to invalidate cache parent-side
}

export function VerseCard({ 
  verse, 
  emotion,
  isFavorited = false, 
  favoriteId,
  onAudioPlay, 
  isAudioPlaying, 
  isAudioLoading,
  onFavoriteToggle
}: VerseCardProps) {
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
            type: "verse",
            emotion,
            content: verse.text,
            reference: verse.reference
          }
        });
        toast({ description: "Saved to favorites." });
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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="p-6 rounded-2xl bg-white border-border/50 shadow-sm hover:shadow-md transition-shadow duration-300 group">
        <p className="text-lg leading-relaxed text-foreground font-serif">
          "{verse.text}"
        </p>
        
        <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4">
          <p className="text-sm font-bold text-primary tracking-wide">
            {verse.reference}
          </p>
          
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              className={`rounded-full h-10 w-10 transition-colors ${
                isAudioPlaying ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
              onClick={() => onAudioPlay(verse.text)}
              disabled={isAudioLoading}
            >
              {isAudioLoading ? (
                <div className="w-4 h-4 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              ) : (
                <Volume2 className={`w-5 h-5 ${isAudioPlaying ? 'animate-pulse' : ''}`} />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              className={`rounded-full h-10 w-10 transition-all ${
                isFavorited 
                  ? 'text-destructive bg-destructive/10 hover:bg-destructive/20' 
                  : 'text-muted-foreground hover:text-destructive hover:bg-destructive/10'
              }`}
              onClick={handleFavoriteClick}
              disabled={isPending}
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''} ${isPending ? 'opacity-50' : ''}`} />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
