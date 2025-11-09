"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Eye, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";

const SampleContent = () => (
  <div className="space-y-4">
    <h3 className="text-2xl font-bold">The Importance of Web Accessibility</h3>
    <p>
      Web accessibility is the inclusive practice of ensuring there are no barriers that prevent interaction with, or access to, websites on the World Wide Web by people with physical disabilities, situational disabilities, and socio-economic restrictions on bandwidth and speed. When sites are correctly designed, developed, and edited, all users have equal access to information and functionality.
    </p>
    <Button>Read More</Button>
  </div>
);

export function PageOptimizer() {
  const [isOptimized, setIsOptimized] = useState(false);
  const { playAudio } = useTextToSpeech();

  useEffect(() => {
    playAudio("This page demonstrates automatic visual optimization for legibility.", { immediate: true });
  }, [playAudio]);

  const handleOptimize = () => {
    const newOptimizedState = !isOptimized;
    setIsOptimized(newOptimizedState);
    if(newOptimizedState) {
        playAudio("The page has been optimized for better legibility. Do you want to move to the next page?", { immediate: true });
    } else {
        playAudio("The page has been reverted to its original state.", { immediate: true });
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <h4 className="font-semibold text-center text-muted-foreground">Before</h4>
          <Card className="min-h-[250px]">
            <CardContent className="p-6">
              <SampleContent />
            </CardContent>
          </Card>
        </div>
        <div className="space-y-2">
          <h4 className="font-semibold text-center text-muted-foreground">After</h4>
          <Card className="min-h-[250px] bg-secondary">
            <CardContent className={cn("p-6 transition-all duration-500", isOptimized && "optimized")}>
               <SampleContent />
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-4">
        <Button onClick={handleOptimize}>
          <Eye className="mr-2 h-4 w-4" />
          {isOptimized ? "Revert to Original" : "Analyze & Optimize Page"}
        </Button>
        
        {isOptimized && (
           <Alert className="max-w-md bg-accent/10 border-accent/20">
             <Sparkles className="h-4 w-4 !text-accent-foreground" />
             <AlertTitle className="text-accent-foreground">Automatic Legibility</AlertTitle>
             <AlertDescription className="text-accent-foreground/80">
                AccessAI automatically adjusts colors, fonts, and sizes for legibility.
             </AlertDescription>
           </Alert>
        )}
      </div>
    </div>
  );
}
