import { useState, useRef, useCallback, useEffect } from 'react';
import { useTextToSpeech } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentText, setCurrentText] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  
  const ttsMutation = useTextToSpeech();

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  const playText = useCallback(async (text: string) => {
    // If clicking play on the currently playing text, pause it
    if (isPlaying && currentText === text) {
      audioRef.current?.pause();
      setIsPlaying(false);
      return;
    }

    // Stop any existing audio
    if (audioRef.current) {
      audioRef.current.pause();
    }

    try {
      setCurrentText(text);
      setIsPlaying(true);
      
      const response = await ttsMutation.mutateAsync({ data: { text } });
      
      const binary = atob(response.audioBase64);
      const array = new Uint8Array(binary.length);
      for(let i = 0; i < binary.length; i++) {
        array[i] = binary.charCodeAt(i);
      }
      
      const blob = new Blob([array], { type: 'audio/mpeg' });
      const url = URL.createObjectURL(blob);
      
      const audio = new Audio(url);
      audioRef.current = audio;
      
      audio.onended = () => {
        setIsPlaying(false);
        setCurrentText(null);
        URL.revokeObjectURL(url);
      };
      
      await audio.play();
    } catch (error) {
      console.error("Audio playback failed", error);
      setIsPlaying(false);
      setCurrentText(null);
      toast({
        variant: "destructive",
        title: "Audio unavailable",
        description: "Could not generate speech. Please try again later."
      });
    }
  }, [isPlaying, currentText, ttsMutation, toast]);

  return {
    playText,
    isPlaying,
    currentText,
    isLoading: ttsMutation.isPending
  };
}
