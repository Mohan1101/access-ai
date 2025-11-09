"use client";

import { Button } from "@/components/ui/button";

interface EndScreenProps {
  onRestart: () => void;
}

export function EndScreen({ onRestart }: EndScreenProps) {
  return (
    <div className="flex flex-col items-center justify-center space-y-6 py-16 text-center">
      <p className="max-w-2xl text-muted-foreground">
        You've seen how AI can be a powerful ally in creating a more inclusive and accessible digital world. This is just the beginning.
      </p>
      <div className="flex gap-4">
        <Button size="lg" onClick={onRestart}>
          Restart Tour
        </Button>
        <Button size="lg" variant="outline">
          Learn More
        </Button>
      </div>
    </div>
  );
}
