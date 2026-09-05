import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Read-aloud for extracted text, built on the Web Speech API.
 *
 * Support is uneven — Chrome and Safari ship voices for most languages,
 * Firefox depends on the OS — so `supported` is reported separately from
 * whether a voice for `lang` actually exists.
 */
export function useSpeech(lang: string) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
  }, []);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
      window.speechSynthesis.cancel();
      // Some engines choke on very long utterances; a few thousand characters
      // is plenty for a preview read.
      const utterance = new SpeechSynthesisUtterance(text.slice(0, 4000));
      utterance.lang = lang;
      const voice = window.speechSynthesis
        .getVoices()
        .find((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2).toLowerCase()));
      if (voice) utterance.voice = voice;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setSpeaking(true);
      return true;
    },
    [lang],
  );

  // Never leave a page still talking.
  useEffect(() => stop, [stop]);

  return { speak, stop, speaking, supported };
}
