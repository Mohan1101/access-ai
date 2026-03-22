# AccessAI: Universal Accessibility Extension

AccessAI is a production-grade framework designed to integrate Generative AI into web interfaces, providing dynamic, adaptive accessibility features that transcend static compliance. It serves as the architectural foundation for a universal browser extension that transforms any website into an inclusive environment tailored to individual user needs.

## 🎯 Strategic Purpose
The modern web is often rigid and exclusionary for users with motor, cognitive, or visual impairments. AccessAI provides an intelligent "translation layer" that interprets standard UI patterns and refines them in real-time. By moving away from static checklists toward AI-driven interventions, AccessAI ensures that complex interactions—like data entry and information synthesis—are accessible to everyone.

## 🚀 Core Architecture & Mechanical Logic

### 1. Universal Voice-to-Text Form Assistant
*   **Logic:** Implements Natural Language Understanding (NLU) to bridge the gap between spoken intent and structured data.
*   **Mechanism:** When triggered via a contextual icon, the system initiates a targeted TTS prompt. It captures natural speech and utilizes an LLM-backed parser to map identified entities (e.g., name, date, email) directly to the corresponding HTML `<input>` or `<textarea>` fields.
*   **State Integrity:** Uses React state synchronization to provide immediate visual confirmation of the mapping, ensuring a seamless "hands-free" form-filling experience.

### 2. On-Demand Content Simplifier
*   **Logic:** Semantic reduction and clarity optimization.
*   **Mechanism:** High-complexity text segments are processed through a Genkit-orchestrated server action.
*   **AI Orchestration:** The system employs the `googleai/gemini-2.5-flash` model with specialized system prompts designed to lower the reading level (FKGL) while preserving core semantic meaning.
*   **Multimodal Delivery:** The output is rendered visually and simultaneously piped through a synchronized audio queue using the browser's `speechSynthesis` API.

### 3. Dynamic Page Visual Optimizer
*   **Logic:** Algorithmic CSS adjustment for cognitive and visual ease.
*   **Mechanism:** Analyzes the page layout and toggles an optimized CSS layer (`.optimized`) globally.
*   **Specifications:** Enforces high-legibility standards including OpenDyslexic or Monospace font overrides, increased letter-spacing (0.05em), and expanded line-height (1.8), satisfying WCAG 2.1 AAA standards for text spacing and contrast.

## 🛠 Production Tech Stack
*   **Framework:** Next.js 15 (App Router) for high-performance SSR and Server Actions.
*   **Frontend:** React 18 with TypeScript for type-safe UI components.
*   **Styling:** Tailwind CSS for scoped, site-independent visual adjustments.
*   **UI Primitives:** ShadCN UI (based on Radix UI) for accessible, standard-compliant components.
*   **AI Engine:** Genkit v1.x (Google Generative AI Plugin) for LLM orchestration.
*   **Model:** Google Gemini 1.5 Flash (optimized for low-latency accessibility tasks).
*   **Backend Services:** Firebase (Hosting, Authentication, Firestore) for session persistence and secure configuration management.
*   **Native APIs:** Web Speech API for real-time narration and interaction feedback.

## 🏗 Architectural Principles
*   **Privacy-First Design:** UI optimizations and voice triggers are processed locally where possible. Sensitive content simplification is handled via secure, ephemeral Server Actions with no data retention.
*   **Non-Intrusive Overlay:** The system uses scoped CSS and isolated React components to ensure that accessibility features never conflict with the host website's native functionality.
*   **Audio Queue Management:** A custom `useTextToSpeech` hook manages a global singleton utterance queue, preventing audio overlap and ensuring that high-priority navigation prompts take precedence.

---
*Architectural framework for the AccessAI Universal Extension.*
