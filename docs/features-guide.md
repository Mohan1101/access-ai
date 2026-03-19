# AccessAI: Technical Feature Guide

This document provides a mechanical and technical overview of how the accessibility features within the AccessAI Demo are implemented.

---

## 1. Universal Voice-to-Text Form Assistant
**Component:** `src/components/features/voice-form-assistant.tsx`

### Mechanical Workflow:
1.  **Trigger:** The user interacts with a "Speaker" icon button adjacent to an input field.
2.  **Audio Prompt:** The system invokes the `playAudio` function from the `useTextToSpeech` hook, reading a context-specific question (e.g., "What is your full name?").
3.  **State Mutation:** Upon the button click, the component's `formData` state is immediately updated. The value for that specific field key is changed from a placeholder (`...`) to a predefined "demo" value.
4.  **Visual Feedback:** The React component re-renders, reflecting the new value in the `readOnly` input field, simulating a successful Natural Language Understanding (NLU) mapping.

---

## 2. On-Demand Content Simplifier
**Component:** `src/components/features/content-simplifier.tsx`
**AI Flow:** `src/ai/flows/content-simplifier.ts`

### Mechanical Workflow:
1.  **Input:** A block of complex, jargon-heavy text is stored as a constant.
2.  **AI Invocation:** When "Simplify Content" is clicked, a Server Action (`simplifyContent`) is called. 
3.  **Processing:** The Genkit flow sends the text to the `gemini-1.5-flash` model with a system prompt defining the AI as a "simplification expert." The model rewrites the text to be clear and concise.
4.  **Audio Integration:** Once the simplified text is returned, the system automatically triggers a two-part TTS sequence:
    *   An announcement: "The content has been simplified."
    *   A reading of the new, simplified text.
5.  **Reversion:** The component maintains a `simplified` state object. If the user clicks "Revert," the state is cleared, and the UI returns to the original text.

---

## 3. Dynamic Page Visual Optimizer
**Component:** `src/components/features/page-optimizer.tsx`
**Styling:** `src/app/globals.css` (utilizing the `.optimized` class)

### Mechanical Workflow:
1.  **Comparison View:** The UI presents a "Before" and "After" card side-by-side to demonstrate the impact.
2.  **CSS Injection:** When "Analyze & Optimize" is clicked, a boolean state `isOptimized` is toggled.
3.  **Conditional Class Mapping:** The "After" card uses the `cn` utility to conditionally apply the `.optimized` Tailwind utility class.
4.  **Styling Specs:** The `.optimized` class applies the following CSS overrides:
    *   **Typography:** Switches font-family to `Courier New, monospace` (simulating high-legibility/dyslexia-friendly fonts).
    *   **Spacial Adjustments:** Increases `letter-spacing` (0.05em), `line-height` (1.8), and base `font-size`.
5.  **Audio Confirmation:** A TTS message confirms the visual shift to the user.

---

## 4. AI Narration & Contextual Guidance
**Hook:** `src/hooks/use-text-to-speech.ts`

### Mechanical Workflow:
1.  **Web Speech API:** The system wraps the native browser `window.speechSynthesis` API.
2.  **Singleton Queue Manager:** To prevent overlapping audio (common in web accessibility), a global `utteranceQueue` is maintained.
3.  **Immediate vs. Queued:**
    *   **Immediate:** Cancels all current speech and starts the new prompt instantly (used for primary page transitions).
    *   **Queued:** Adds the prompt to the end of the line (used for sequential form filling).
4.  **Lifecycle Management:** The hook includes a `useEffect` cleanup that calls `window.speechSynthesis.cancel()` on unmount, ensuring that audio stops immediately when a user navigates away from a page.
