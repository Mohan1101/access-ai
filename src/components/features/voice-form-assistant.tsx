"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Mic, CalendarIcon, Loader2, Send, FileScan, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useTextToSpeech } from "@/hooks/use-text-to-speech";

const formSchema = z.object({
  name: z.string().min(2, "Name is required."),
  dob: z.date({
    required_error: "A date of birth is required.",
  }),
  email: z.string().email("Invalid email address."),
  idCard: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;
type FieldName = keyof FormData;

const formFields: { name: FieldName; label: string, narration: string, mockValue: any, confirmation: string }[] = [
    { name: "name", label: "Name", narration: "What is your name?", mockValue: "Alex Doe", confirmation: "Got it. Your name is Alex Doe." },
    { name: "dob", label: "Date of Birth", narration: "What is your date of birth?", mockValue: new Date("1990-07-04"), confirmation: "Okay, born on July 4th, 1990." },
    { name: "email", label: "Email", narration: "What is your email address?", mockValue: "alex.doe@email.com", confirmation: "Your email is alex.doe@email.com." },
    { name: "idCard", label: "ID Card", narration: "Please provide your ID card.", mockValue: "id_card_front.png", confirmation: "ID card received." },
];

export function VoiceFormAssistant() {
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [isAutoFilling, setIsAutoFilling] = useState(false);
  const { toast } = useToast();
  const { playAudio } = useTextToSpeech();
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", idCard: "" },
  });

  // A ref to prevent the auto-fill from running multiple times
  const autoFillStarted = useRef(false);

  useEffect(() => {
    // This function ensures the simulation runs only once when the component mounts
    const runSimulation = async () => {
        if (autoFillStarted.current) return;
        autoFillStarted.current = true;
        
        setIsAutoFilling(true);
        await playAudio("This page demonstrates the voice assistant. I will now show how it can fill the form for you.", { immediate: true });
        
        // Wait a moment for the user to process the intro audio
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Sequentially process each form field
        for (const field of formFields) {
            await playAudio(field.narration, { immediate: true });
            
            // Show the "listening" animation on the mic button
            setIsProcessing(field.name);
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate listening time
            
            // Set the value in the form
            form.setValue(field.name, field.mockValue);
            
            // Stop the "listening" animation
            setIsProcessing(null);

            // Announce the confirmation
            await playAudio(field.confirmation, { immediate: true });

            // Brief pause before moving to the next field
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        await playAudio("All fields are filled. Do you want to submit the form?", { immediate: true });
        await new Promise(resolve => setTimeout(resolve, 3000));
        await playAudio("Do you want to move to the next page?", { immediate: true });
        
        setIsAutoFilling(false);
    };

    // Use a small timeout to ensure everything is ready before starting
    const startTimeout = setTimeout(runSimulation, 500);

    // Cleanup timeout on component unmount
    return () => clearTimeout(startTimeout);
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
      <div className="space-y-6">
        {isAutoFilling && (
            <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
              <Info className="h-4 w-4"/>
              <p>The assistant is demonstrating its autofill capabilities.</p>
            </div>
        )}

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Name Field */}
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
                    <Button type="button" variant="outline" size="icon" disabled={isAutoFilling || !!isProcessing} aria-label="Fill name with voice">
                      {isProcessing === "name" ? <Loader2 className="animate-spin" /> : <Mic />}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date of Birth Field */}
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
                          <Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                            {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                      </PopoverContent>
                    </Popover>
                     <Button type="button" variant="outline" size="icon" disabled={isAutoFilling || !!isProcessing} aria-label="Fill date of birth with voice">
                      {isProcessing === "dob" ? <Loader2 className="animate-spin" /> : <Mic />}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Email Field */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <div className="flex items-center gap-2">
                    <FormControl>
                      <Input type="email" placeholder="e.g. alex.doe@email.com" {...field} />
                    </FormControl>
                     <Button type="button" variant="outline" size="icon" disabled={isAutoFilling || !!isProcessing} aria-label="Fill email with voice">
                      {isProcessing === "email" ? <Loader2 className="animate-spin" /> : <Mic />}
                    </Button>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* ID Card Field */}
             <FormField
              control={form.control}
              name="idCard"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID Card</FormLabel>
                  <div className="flex items-start gap-2">
                    <FormControl>
                        <div className="flex h-10 w-full items-center rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
                        {field.value ? <span className="text-foreground">{field.value}</span> : "e.g. id_card.png"}
                        </div>
                    </FormControl>
                     <Button type="button" variant="outline" size="icon" disabled={isAutoFilling || !!isProcessing} aria-label="Upload ID Card with voice">
                      {isProcessing === "idCard" ? <Loader2 className="animate-spin" /> : <FileScan />}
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
  );
}