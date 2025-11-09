"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, CalendarIcon, Mail, User, FileText, Volume2 } from "lucide-react";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldName = "name" | "dob" | "email" | "idCard";

interface DemoStep {
  field: FieldName;
  label: string;
  question: string;
  answer: string;
  icon: React.ElementType;
}

const demoSequence: DemoStep[] = [
    { field: "name", label: "Full Name", question: "What is your full name?", answer: "Alex Doe", icon: User },
    { field: "dob", label: "Date of Birth", question: "What is your date of birth?", answer: "07/04/1990", icon: CalendarIcon },
    { field: "email", label: "Email Address", question: "What is your email address?", answer: "alex.doe@example.com", icon: Mail },
    { field: "idCard", label: "ID Card", question: "Do you want me to upload your ID?", answer: "id_card.png", icon: FileText },
];

type FormData = Partial<Record<FieldName, string>>;

export function VoiceFormAssistant() {
  const [formData, setFormData] = useState<FormData>({});
  const [isProcessing, setIsProcessing] = useState<FieldName | null>(null);
  const { playAudio, isPlaying } = useTextToSpeech();

  const handlePlayAndFill = async (step: DemoStep) => {
    if (isProcessing) return;

    setIsProcessing(step.field);
    await playAudio(step.question, { immediate: true });

    setTimeout(() => {
      setFormData(prev => ({ ...prev, [step.field]: step.answer }));
      setIsProcessing(null);
    }, 2500);
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Card>
          <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="text-primary" />
                <span>Voice Assistant Demo</span>
              </CardTitle>
          </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4">
            {demoSequence.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.field} className="space-y-2">
                    <Label htmlFor={step.field}>{step.label}</Label>
                    <div className="relative">
                      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        id={step.field}
                        value={formData[step.field] || "..."}
                        readOnly
                        placeholder="..."
                        className="pl-10 pr-12"
                      />
                       <div className="absolute right-2 top-1/2 -translate-y-1/2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handlePlayAndFill(step)}
                            disabled={!!isProcessing}
                            aria-label={`Read question for ${step.label}`}
                          >
                             <Volume2 className="h-5 w-5 text-primary" />
                          </Button>
                        </div>
                    </div>
                  </div>
                )
            })}
          </div>

           <div className="text-center pt-4">
            <Button disabled={Object.keys(formData).length < demoSequence.length}>
              Submit Form
            </Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
