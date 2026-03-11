import { useState, useRef, useCallback, useEffect } from "react";

export function useAudioPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsPlaying(false);
    utteranceRef.current = null;
  }, []);

  const togglePlay = useCallback(
    (text: string) => {
      if (!window.speechSynthesis) return;

      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        utteranceRef.current = null;
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.88;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const selectVoice = () => {
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(
          (v) =>
            v.name.includes("Samantha") ||
            v.name.includes("Karen") ||
            v.name.includes("Moira") ||
            v.name.includes("Victoria") ||
            (v.lang.startsWith("en") && v.localService && !v.name.includes("Male"))
        );
        if (preferred) utterance.voice = preferred;
      };

      if (window.speechSynthesis.getVoices().length > 0) {
        selectVoice();
      } else {
        window.speechSynthesis.addEventListener("voiceschanged", selectVoice, { once: true });
      }

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => {
        setIsPlaying(false);
        utteranceRef.current = null;
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        utteranceRef.current = null;
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    },
    [isPlaying]
  );

  return {
    isPlaying,
    isGenerating,
    togglePlay,
    stop,
  };
}
