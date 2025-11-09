"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import { textToSpeech } from '@/ai/flows/text-to-speech';

// Debounce and queuing state
let isFetching = false;
const audioQueue: string[] = [];
let debounceTimeout: NodeJS.Timeout | null = null;

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const processQueue = useCallback(async () => {
    if (isFetching || audioQueue.length === 0) {
      return;
    }

    isFetching = true;
    const text = audioQueue.shift(); // Get the next item from the queue

    if (!text) {
      isFetching = false;
      return;
    }
    
    setIsPlaying(true);
    setError(null);

    try {
      const response = await textToSpeech(text);
      if (response.media) {
        const audio = new Audio(response.media);
        audioRef.current = audio;
        
        const endListener = () => {
          setIsPlaying(false);
          audioRef.current = null;
          isFetching = false;
          processQueue(); // Process next in queue
        };
        audio.addEventListener('ended', endListener, { once: true });

        const errorListener = (e: ErrorEvent) => {
          console.error('Audio playback error:', e);
          setError('Failed to play audio.');
          setIsPlaying(false);
          audioRef.current = null;
          isFetching = false;
          processQueue(); // Process next in queue
        };
        audio.addEventListener('error', errorListener, { once: true });
        
        await audio.play();

      } else {
        setError('No audio media received.');
        setIsPlaying(false);
        isFetching = false;
        processQueue(); // Process next in queue
      }
    } catch (e) {
      console.error('TTS Error:', e);
      setError('Failed to generate audio.');
      setIsPlaying(false);
      isFetching = false;
      processQueue(); // Process next in queue
    }
  }, []);

  const playAudio = useCallback((text: string) => {
    // Stop any currently playing audio immediately
    if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
        audioRef.current = null;
        setIsPlaying(false);
    }
    
    // Clear queue and pending timeouts to play the new audio immediately
    audioQueue.length = 0;
    if (debounceTimeout) {
        clearTimeout(debounceTimeout);
        debounceTimeout = null;
    }
    
    audioQueue.push(text);
    isFetching = false; // Reset fetching state
    
    // Start processing the queue with a small delay to prevent spamming
    debounceTimeout = setTimeout(() => {
        processQueue();
    }, 150);

  }, [processQueue]);

  // Cleanup effect
  useEffect(() => {
    return () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }
        // Clear queue and timeout on unmount
        audioQueue.length = 0;
        if(debounceTimeout) {
            clearTimeout(debounceTimeout);
        }
        isFetching = false;
    }
  }, []);

  return { isPlaying, error, playAudio };
}
