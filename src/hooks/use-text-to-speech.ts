"use client";

import { useState, useCallback } from 'react';
import { textToSpeech } from '@/ai/flows/text-to-speech';

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const playAudio = useCallback(async (text: string) => {
    setIsPlaying(true);
    setError(null);
    try {
      const response = await textToSpeech(text);
      if (response.media) {
        const audio = new Audio(response.media);
        audio.play();
        audio.onended = () => {
          setIsPlaying(false);
        };
        audio.onerror = (e) => {
            console.error('Audio playback error:', e);
            setError('Failed to play audio.');
            setIsPlaying(false);
        }
      } else {
        setError('No audio media received.');
        setIsPlaying(false);
      }
    } catch (e) {
      console.error('TTS Error:', e);
      setError('Failed to generate audio.');
      setIsPlaying(false);
    }
  }, []);

  return { isPlaying, error, playAudio };
}
