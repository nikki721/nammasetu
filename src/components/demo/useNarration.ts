import { useEffect, useRef, useState } from 'react';
import type { Language } from '../../types';

export function useNarration(language: Language, narration: string, muted: boolean, playing: boolean, take: number) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [failed, setFailed] = useState(false);
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const voice =
    voices.find((option) => option.lang.toLowerCase() === `${language}-in`) ??
    voices.find((option) => option.lang.toLowerCase().split(/[-_]/)[0] === language);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const speech = window.speechSynthesis;
    const refresh = () => setVoices(speech.getVoices());
    refresh();
    speech.addEventListener('voiceschanged', refresh);
    return () => speech.removeEventListener('voiceschanged', refresh);
  }, []);

  useEffect(() => {
    setFailed(false);
    return () => {
      if (!utterance.current) return;
      utterance.current.onerror = null;
      window.speechSynthesis.cancel();
      utterance.current = null;
    };
  }, [language, narration, muted, take, voice]);

  useEffect(() => {
    if (!voice || muted || !('SpeechSynthesisUtterance' in window)) return;
    const speech = window.speechSynthesis;
    if (!playing) {
      if (utterance.current && speech.speaking) speech.pause();
      return;
    }
    if (!utterance.current) {
      const next = new SpeechSynthesisUtterance(narration);
      next.voice = voice;
      next.lang = voice.lang;
      next.rate = 1;
      next.onerror = () => setFailed(true);
      utterance.current = next;
      speech.speak(next);
    }
    speech.resume();
  }, [language, muted, narration, playing, take, voice]);

  return { available: Boolean(voice) && 'SpeechSynthesisUtterance' in window, failed };
}
