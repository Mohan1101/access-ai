"use client";

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bot, CalendarIcon, Loader2, Mail, Mic, User, FileText } from "lucide-react";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";
import { cn } from "@/lib/utils";

type FieldName = "name" | "dob" | "email" | "idCard";

interface DemoStep {
  field: FieldName;
  question: string;
  answer: string;
  confirmation: string;
  icon: React.ElementType;
}

const demoSequence: DemoStep[] = [
  { field: "name", question: "First, what is your full name?", answer: "Alex Doe", confirmation: "Got it. Your name is Alex Doe.", icon: User },
  { field: "dob", question: "What is your date of birth?", answer: "July 4th, 1990", confirmation: "Okay, born on July 4th, 1990.", icon: CalendarIcon },
  { field: "email", question: "And your email address?", answer: "alex.doe@email.com", confirmation: "Your email is alex.doe@email.com.", icon: Mail },
  { field: "idCard", question: "Finally, please provide your ID card.", answer: "id_card_front.png", confirmation: "ID card received. All done!", icon: FileText },
];

type FormData = Record<FieldName, string>;

export function VoiceFormAssistant() {
  const [conversation, setConversation] = useState<{ speaker: "bot" | "user", text: string, isProcessing?: boolean }[]>([]);
  const [formData, setFormData] = useState<Partial<FormData>>({});
  const hasStartedRef = useRef(false);
  const { playAudio } = useTextToSpeech();

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    const runSimulation = async () => {
      await playAudio("This page demonstrates the voice assistant. I'll show you how it can fill a form by having a conversation.", { immediate: true });
      await new Promise(resolve => setTimeout(resolve, 500));
      
      let tempConversation: { speaker: 'bot' | 'user'; text: string; isProcessing?: boolean; }[] = [];

      for (const step of demoSequence) {
        // Bot asks question
        tempConversation.push({ speaker: "bot", text: step.question });
        setConversation([...tempConversation]);
        await playAudio(step.question, { immediate: true });

        // Simulate listening
        tempConversation.push({ speaker: "user", text: "...", isProcessing: true });
        setConversation([...tempConversation]);
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate "listening" time

        // User answers
        tempConversation.pop();
        tempConversation.push({ speaker: "user", text: step.answer });
        setConversation([...tempConversation]);
        setFormData(prev => ({ ...prev, [step.field]: step.answer }));

        // Bot confirms
        await playAudio(step.confirmation, { immediate: true });
        await new Promise(resolve => setTimeout(resolve, 500));
      }
      
      await playAudio("The form is now complete. You can move to the next page.", { immediate: false });
    };

    runSimulation();
  }, [playAudio]);

  return (
    <div className="grid md:grid-cols-2 gap-8 items-start">
      <div className="space-y-4">
        <h3 className="font-semibold text-center">Demonstration</h3>
        <Card className="h-[400px]">
          <CardContent className="p-4 h-full overflow-y-auto">
            <div className="space-y-4">
              {conversation.map((entry, index) => (
                <div key={index} className={cn("flex items-end gap-2", entry.speaker === "user" && "justify-end")}>
                  {entry.speaker === "bot" && (
                    <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                      <AvatarFallback><Bot size={20} /></AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn(
                      "rounded-lg px-3 py-2 max-w-[80%]",
                      entry.speaker === "bot" ? "bg-muted" : "bg-primary text-primary-foreground"
                    )}
                  >
                    {entry.isProcessing ? <Loader2 className="animate-spin" /> : <p className="text-sm">{entry.text}</p>}
                  </div>
                  {entry.speaker === "user" && (
                     <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground">
                      <AvatarFallback><User size={20} /></AvatarFallback>
                    </Avatar>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
         <div className="flex justify-center">
            <Button variant="outline" disabled>
                <Mic className="mr-2"/>
                Voice Input is Active
            </Button>
        </div>
      </div>
      
      <div className="space-y-4">
        <h3 className="font-semibold text-center">Form Data</h3>
        <Card className="h-[400px]">
            <CardHeader>
                <CardTitle>Registration Details</CardTitle>
            </CardHeader>
          <CardContent className="space-y-4 pt-2">
            {demoSequence.map(item => {
                const Icon = item.icon;
                const value = formData[item.field];
                return (
                    <div key={item.field} className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">{item.field === 'dob' ? 'Date of Birth' : item.field.charAt(0).toUpperCase() + item.field.slice(1)}</p>
                            <div className="h-6 mt-1">
                                {value ? (
                                    <p className="text-sm font-semibold">{value}</p>
                                ) : (
                                    <div className="h-4 w-3/4 bg-muted rounded-full animate-pulse" />
                                )}
                            </div>
                        </div>
                    </div>
                )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}