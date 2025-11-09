"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { StartScreen } from "@/components/features/start-screen";
import { VoiceFormAssistant } from "@/components/features/voice-form-assistant";
import { ContentSimplifier } from "@/components/features/content-simplifier";
import { PageOptimizer } from "@/components/features/page-optimizer";
import { EndScreen } from "@/components/features/end-screen";
import { TourNavigation } from "@/components/common/tour-navigation";
import { Mascot } from "@/components/common/mascot";
import { Toaster } from "@/components/ui/toaster";

interface StepProps {
  onNext?: () => void;
  onRestart?: () => void;
}

const tourSteps = [
  {
    component: ({ onNext }: StepProps) => <StartScreen onNext={onNext!} />,
    title: "Welcome to AccessAI",
    description: "An interactive demo of AI-driven accessibility features.",
  },
  {
    component: () => <VoiceFormAssistant />,
    title: "Voice-to-Text Form Assistant",
    description: "Fill forms effortlessly using just your voice.",
  },
  {
    component: () => <ContentSimplifier />,
    title: "Content Simplifier",
    description: "Makes complex text easy to understand at a glance.",
  },
  {
    component: () => <PageOptimizer />,
    title: "Page Visual Optimizer",
    description: "Automatically adjusts visuals for maximum legibility.",
  },
  {
    component: ({ onRestart }: StepProps) => <EndScreen onRestart={onRestart!} />,
    title: "The Future is Accessible",
    description: "Thank you for taking the tour.",
  },
];

export default function Home() {
  const [step, setStep] = useState(0);

  const CurrentStepComponent = tourSteps[step].component;
  const currentTitle = tourSteps[step].title;
  const currentDescription = tourSteps[step].description;

  const goToNextStep = () => {
    if (step < tourSteps.length - 1) {
      setStep(step + 1);
    }
  };

  const goToPrevStep = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const restartTour = () => {
    setStep(0);
  };

  return (
    <div className="flex min-h-screen w-full flex-col bg-background font-body text-foreground">
      <Header />
      <main className="flex-1 px-4 py-8 md:px-8 md:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="relative mb-8 text-center">
            <div className="absolute -top-16 -left-4 hidden sm:block">
               <Mascot className="h-24 w-24 text-primary/70" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl font-headline">
              {currentTitle}
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">
              {currentDescription}
            </p>
          </div>

          <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-8 min-h-[400px] flex items-center justify-center">
            <div className="w-full">
              <CurrentStepComponent
                onNext={goToNextStep}
                onRestart={restartTour}
              />
            </div>
          </div>

          {step > 0 && step < tourSteps.length - 1 && (
            <TourNavigation
              onNext={goToNextStep}
              onPrev={goToPrevStep}
            />
          )}
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        AccessAI – Building a More Inclusive Web with AI. A concept demo created using Firebase Studio AI.
      </footer>
      <Toaster />
    </div>
  );
}
