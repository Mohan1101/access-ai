"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import { textToSpeech } from '@/ai/flows/text-to-speech';

interface AudioOptions {
  immediate?: boolean;
}

// Global state for audio queue and processing
const audioQueue: string[] = [];
let isProcessing = false;
let currentAudio: HTMLAudioElement | null = null;
let audioSubscribers: React.Dispatch<React.SetStateAction<boolean>>[] = [];

function notifySubscribers(isPlaying: boolean) {
  audioSubscribers.forEach(setter => setter(isPlaying));
}

async function processQueue() {
  if (isProcessing || audioQueue.length === 0) {
    return;
  }

  isProcessing = true;
  const text = audioQueue.shift();

  if (!text) {
    isProcessing = false;
    return;
  }

  notifySubscribers(true);

  try {
    const response = await textToSpeech(text);
    if (response.media) {
      const audio = new Audio(response.media);
      currentAudio = audio;

      const onEnd = () => {
        currentAudio = null;
        notifySubscribers(false);
        isProcessing = false;
        processQueue(); // Process next item
      };

      audio.addEventListener('ended', onEnd, { once: true });
      audio.addEventListener('error', (e) => {
        console.error('Audio playback error:', e);
        onEnd(); // Treat error as end of playback
      }, { once: true });

      await audio.play();
    } else {
      console.error('No audio media received.');
      notifySubscribers(false);
      isProcessing = false;
      processQueue(); // Process next item
    }
  } catch (e) {
    console.error('TTS Error:', e);
    notifySubscribers(false);
    isProcessing = false;
    processQueue(); // Process next item
  }
}

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(isProcessing);
  const [error, setError] = useState<string | null>(null); // Kept for potential future use

  useEffect(() => {
    audioSubscribers.push(setIsPlaying);
    return () => {
      audioSubscribers = audioSubscribers.filter(setter => setter !== setIsPlaying);
    };
  }, []);

  const playAudio = useCallback((text: string, options: AudioOptions = {}) => {
    if (options.immediate) {
      // Stop any currently playing audio and clear the queue
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
      }
      audioQueue.length = 0;
      isProcessing = false; 
      notifySubscribers(false);
    }

    audioQueue.push(text);
    // Start processing if not already
    if (!isProcessing) {
      processQueue();
    }
  }, []);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      // Optional: decide if unmounting should stop all audio.
      // For this app, we let it continue across component changes.
    };
  }, []);

  return { isPlaying, error, playAudio };
}
