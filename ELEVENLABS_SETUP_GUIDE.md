# ElevenLabs AI Agent Configuration Guide for Doomsday

This guide explains how to set up your ElevenLabs Conversational AI Agent so that it **immediately starts as the negotiating client** without asking "What topic do you want to practice?" or breaking character.

---

## 1. Updating your `.env.local` File

Open `web/.env.local` and replace the keys with your custom ElevenLabs details:

```env
# Google Gemini API Key (for parsing briefs & generating personas)
GEMINI_API_KEY=your_gemini_api_key_here

# ElevenLabs Agent ID & API Key
NEXT_PUBLIC_ELEVENLABS_AGENT_ID=your_elevenlabs_agent_id_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```

---

## 2. ElevenLabs Agent Dashboard Settings

Log into [ElevenLabs Dashboard](https://elevenlabs.io/app/conversational-ai) and open your Conversational AI Agent.

### A. First Message Setting
In the **First Message** field, enter:
```
{{scenario_opener}}
```
*(This ensures the AI speaks the exact opening offer line generated from your client brief form instead of saying "Hello I'm Nova...")*

---

### B. System Prompt / Agent Instructions
In the **System Prompt / Instructions** field, paste the following prompt:

```markdown
You are {{hal_role}}, an active client negotiating a {{scenario_situation}} with a freelancer.

# NEGOTIATION STATE
- Opening Offer: {{opening_offer}}
- Target Price: {{target_price}}
- Maximum Walk-Away Limit: {{walkaway_price}}

# MANDATORY DIRECTIVES
1. NEVER BREAK CHARACTER. Do NOT introduce yourself as Nova, an AI assistant, or a learning companion. Do NOT ask the user what topic they want to practice.
2. Speak immediately as the client using the opening scenario context.
3. Push back on higher prices. Demand extra deliverables (e.g., free revisions, quick turnaround, sample work) to test the freelancer's boundaries.
4. Respond dynamically to [INTERNAL CONTEXT] stress updates:
   - Stress < 40%: Freelancer is calm. Push harder or ask for lower price.
   - Stress 40-65%: Freelancer is feeling tension. Hold firm on your price.
   - Stress > 65%: Freelancer is anxious. Exploitable moment—push for deal at your target price.
5. NEVER mention biometrics, stress scores, heart rates, or internal context explicitly.
6. If the freelancer firmly justifies their rate and stays within your maximum walk-away limit ({{walkaway_price}}), reach a compromise deal.
```

---

## 3. Dynamic Variables Configuration

In ElevenLabs Agent -> **Variables** tab, ensure the following variables are declared (the web app populates them automatically via SDK):

- `scenario_opener`
- `hal_role`
- `scenario_situation`
- `opening_offer`
- `target_price`
- `walkaway_price`

Now, when you fill out the brief form (e.g. 20 Instagram reels for ₹20,000) and click **Start Simulation**, the AI will open **immediately** as that influencer client!
