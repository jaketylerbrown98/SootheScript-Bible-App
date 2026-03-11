import { useState, useRef, useCallback, useEffect } from "react";
import { useTextToSpeech } from "@workspace/api-client-react";

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const { mutate: requestTTS, isPending: isGenerating } = useTextToSpeech({
    mutation: {
      onSuccess: (data) => {
        stop();
        const audio = new Audio(`data:audio/mpeg;base64,${data.audioBase64}`);
        audioRef.current = audio;

        audio.onended = () => {
          setIsPlaying(false);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setIsPlaying(false);
          audioRef.current = null;
        };

        audio.play().catch(() => {
          setIsPlaying(false);
          audioRef.current = null;
        });

        setIsPlaying(true);
      },
      onError: () => {
        setIsPlaying(false);
      },
    },
  });

  const togglePlay = useCallback(
    (text: string) => {
      if (isPlaying) {
        stop();
        return;
      }
      requestTTS({ data: { text, voice: "shimmer" } });
    },
    [isPlaying, stop, requestTTS]
  );

  return {
    isPlaying,
    isGenerating,
    togglePlay,
    stop,
  };
}
