"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, CalendarIcon, Mail, User, FileText, Mic } from "lucide-react";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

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
    { field: "email", label: "Email Address", question: "And your email address?", answer: "alex.doe@example.com", icon: Mail },
    { field: "idCard", label: "ID Card", question: "Do you want me to upload your ID?", answer: "id_card.png", icon: FileText },
];

type FormData = Partial<Record<FieldName, string>>;

export function VoiceFormAssistant() {
  const [formData, setFormData] = useState<FormData>({});
  const [activeField, setActiveField] = useState<FieldName | null>(null);
  const { playAudio } = useTextToSpeech();
  const hasStartedRef = useRef(false);

  useEffect(() => {
    if (hasStartedRef.current) {
      return;
    }
    hasStartedRef.current = true;

    const runSimulation = async () => {
      // 1. Initial greeting
      await playAudio("This page demonstrates the voice assistant. I'll show you how it can fill a form by having a conversation.", { immediate: true });
      await new Promise(resolve => setTimeout(resolve, 500)); // Small pause after greeting

      // 2. Loop through each form field
      for (const step of demoSequence) {
        // Highlight the active field
        setActiveField(step.field);
        
        // Ask the question
        await playAudio(step.question, { immediate: true });

        // Simulate "listening" time
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Fill the form field with the answer
        setFormData(prev => ({ ...prev, [step.field]: step.answer }));
        
        // Wait a moment so the user can see the result before the next step
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      
      // 3. Conclude the simulation
      setActiveField(null);
      await playAudio("The form is now complete. You can move to the next page.", { immediate: false });
    };

    runSimulation();
  }, [playAudio]);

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
            {demoSequence.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.field} className="space-y-2">
                    <Label htmlFor={item.field}>{item.label}</Label>
                    <div className="relative">
                      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        id={item.field}
                        value={formData[item.field] || ""}
                        readOnly
                        placeholder="..."
                        className="pl-10"
                      />
                       <div className={cn("absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-primary transition-all", activeField === item.field && "bg-primary/20 animate-pulse")}>
                          <Mic className="h-5 w-5" />
                        </div>
                    </div>
                  </div>
                )
            })}
          </div>

           <div className="text-center">
            <Button>
              Submit Form
            </Button>
           </div>
        </CardContent>
      </Card>
    </div>
  );
}
