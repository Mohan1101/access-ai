"use client";

import { useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { useTextToSpeech } from '@/hooks/use-text-to-speech';

interface StartScreenProps {
  onNext: () => void;
}

export function StartScreen({ onNext }: StartScreenProps) {
  const { playAudio } = useTextToSpeech();

  useEffect(() => {
    playAudio("Welcome to AccessAI. This tour will walk you through several conceptual features demonstrating how AI can make the web a more inclusive place for everyone. Do you want to start the tour?");
  }, [playAudio]);

  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-16">
      <p className="max-w-2xl text-center text-muted-foreground">
        This tour will walk you through several conceptual features demonstrating how AI can make the web a more inclusive place for everyone.
      </p>
      <Button size="lg" onClick={onNext}>
        Start Tour
      </Button>
    </div>
  );
}
