"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Loader2, Sparkles, Wand2, Volume2 } from "lucide-react";
import { simplifyContent } from "@/ai/flows/content-simplifier";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";

const originalContent = `
Generative artificial intelligence (AI) represents a paradigm shift in computational creativity, enabling machines to produce novel content—such as text, images, and music—that is contextually coherent and stylistically indistinguishable from human-generated artifacts. This is achieved through complex neural network architectures, primarily Transformers and Generative Adversarial Networks (GANs), which are trained on vast datasets. These models learn the underlying patterns and structures of the data, allowing them to generate new samples from the learned distribution. The implications are profound, spanning from automating creative workflows and personalizing digital experiences to raising complex ethical questions about authenticity, copyright, and the potential for misuse. Consequently, the trajectory of generative AI necessitates a multi-disciplinary dialogue to navigate its societal integration responsibly.
`;

export function ContentSimplifier() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [simplified, setSimplified] = useState<{ summary: string; simplifiedContent: string } | null>(null);
  const { toast } = useToast();
  const { playAudio, isPlaying } = useTextToSpeech();

  useEffect(() => {
    playAudio("This page demonstrates content simplification. Do you want me to read the original text?", { immediate: true });
  }, [playAudio]);

  const handleSimplify = async () => {
    if (simplified) {
      setSimplified(null);
      playAudio("The content has been reverted to the original version.", { immediate: true });
      return;
    }

    setIsProcessing(true);
    try {
      const result = await simplifyContent({ content: originalContent });
      setSimplified(result);
      await playAudio("The content has been simplified. I will now read the summary.", { immediate: true });
      await new Promise(resolve => setTimeout(resolve, 2000));
      await playAudio(result.summary, { immediate: true });
      await new Promise(resolve => setTimeout(resolve, 3000));
      await playAudio("Do you want to move to the next page?", { immediate: true });
    } catch (error) {
      console.error("AI Error:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem simplifying the content.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReadContent = () => {
    const contentToRead = simplified ? `${simplified.summary}. ${simplified.simplifiedContent}` : originalContent;
    playAudio(contentToRead, { immediate: true });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          {!simplified ? (
            <p className="text-muted-foreground">{originalContent}</p>
          ) : (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-accent-foreground mb-2 flex items-center gap-2"><Sparkles className="h-5 w-5 text-accent"/>Short Summary</h3>
                <p className="text-foreground">{simplified.summary}</p>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold text-accent-foreground mb-2 flex items-center gap-2"><Wand2 className="h-5 w-5 text-accent" />Simplified Content</h3>
                <p className="text-foreground leading-relaxed tracking-wide">{simplified.simplifiedContent}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
            <Button onClick={handleSimplify} disabled={isProcessing}>
            {isProcessing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
                <Sparkles className="mr-2 h-4 w-4" />
            )}
            {simplified ? "Revert to Original" : "Simplify Content"}
            </Button>
            <Button onClick={handleReadContent} disabled={isPlaying} variant="outline" size="icon" aria-label="Read content aloud">
                {isPlaying ? <Loader2 className="animate-spin" /> : <Volume2 />}
            </Button>
        </div>
        {simplified && (
           <Alert className="max-w-md bg-accent/10 border-accent/20">
             <Sparkles className="h-4 w-4 !text-accent-foreground" />
             <AlertTitle className="text-accent-foreground">Cognitive Accessibility</AlertTitle>
             <AlertDescription className="text-accent-foreground/80">
                This feature helps simplify complex content for better understanding.
             </AlertDescription>
           </Alert>
        )}
      </div>
    </div>
  );
}
