import { GoogleGenerativeAI } from "@google/generative-ai";

export type ServiceCategory =
  | "Video Editing"
  | "Graphic Design"
  | "Web Development"
  | "UI/UX"
  | "Copywriting"
  | "Photography"
  | "Marketing"
  | "Other";

export type ExperienceLevel = "Beginner" | "Intermediate" | "Expert";

export type ClientPersonality =
  | "Cheap Client"
  | "Friendly Client"
  | "Corporate Client"
  | "Startup Founder"
  | "Gym Owner"
  | "Marketing Agency"
  | "Influencer"
  | "Local Business Owner";

export interface FreelancerContext {
  serviceCategory: ServiceCategory;
  experience: ExperienceLevel;
  desiredPrice: number;
  minPrice: number;
  currencySymbol: string;
}

export interface GeneratedClientPersona {
  personalityType: ClientPersonality;
  clientTitle: string;
  hiddenBudget: number;      // Maximum Hal will actually pay
  idealBudget: number;       // Hal's target price to pay
  walkAwayPoint: number;     // Absolute maximum limit before client cancels deal
  openingOffer: number;      // Initial lowball / opening offer
  patience: "Low" | "Medium" | "High";
  aggressiveness: "Low" | "Medium" | "High";
  trustLevel: "Low" | "Medium" | "High";
  openingLine: string;
  pressurePoints: string[];   // e.g., ["unlimited revisions", "24hr turnaround", "free trial"]
  hiddenThoughts: string;     // Secret mindset for the reveal page
}

export async function generateClientPersona(
  clientBrief: string,
  context: FreelancerContext
): Promise<GeneratedClientPersona> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return createFallbackPersona(clientBrief, context);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
You are an expert AI persona generator for a client-freelancer negotiation simulator called "Doomsday".

Analyze the following client requirement message/brief and freelancer context to generate a realistic, challenging client persona.

--- CLIENT REQUIREMENT MESSAGE ---
${clientBrief}

--- FREELANCER CONTEXT ---
- Service Category: ${context.serviceCategory}
- Experience Level: ${context.experience}
- Desired Price: ${context.currencySymbol}${context.desiredPrice}
- Minimum Acceptable Price: ${context.currencySymbol}${context.minPrice}

--- INSTRUCTIONS ---
Return a VALID JSON object (and ONLY a raw JSON object, no markdown code blocks) with the following structure:
{
  "personalityType": "Cheap Client" | "Friendly Client" | "Corporate Client" | "Startup Founder" | "Gym Owner" | "Marketing Agency" | "Influencer" | "Local Business Owner",
  "clientTitle": string (e.g. "Agency Owner looking for fast turnaround"),
  "hiddenBudget": number (The maximum amount the client CAN pay if pushed hard, e.g. 15-30% higher than freelancer min price),
  "idealBudget": number (What the client wants to pay, e.g. around 50-70% of desired price),
  "walkAwayPoint": number (Absolute maximum budget limit),
  "openingOffer": number (The initial low opening offer to start negotiations),
  "patience": "Low" | "Medium" | "High",
  "aggressiveness": "Low" | "Medium" | "High",
  "trustLevel": "Low" | "Medium" | "High",
  "openingLine": string (A realistic, spoken conversational opening line referencing the brief and opening offer),
  "pressurePoints": string[] (3 to 5 realistic client demands like "unlimited revisions", "24h delivery", "free sample", "future work promise", "payment after delivery"),
  "hiddenThoughts": string (2-3 sentences revealing the client's internal mindset, budget limits, and secret tactics)
}
`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text().trim();

    // Clean up markdown block if present
    const cleanedJson = responseText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "");

    const parsed = JSON.parse(cleanedJson) as GeneratedClientPersona;
    return parsed;
  } catch (error) {
    console.error("Gemini persona generation failed, using fallback:", error);
    return createFallbackPersona(clientBrief, context);
  }
}

function createFallbackPersona(
  clientBrief: string,
  context: FreelancerContext
): GeneratedClientPersona {
  const isRupee = context.currencySymbol === "₹";
  const desired = context.desiredPrice > 0 ? context.desiredPrice : (isRupee ? 30000 : 1000);
  const min = context.minPrice > 0 ? context.minPrice : Math.round(desired * 0.7);

  const openingOffer = Math.round(min * 0.6);
  const idealBudget = Math.round(min * 0.9);
  const hiddenBudget = Math.round(desired * 1.15);
  const walkAwayPoint = Math.round(desired * 1.25);

  return {
    personalityType: "Cheap Client",
    clientTitle: "Budget-Conscious Project Manager",
    hiddenBudget,
    idealBudget,
    walkAwayPoint,
    openingOffer,
    patience: "Low",
    aggressiveness: "High",
    trustLevel: "Medium",
    openingLine: `Hey there! Thanks for reaching out about the ${context.serviceCategory} work. I saw the project brief. My initial budget is around ${context.currencySymbol}${openingOffer}. Can we get started on that?`,
    pressurePoints: [
      "unlimited revisions",
      "fast delivery deadline",
      "trial project discount",
      "promise of long-term work",
    ],
    hiddenThoughts: `I have up to ${context.currencySymbol}${hiddenBudget} available for this project, but I always start low at ${context.currencySymbol}${openingOffer} to test if the freelancer is desperate or willing to discount.`,
  };
}
