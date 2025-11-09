"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent
} from "@/components/ui/tooltip";
import { Mic, CalendarIcon, Loader2, Info, Send } from "lucide-react";
import { cn } from "@/lib/utils";
import { voiceToTextFormAssistant } from "@/ai/flows/voice-to-text-form-assistant";
import { useToast } from "@/hooks/use-toast";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";

const formSchema = z.object({
  name: z.string().min(2, "Name is required."),
  dob: z.date({
    required_error: "A date of birth is required.",
  }),
  email: z.string().email("Invalid email address."),
  feedback: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

type FieldName = keyof FormData;

const mockVoiceInputs: Record<keyof Omit<FormData, 'dob'> | 'dob-string', { phrase: string, narration: string }> = {
    name: { phrase: "My name is Alex Doe", narration: "What is your name?" },
    'dob-string': { phrase: "I was born on July 4th, 1990", narration: "What is your date of birth?" },
    email: { phrase: "My email is alex.doe@email.com", narration: "What is your email address?" },
    feedback: { phrase: "This accessibility feature is really cool and would be a great help!", narration: "Please provide your feedback." },
};

const formFields: { name: FieldName, label: string }[] = [
    { name: "name", label: "Name" },
    { name: "dob", label: "Date of Birth" },
    { name: "email", label: "Email" },
    { name: "feedback", label: "Feedback" },
];

export function VoiceFormAssistant() {
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const [showSimulationTooltip, setShowSimulationTooltip] = useState(false);
  const { toast } = useToast();
  const { playAudio, isPlaying } = useTextToSpeech();
  const fieldsFilled = useRef(new Set<FieldName>());

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      feedback: "",
    },
  });

  const handleListen = async (fieldName: FieldName, fieldLabel: string) => {
    setIsProcessing(fieldName);
    
    const mockDataKey = fieldName === 'dob' ? 'dob-string' : fieldName;
    const mockData = mockVoiceInputs[mockDataKey as keyof typeof mockVoiceInputs];

    await playAudio(mockData.narration, { immediate: true });
    
    try {
      // Simulate a short delay for "listening"
      await new Promise(resolve => setTimeout(resolve, 1500)); 
      
      const result = await voiceToTextFormAssistant({
        fieldLabel: fieldLabel,
        voiceInput: mockData.phrase,
      });

      if (fieldName === 'dob') {
        const parsedDate = new Date(result.fieldValue);
        if (!isNaN(parsedDate.getTime())) {
          form.setValue(fieldName, parsedDate);
        } else {
          // Fallback for invalid date format
          console.error("Invalid date parsed from AI:", result.fieldValue);
          form.setValue(fieldName, new Date());
        }
      } else {
        form.setValue(fieldName, result.fieldValue as any);
      }
      
      toast({
          title: "Heard You!",
          description: result.confirmationPrompt,
      });

      await playAudio(result.confirmationPrompt, { immediate: true });
      await new Promise(resolve => setTimeout(resolve, 500));
      
      fieldsFilled.current.add(fieldName);

    } catch (error) {
      console.error("AI Error:", error);
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description: "There was a problem processing the voice input.",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const startAutoFill = async () => {
    setIsAutoFilling(true);
    await playAudio("Do you want me to help you fill this form?", { immediate: true });
    // Assume user says yes, wait for prompt to finish.
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    setShowSimulationTooltip(true);
    await playAudio("I will now listen for your input, process it, and use it to fill the form.", { immediate: true });
    await new Promise(resolve => setTimeout(resolve, 5000)); // Time for user to read tooltip
    setShowSimulationTooltip(false);

    for (const field of formFields) {
        if (!form.formState.isSubmitting && !isPlaying) {
            await handleListen(field.name, field.label);
        }
    }
    
    await playAudio("All fields are filled. Do you want to submit the form?", { immediate: true });
    await new Promise(resolve => setTimeout(resolve, 3000));
    await playAudio("Do you want to move to the next page?", { immediate: true });
    setIsAutoFilling(false);
  };
  
  useEffect(() => {
    startAutoFill();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = () => {
    toast({
        title: "Form Submitted!",
        description: "Your information has been successfully recorded."
    });
    playAudio("Thank you. Your form has been submitted.", { immediate: true });
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <Tooltip open={showSimulationTooltip}>
          <TooltipTrigger asChild>
            <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4"/>
              <p>The assistant is demonstrating its autofill capabilities.</p>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>The assistant will now listen for the user's input, process it, and fill the form.</p>
          </TooltipContent>
        </Tooltip>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input placeholder="e.g. Alex Doe" {...field} />
                    </FormControl>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleListen("name", "Name")}
                      disabled={isAutoFilling || !!isProcessing}
                      aria-label="Fill name with voice"
                    >
                      {isProcessing === "name" ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Mic />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="dob"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date of Birth</FormLabel>
                  <div className="flex items-center gap-2">
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("1900-01-01")
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                     <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleListen("dob", "Date of Birth")}
                      disabled={isAutoFilling || !!isProcessing}
                      aria-label="Fill date of birth with voice"
                    >
                      {isProcessing === "dob" ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Mic />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="e.g. alex.doe@email.com"
                        {...field}
                      />
                    </FormControl>
                     <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleListen("email", "Email")}
                      disabled={isAutoFilling || !!isProcessing}
                      aria-label="Fill email with voice"
                    >
                      {isProcessing === "email" ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Mic />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="feedback"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Feedback</FormLabel>
                  <div className="flex items-start gap-2">
                    <FormControl>
                      <Textarea
                        placeholder="Tell us what you think"
                        {...field}
                      />
                    </FormControl>
                     <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleListen("feedback", "Feedback")}
                      disabled={isAutoFilling || !!isProcessing}
                      aria-label="Fill feedback with voice"
                    >
                      {isProcessing === "feedback" ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <Mic />
                      )}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-center pt-4">
                 <Button type="submit" disabled={isAutoFilling || !!isProcessing}>
                    <Send className="mr-2 h-4 w-4" />
                    Submit Form
                </Button>
            </div>
          </form>
        </Form>
        <div className="mt-6 text-center text-sm text-accent-foreground bg-accent/20 rounded-md p-3">
          <span className="font-semibold">Feature Highlight:</span> AccessAI helps users fill forms by listening and typing for them.
        </div>
      </div>
    </TooltipProvider>
  );
}
