<div align="center">
  <h1>🔥 DOOMSDAY</h1>
  <h3>AI-Powered Freelancer Negotiation Simulator</h3>
  <p><em>Practice client negotiations with an AI that reads your stress in real-time and exploits it — then reveals exactly where you left money on the table.</em></p>

  <br />

  <img src="https://img.shields.io/badge/Next.js-16.1-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Gemini_2.5_Flash-AI_Brain-4285F4?logo=google" alt="Gemini" />
  <img src="https://img.shields.io/badge/ElevenLabs-Voice_AI-FF6B35?logo=elevenlabs" alt="ElevenLabs" />
  <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?logo=socket.io" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/Presage_SDK-Biometrics-00C853" alt="Presage" />
</div>

---

## 📌 Problem Statement

**78% of freelancers never negotiate their rates.** Those who do often leave thousands on the table — not from lack of knowledge, but from cracking under pressure. There's no safe space to practice client negotiations with realistic pushback, psychological pressure tactics, and real-time performance feedback.

## 💡 Our Solution

**Doomsday** is an AI-powered negotiation training platform where freelancers practice real client scenarios through **live voice conversations** with an adaptive AI client. The AI is trained on professional negotiation research and (optionally) uses **contactless biometric monitoring** to detect stress and dynamically adjust its negotiation tactics — just like a real difficult client would.

