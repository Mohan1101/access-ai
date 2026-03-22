# AccessAI Demo: Technical Overview

AccessAI is a high-fidelity proof-of-concept demonstrating the integration of Generative AI into modern web interfaces to provide dynamic, adaptive accessibility features. It moves away from static compliance checklists toward intelligent, user-centric interventions.

## 🎯 Purpose
The web is fundamentally rigid. For users with motor, cognitive, or visual impairments, standard UI patterns (like complex forms or dense text) are often insurmountable barriers. AccessAI proves that AI can act as a real-time "translation layer" between a rigid website and a user's specific accessibility needs.

## 🚀 Core Features & Mechanical Logic

### 1. Universal Voice-to-Text Form Assistant
*   **Logic:** This feature simulates a Natural Language Understanding (NLU) mapping.
*   **Mechanism:** Instead of traditional field-by-field typing, the system triggers a contextual TTS prompt (e.g., "What is your name?"). 
*   **State Management:** Upon user trigger, the application immediately updates the React state for the specific field, replacing a placeholder with a demo-validated value. This demonstrates how an LLM can parse spoken intent and map it directly to structured HTML input fields.

### 2. On-Demand Content Simplifier
*   **Logic:** Leveraging LLMs for semantic reduction and clarity.
*   **Mechanism:** A block of "complex" text is passed to a Genkit-powered server-side flow.
*   **AI Flow:** The system calls the `googleai/gemini-2.5-flash` model with a specialized prompt to rewrite content for a lower reading level without losing core meaning.
*   **Audio Integration:** The result is returned as text, which is then piped into the browser's `speechSynthesis` API for simultaneous visual and auditory consumption.

### 3. Dynamic Page Visual Optimizer
*   **Logic:** Algorithmic adjustment of CSS properties for cognitive and visual ease.
*   **Mechanism:** The "Analyze & Optimize" trigger toggles a global React state.
*   **CSS Injection:** When active, a specialized CSS class (`.optimized`) is applied to the content container.
*   **Specifications:** This class overrides standard styling to enforce high-legibility fonts (Monospace), increased letter-spacing (0.05em), and expanded line-height (1.8), meeting WCAG 2.1 AAA standards for legibility.

## 🛠 Tech Stack
*   **Frontend:** Next.js 15 (App Router), React 18, Tailwind CSS.
*   **UI Components:** ShadCN UI (Radix UI primitives), Lucide Icons.
*   **AI Orchestration:** Genkit v1.x (Google Generative AI plugin).
*   **Models:** Google Gemini 1.5 Flash (chosen for low-latency inference).
*   **Infrastructure:** Firebase (Hosting, Auth, Firestore), Firebase Studio (Prototyping IDE).
*   **Native APIs:** Web Speech API (`speechSynthesis`) for real-time narration.

## 🏗 Architectural Logic
*   **Client-Side Only Interaction:** To ensure privacy and speed, UI optimizations and voice triggers are handled entirely in the browser.
*   **Server Actions:** AI-intensive tasks (like content simplification) are offloaded to Next.js Server Actions, which securely interact with the Genkit backend.
*   **Audio Singleton:** A custom `useTextToSpeech` hook manages a global utterance queue, ensuring that audio feedback is synchronized and that new prompts immediately cancel old ones to prevent "audio overlap" during rapid navigation.

---
*Created as part of the Firebase Studio AI Prototyping program.*