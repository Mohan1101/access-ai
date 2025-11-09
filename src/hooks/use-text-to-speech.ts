"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import { textToSpeech } from '@/ai/flows/text-to-speech';

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const playAudio = useCallback(async (text: string) => {
    // If audio is already playing, stop it before starting the new one.
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
    }

    setIsPlaying(true);
    setError(null);
    try {
      const response = await textToSpeech(text);
      if (response.media) {
        const audio = new Audio(response.media);
        audioRef.current = audio;
        await audio.play();
        
        const endListener = () => {
          setIsPlaying(false);
          audioRef.current = null;
        };
        audio.addEventListener('ended', endListener, { once: true });

        const errorListener = (e: ErrorEvent) => {
            console.error('Audio playback error:', e);
            setError('Failed to play audio.');
            setIsPlaying(false);
            audioRef.current = null;
        };
        audio.addEventListener('error', errorListener, { once: true });
        return audio; // Return the audio element to allow awaiting its completion
      } else {
        setError('No audio media received.');
        setIsPlaying(false);
        return null;
      }
    } catch (e) {
      console.error('TTS Error:', e);
      setError('Failed to generate audio.');
      setIsPlaying(false);
      return null;
    }
  }, []);

  // Cleanup effect to stop audio when the component unmounts
  useEffect(() => {
    return () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
    }
  }, []);

  return { isPlaying, error, playAudio };
}