After each session, a **comprehensive reveal page** exposes:
- The client's **hidden maximum budget** (what they were really willing to pay)
- Your **negotiation score & grade** (A+ to F)
- **Money left on the table** (the gap between your deal and the AI's limit)
- **Key moments analysis** with recommended response scripts
- **Hidden client thoughts** — what the AI was thinking at each point

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🎙️ **Real-Time Voice Negotiation** | Speak directly with an AI client powered by ElevenLabs Conversational AI + Google Gemini 2.5 Flash |
| 📋 **Paste Any Client Brief** | Paste WhatsApp messages, emails, or job posts — the AI auto-generates a realistic client persona |
| 🧠 **Adaptive AI Opponent** | Trained on negotiation research (Fisher & Ury, Chris Voss, Kahneman) with domain-specific tactics |
| 📱 **Contactless Biometrics** *(Optional)* | Connect iPhone with Presage SmartSpectra SDK for real-time heart rate, breathing rate, and stress detection |
| 📊 **Stress-Aware AI Behavior** | Every 2 seconds, the AI receives enriched physiological context and adapts its pressure tactics |
| 🔓 **Post-Session Reveal** | Full transparency — see the AI's hidden budget, your stress timeline, negotiation grade, and improvement tips |
| 📈 **Session History** | Track performance across multiple negotiations with aggregate statistics |
| 🌐 **Cross-Device Architecture** | QR code pairing connects iPhone biometrics to web session via Socket.IO |

---

## 🏗️ Architecture

### User Experience Flow
```
Landing Page → Setup Wizard → Voice Negotiation → Results Reveal
 (paste brief)   (set context)   (stress-adaptive AI)   (hidden budget + analysis)
```

### Technical Pipeline
```
iPhone Camera (Presage SDK - Optional)
    ↓
Multi-Signal Biometric Collection:
  • Heart Rate (bpm) with confidence
  • Breathing Rate (/min) with confidence  
  • Breathing Amplitude (stress indicator)
  • Speech Detection (engagement)
    ↓
Baseline Calibration (10s fixed window):
  Establishes resting HR & BR for accurate stress calculation
    ↓
Stress Algorithm (0-100%):
  50 + (HR_deviation × 60) + (BR_deviation × 25) 
  + amplitude_penalty - talking_bonus
    ↓
Socket.IO → Next.js Server (7+ signals)
    ↓
sendContextualUpdate() (enriched context every 2s)
    ↓
ElevenLabs → Gemini 2.5 Flash
  Receives: stress%, trend, HR/BR flags, shallow breathing, speech status
  Adapts: tactics, pressure, timing without revealing awareness
    ↓
Streaming Voice Response → User
```

---

## 🛠️ Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | Next.js 16.1, React 19, Tailwind CSS |
| **Voice AI** | ElevenLabs Conversational AI SDK |
| **AI Brain** | Google Gemini 2.5 Flash |
| **AI Training Data** | Negotiation research (Fisher & Ury, Chris Voss, Kahneman, Leigh Thompson) |
| **Biometrics** | Presage SmartSpectra SDK (iOS) |
| **Real-Time Communication** | Socket.IO (WebSocket) |
| **Data Visualization** | Recharts |
| **Animations** | GSAP, Motion (Framer Motion) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18
- ElevenLabs API key & Agent ID
- Google Gemini API key

### 1. Clone & Install
```bash
git clone <repo-url>
cd web
npm install
```

### 2. Configure Environment
Create `web/.env.local`:
```env
GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_agent_id
ELEVENLABS_API_KEY=your_elevenlabs_api_key
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000)

### 4. iOS App Setup *(Optional — for biometric tracking)*
1. Open `ios/DoomsdaySensor.xcodeproj` in Xcode
2. Build and run on physical iPhone
3. Scan QR code displayed on the web app
4. Biometric data streams automatically

---

## 📂 Project Structure

```
doomsday/
├── web/                                  # Next.js Web Application
│   ├── src/app/
│   │   ├── page.tsx                      # Landing page with scenario presets & wizard
│   │   ├── layout.tsx                    # Root layout with font configuration
│   │   ├── session/[id]/page.tsx         # Real-time voice negotiation interface
│   │   ├── reveal/[id]/page.tsx          # Post-session analysis & reveal dashboard
│   │   └── api/
│   │       ├── session/route.ts          # Session creation & AI persona generation
│   │       ├── analyze/route.ts          # Post-negotiation Gemini analysis
│   │       └── biometrics/route.ts       # Socket.IO server for iPhone connection
│   ├── src/lib/
│   │   └── hal-prompt.ts                 # Dynamic AI persona & stress context builder
│   ├── src/components/
│   │   ├── Plasma.tsx                    # WebGL plasma background animation
│   │   ├── GradientText.tsx             # Animated gradient text component
│   │   └── LightRays.tsx               # Light ray animation for reveal page
│   ├── server.js                         # Custom Node.js server (Socket.IO + Next.js)
│   └── package.json
│
├── ios/DoomsdaySensor/                   # iOS App (Presage SDK Integration)
│   ├── DoomsdayManager.swift            # Socket.IO client, stress algorithm, baseline
│   ├── ContentView.swift                # Main app navigation
│   ├── MeasurementView.swift            # Camera biometrics display
│   ├── SessionConnectView.swift         # QR scanner & manual session input
│   └── DoomsdayConfig.swift             # Server URL, API key configuration
│
├── ELEVENLABS_KNOWLEDGE_BASE.txt         # AI training: negotiation research & tactics
├── ELEVENLABS_SETUP_GUIDE.md            # ElevenLabs agent configuration instructions
├── Dockerfile                            # Docker deployment configuration
└── README.md                             # This file
```

---

## 🧪 How the AI Works (Two-Layer Intelligence)

### Layer 1: Expert Negotiation Training
The AI client is trained on established negotiation theory and research:
- **Principled Negotiation** (Fisher & Ury's "Getting to Yes") — BATNA, anchoring, interest-based bargaining
- **Tactical Empathy** (Chris Voss's "Never Split the Difference") — mirroring, labeling, calibrated questions
- **Behavioral Economics** (Kahneman) — anchoring bias, loss aversion, framing effects
- **Domain-Specific Tactics** — freelance pricing psychology, scope creep patterns, urgency exploitation

### Layer 2: Real-Time Biometric Adaptation *(Optional)*
When an iPhone is connected, every 2 seconds the AI receives:
- **Stress score (0-100%)** with trend analysis (rising/falling/stable)
- **Physiological flags**: elevated HR (>85 bpm), rapid breathing (>18/min), shallow breathing
- **Strategic guidance**: "Freelancer is anxious — push for lower price" or "Freelancer is calm — introduce new demands"

The AI adapts its tactics based on this data **without ever revealing its awareness** — just like a skilled human negotiator reading body language.

---

## 🔒 Technical Challenges Solved

| Challenge | Solution |
|-----------|----------|
| **AI Breaking Character** | Strict prompt engineering with role-switching prevention and skip_turn tool for adversarial inputs |
| **Real-Time Biometric Pipeline** | ElevenLabs `sendContextualUpdate()` API injects stress context every 2 seconds without breaking conversation flow |
| **Cross-Device Communication** | Socket.IO server embedded in Next.js API routes; QR code pairing with zero-configuration connection |
| **Stress Algorithm Accuracy** | Multi-signal weighted calculation with 10s baseline calibration and EWMA smoothing |
| **Budget Limit Enforcement** | AI guardrails prevent the client from exceeding its hidden maximum budget |

---

## 🌐 Deployment

### Local Production Build
```bash
cd web
npm run build
NODE_ENV=production node server.js
```

### Docker
```bash
docker build -t doomsday .
docker run -p 3000:3000 --env-file web/.env.local doomsday
```

### Vercel / Railway
```bash
cd web
npm i -g vercel
vercel
```
Add environment variables (`GEMINI_API_KEY`, `NEXT_PUBLIC_ELEVENLABS_AGENT_ID`, `ELEVENLABS_API_KEY`) in the deployment dashboard.

---

## 👥 Team

Built with ❤️ for HackWithBangalore 2026

---

## 📄 License

This project is built for educational and hackathon demonstration purposes.
