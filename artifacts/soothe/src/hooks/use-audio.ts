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

  const pickVoice = useCallback((): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    // Tier 1: named premium online voices (Google/Microsoft Natural)
    const tier1Names = [
      "Google US English",
      "Google UK English Female",
      "Microsoft Jenny Online (Natural) - English (United States)",
      "Microsoft Aria Online (Natural) - English (United States)",
      "Microsoft Sonia Online (Natural) - English (United Kingdom)",
      "Samantha",
      "Karen",
      "Serena",
      "Moira",
    ];
    for (const name of tier1Names) {
      const match = voices.find((v) => v.name === name);
      if (match) return match;
    }

    // Tier 2: any online English female voice
    const onlineFemale = voices.find(
      (v) =>
        !v.localService &&
        v.lang.startsWith("en") &&
        !/(male|david|james|mark|daniel|fred|ralph|alex|bruce|bob|george|junior|lee)/i.test(v.name)
    );
    if (onlineFemale) return onlineFemale;

    // Tier 3: any online English voice
    const onlineEn = voices.find((v) => !v.localService && v.lang.startsWith("en"));
    if (onlineEn) return onlineEn;

    // Tier 4: any local English voice
    return voices.find((v) => v.lang.startsWith("en")) ?? null;
  }, []);

  const togglePlay = useCallback(
    (text: string) => {
      if (!window.speechSynthesis) return;

      if (isPlaying) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate   = 0.84;
      utterance.pitch  = 1.0;
      utterance.volume = 1.0;

      const applyVoice = () => {
        const voice = pickVoice();
        if (voice) utterance.voice = voice;
      };

      if (window.speechSynthesis.getVoices().length > 0) {
        applyVoice();
      } else {
        window.speechSynthesis.addEventListener("voiceschanged", applyVoice, { once: true });
      }

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend   = () => { setIsPlaying(false); utteranceRef.current = null; };
      utterance.onerror = () => { setIsPlaying(false); utteranceRef.current = null; };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    },
    [isPlaying, stop, pickVoice]
  );

  return { isPlaying, isGenerating, togglePlay, stop };
}
