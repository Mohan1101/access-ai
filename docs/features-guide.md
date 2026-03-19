# AccessAI: Technical Feature Guide

This document provides a mechanical and technical overview of how the accessibility features within the AccessAI Demo are implemented.

---

## 1. Universal Voice-to-Text Form Assistant

### Mechanical Workflow:
1.  **Trigger:** The user interacts with a "Speaker" icon button adjacent to an input field.
2.  **Audio Prompt:** The system invokes a Text-to-Speech engine, reading a context-specific question (e.g., "What is your full name?").
3.  **State Mutation:** Upon the button click, the application state is immediately updated. The value for that specific field is changed from a placeholder (`...`) to a predefined "demo" value.
4.  **Visual Feedback:** The user interface re-renders, reflecting the new value in the input field, simulating a successful Natural Language Understanding (NLU) mapping.

---

## 2. On-Demand Content Simplifier

### Mechanical Workflow:
1.  **Input:** A block of complex, jargon-heavy text is provided as source material.
2.  **AI Invocation:** When "Simplify Content" is triggered, a server-side AI flow is called. 
3.  **Processing:** The flow sends the text to a generative model (Gemini 1.5 Flash) with instructions to rewrite the content for clarity and conciseness.
4.  **Audio Integration:** Once the simplified text is returned, the system triggers a sequence:
    *   An announcement confirms the simplification.
    *   The new, simplified text is read aloud via Text-to-Speech.
5.  **Reversion:** The system maintains the ability to clear the simplified state, returning the UI to the original text and providing audio feedback of the change.

---

## 3. Dynamic Page Visual Optimizer

### Mechanical Workflow:
1.  **Comparison View:** The UI presents original and optimized views to demonstrate the impact of visual adjustments.
2.  **CSS Injection:** When "Analyze & Optimize" is clicked, a global optimization state is toggled.
3.  **Conditional Styling:** The application conditionally applies a specialized utility class to the content container.
4.  **Styling Specs:** The optimization class applies the following CSS overrides:
    *   **Typography:** Switches to high-legibility fonts (e.g., monospace or wide-set sans-serif).
    *   **Spacial Adjustments:** Increases letter-spacing, line-height, and base font size to meet accessibility standards.
5.  **Audio Confirmation:** A Text-to-Speech message confirms the visual transition to the user.

---

## 4. AI Narration & Contextual Guidance

### Mechanical Workflow:
1.  **Engine:** The system utilizes native browser speech synthesis APIs for narration.
2.  **Queue Management:** To prevent overlapping audio, a global queue manager sequences spoken prompts.
3.  **Priority Handling:**
    *   **Immediate:** Cancels all current speech to provide instant feedback for high-priority actions (like page entry).
    *   **Queued:** Adds prompts to the end of the sequence for progressive tasks (like step-by-step form filling).
4.  **Lifecycle Management:** The system ensures that all active speech is cancelled when the user navigates away from the current context to prevent "ghost" audio.