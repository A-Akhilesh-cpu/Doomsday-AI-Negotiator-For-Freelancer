# DOOMSDAY — AI-Powered Freelancer Negotiation Simulator

## Project Abstract

**Problem:** 78% of freelancers never negotiate their rates. Those who try often leave thousands on the table—not from a lack of knowledge, but from cracking under real-time pressure. Existing negotiation training tools rely on text-based chatbots that fail to simulate the psychological intensity of a live client conversation.

**Solution:** Doomsday is an AI-powered negotiation training platform where freelancers practice real-world client scenarios through live voice conversations with an adaptive AI opponent. Users paste a raw client brief (WhatsApp message, email, or job post), and the system auto-generates a realistic AI client persona using Google Gemini 2.5 Flash. The AI client is trained on established negotiation research—principled negotiation (Fisher & Ury), tactical empathy (Chris Voss), and behavioral economics (Kahneman)—and speaks in real-time using ElevenLabs Conversational AI.

**Key Innovation:** Doomsday optionally integrates contactless biometric monitoring via an iPhone companion app (Presage SmartSpectra SDK). Every 2 seconds, the AI receives real-time physiological signals—heart rate, breathing rate, stress score, and trend analysis—and dynamically adapts its negotiation tactics without revealing awareness. When the freelancer shows stress, the AI pushes harder for discounts. When they're calm, it introduces new demands. This creates a training experience that mirrors real high-stakes negotiations where clients read body language and exploit hesitation.

**Post-Session Reveal:** After each negotiation, a comprehensive analysis dashboard reveals:
- The AI client's hidden maximum budget (what they were really willing to pay)
- A performance score and letter grade (A+ to F)
- Money left on the table
- Key moments analysis with recommended response scripts
- The AI's hidden thoughts during the negotiation

**Technology:** Built with Next.js 16.1 (React 19), ElevenLabs Conversational AI, Google Gemini 2.5 Flash, Socket.IO for real-time cross-device communication, and Presage SmartSpectra SDK for contactless biometric monitoring. The custom Node.js server handles Socket.IO alongside Next.js for seamless iPhone-to-web-to-AI data flow.

**Impact:** Doomsday transforms freelancer negotiation training from passive advice into active, measurable practice with an adaptive adversary, real-time feedback, and transparent post-session analysis—helping freelancers earn what they're truly worth.
