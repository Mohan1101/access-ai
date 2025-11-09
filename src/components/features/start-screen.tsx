"use client";

import { Button } from "@/components/ui/button";

interface StartScreenProps {
  onNext: () => void;
}

export function StartScreen({ onNext }: StartScreenProps) {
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
