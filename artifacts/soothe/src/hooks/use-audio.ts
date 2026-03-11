import { useState, useRef, useCallback, useEffect } from "react";
import { useTextToSpeech } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { mutate: textToSpeech, isPending: isGenerating } = useTextToSpeech();
  const { toast } = useToast();

  const cleanup = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  const togglePlay = useCallback(
    (text: string) => {
      if (isPlaying && audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
        return;
      }

      if (audioRef.current && audioRef.current.src) {
        audioRef.current.play();
        setIsPlaying(true);
        return;
      }

      textToSpeech(
        { data: { text, voice: "nova" } },
        {
          onSuccess: (data) => {
            try {
              const binaryString = atob(data.audioBase64);
              const bytes = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
              }
              const blob = new Blob([bytes], { type: "audio/mpeg" });
              const url = URL.createObjectURL(blob);
              
              if (!audioRef.current) {
                audioRef.current = new Audio(url);
                audioRef.current.onended = () => setIsPlaying(false);
                audioRef.current.onerror = () => {
                  setIsPlaying(false);
                  toast({
                    title: "Audio playback failed",
                    description: "There was an error playing the audio.",
                    variant: "destructive",
                  });
                };
              } else {
                audioRef.current.src = url;
              }
              
              audioRef.current.play();
              setIsPlaying(true);
            } catch (err) {
              toast({
                title: "Error",
                description: "Failed to process audio data.",
                variant: "destructive",
              });
            }
          },
          onError: () => {
            toast({
              title: "Generation failed",
              description: "Could not generate audio for this text.",
              variant: "destructive",
            });
          },
        }
      );
    },
    [isPlaying, textToSpeech, toast]
  );

  return {
    isPlaying,
    isGenerating,
    togglePlay,
    stop: cleanup
  };
}
