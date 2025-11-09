"use client";

import { useState, useCallback, useEffect, useRef } from 'react';

interface AudioOptions {
  immediate?: boolean;
}

// Singleton state to manage speech synthesis across the app
let utteranceQueue: SpeechSynthesisUtterance[] = [];
let isSpeakingGlobal = false;
const subscribers = new Set<(isSpeaking: boolean) => void>();

function notifySubscribers() {
  subscribers.forEach(cb => cb(isSpeakingGlobal));
}

function processQueue() {
  if (isSpeakingGlobal || utteranceQueue.length === 0) {
    return;
  }
  
  isSpeakingGlobal = true;
  notifySubscribers();
  
  const utterance = utteranceQueue.shift();
  if (utterance) {
    utterance.onend = () => {
      isSpeakingGlobal = false;
      notifySubscribers();
      processQueue();
    };
    utterance.onerror = (event) => {
      // The "interrupted" error is expected when we cancel speech, so we can safely ignore it.
      if (event.error !== 'interrupted') {
        console.error('SpeechSynthesis Error:', event.error);
      }
      isSpeakingGlobal = false;
      notifySubscribers();
      processQueue();
    };
    window.speechSynthesis.speak(utterance);
  } else {
    isSpeakingGlobal = false;
    notifySubscribers();
  }
}

export function useTextToSpeech() {
  const [isPlaying, setIsPlaying] = useState(isSpeakingGlobal);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    const callback = (speaking: boolean) => {
      if (isMounted.current) {
        setIsPlaying(speaking);
      }
    };

    subscribers.add(callback);
    
    // Ensure the queue is processed if it has items on mount
    if (utteranceQueue.length > 0) {
        processQueue();
    }

    return () => {
      isMounted.current = false;
      subscribers.delete(callback);
      // When the component unmounts, cancel any speech that is happening.
      if (window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const playAudio = useCallback(async (text: string, options: AudioOptions = {}) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.warn('Speech Synthesis not supported in this browser.');
      return;
    }

    // Await a promise that resolves when the speech is finished
    return new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => resolve();
        utterance.onerror = (e) => {
            if (e.error !== 'interrupted') {
              console.error("Speech synthesis error", e);
            }
            resolve(); // Resolve even on error to not block the flow
        };

        if (options.immediate) {
            window.speechSynthesis.cancel();
            utteranceQueue = [utterance];
            isSpeakingGlobal = false;
        } else {
            utteranceQueue.push(utterance);
        }
        
        processQueue();
    });
  }, []);

  return { isPlaying, playAudio };
}
