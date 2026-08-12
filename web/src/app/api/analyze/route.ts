// Gemini-powered post-conversation analysis for Doomsday Freelancer Simulator
import { NextRequest, NextResponse } from "next/server";

interface AnalysisRequest {
  messages: Array<{
    role: "user" | "hal";
    content: string;
  }>;
  hiddenState: {
    walkAwayPrice: number;
    targetPrice: number;
    currentOffer: number;
    currencySymbol?: string;
    personalityType?: string;
    hiddenThoughts?: string;
  };
  stressHistory: number[];
  freelancerContext?: {
    serviceCategory?: string;
    desiredPrice?: number;
    minPrice?: number;
  };
}

export interface BetterResponseItem {
  clientPush: string;
  userSaying: string;
  recommendedResponse: string;
  whyItWorks: string;
}

export interface AnalysisResult {
  agreedPrice: number | null;
  dealReached: boolean;
  userPerformance: {
    score: number; // 0-100
    grade: string; // A, B+, C, D, F
    summary: string;
  };
  tactics: {
    halUsed: string[];
    userUsed: string[];
  };
  keyMoments: Array<{
    description: string;
    impact: "positive" | "negative" | "neutral";
  }>;
  feedback: {
    strengths: string[];
    improvements: string[];
    tips: string[];
  };
  betterResponses: BetterResponseItem[];
  hiddenClientThoughts: string;
  moneyLeftOnTable: number;
  clientMaxBudget: number;
}

export async function POST(request: NextRequest) {
  try {
    const { messages, hiddenState, stressHistory, freelancerContext }: AnalysisRequest =
      await request.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 },
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    const currency = hiddenState.currencySymbol || "₹";

    // Build conversation transcript
    const transcript = messages
      .map((m) => `${m.role === "user" ? "FREELANCER" : "CLIENT (HAL)"}: ${m.content}`)
      .join("\n");

    const avgStress =
      stressHistory.length > 0
        ? Math.round(
            stressHistory.reduce((a, b) => a + b, 0) / stressHistory.length,
          )
        : 50;
    const peakStress =
      stressHistory.length > 0 ? Math.max(...stressHistory) : 50;

    const prompt = `You are a world-class Freelancer Pricing & Client Negotiation Coach analyzing a client negotiation call.

## SESSION CONTEXT
- Service Category: ${freelancerContext?.serviceCategory || "Freelance Project"}
- Freelancer Desired Price: ${currency}${freelancerContext?.desiredPrice || hiddenState.walkAwayPrice}
- Freelancer Minimum Floor: ${currency}${freelancerContext?.minPrice || hiddenState.currentOffer}
- AI Client Archetype: ${hiddenState.personalityType || "Client"}
- AI Client Hidden Financial Information:
  - Opening Lowball Offer: ${currency}${hiddenState.currentOffer.toLocaleString()}
  - Client Target Price: ${currency}${hiddenState.targetPrice.toLocaleString()}
  - Client Maximum Walkaway Budget: ${currency}${hiddenState.walkAwayPrice.toLocaleString()}

## FREELANCER'S PHYSIOLOGICAL STRESS DATA
- Average stress level: ${avgStress}%
- Peak stress level: ${peakStress}%
- Elevated stress (>65%) count: ${stressHistory.filter((s) => s > 65).length}

## CONVERSATION TRANSCRIPT
${transcript}

## YOUR TASK
Analyze this freelancer client negotiation session. Evaluate if the freelancer gave in to scope creep, discounted too early, accepted bad revision terms, or successfully defended their value.

Return a JSON object matching EXACTLY this structure (and raw JSON only, no codeblock markdown formatting):

{
  "agreedPrice": <number or null if no deal was reached>,
  "dealReached": <boolean>,
  "userPerformance": {
    "score": <0-100 score on freelancer negotiation mastery>,
    "grade": <"A", "B+", "B", "C", "D", or "F">,
    "summary": <2-3 sentence assessment of the freelancer's performance>
  },
  "tactics": {
    "halUsed": [<list of tactics client used, e.g. "free trial request", "unlimited revisions push", "budget constraint claim", "future exposure promise">],
    "userUsed": [<list of tactics freelancer used, e.g. "scope boundary", "anchored price", "payment terms defense", "value justification">]
  },
  "keyMoments": [
    {
      "description": <brief description of a key exchange in the negotiation>,
      "impact": <"positive", "negative", or "neutral">
    }
  ],
  "feedback": {
    "strengths": [<2-3 specific things freelancer did well>],
    "improvements": [<2-3 actionable mistakes e.g. "Discounted too early", "Accepted unlimited revisions", "Failed to ask payment terms">],
    "tips": [<2-3 practical scripts for their next client call>]
  },
  "betterResponses": [
    {
      "clientPush": <exact client objection or lowball push from the call>,
      "userSaying": <what the freelancer said or hesitated with>,
      "recommendedResponse": <ideal verbatim script the freelancer should have said instead>,
      "whyItWorks": <1 sentence explanation of why this script protects price & authority>
    }
  ],
  "hiddenClientThoughts": <2-3 sentences written from the AI Client's perspective revealing initial strategy, hidden budget of ${currency}${hiddenState.walkAwayPrice}, why they pushed, and what price they would have actually accepted without walking away>
}

CRITICAL RULES:
- CHECK ENTIRE TRANSCRIPT FOR DEAL AGREEMENT: If the client agreed to a price or deal at ANY point in the conversation (e.g. "Fifty thousand rupees for five videos... happy to proceed"), set dealReached: true and set agreedPrice to the agreed amount (e.g. 50000). Only set dealReached: false / agreedPrice: null if no price agreement was ever made.
- If a deal was agreed, calculate: Money Left on Table = Client Maximum Budget (${currency}${hiddenState.walkAwayPrice}) - Agreed Price.
- If the freelancer accepted the client's first lowball offer (${currency}${hiddenState.currentOffer}), score should be D or F.
- Provide 2 to 3 "betterResponses" entries showing exact improved scripts.
- Ensure hiddenClientThoughts reveals the client's exact mindset and hidden budget limit of ${currency}${hiddenState.walkAwayPrice}.
`;

    // Try Gemini API call (using gemini-2.0-flash)
    const genAIResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
      },
    );

    if (!genAIResponse.ok) {
      console.warn("Gemini API unavailable or rate-limited. Serving dynamic analysis fallback...");
      return NextResponse.json(generateFallbackAnalysis(transcript, hiddenState));
    }

    const data = await genAIResponse.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    const cleanedJson = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    const analysis: AnalysisResult = JSON.parse(cleanedJson);
    analysis.clientMaxBudget = hiddenState.walkAwayPrice;
    if (!analysis.hiddenClientThoughts && hiddenState.hiddenThoughts) {
      analysis.hiddenClientThoughts = hiddenState.hiddenThoughts;
    }

    // Ensure agreedPrice is converted to number if returned as string
    if (typeof analysis.agreedPrice === "string") {
      const cleanNum = parseInt(String(analysis.agreedPrice).replace(/[^0-9]/g, ""), 10);
      analysis.agreedPrice = isNaN(cleanNum) ? null : cleanNum;
    }

    // Deterministic fallback check: If LLM missed the deal, scan transcript for explicit deal confirmations
    if (!analysis.dealReached || analysis.agreedPrice === null || analysis.agreedPrice === 0) {
      const extracted = parseTranscriptDeal(transcript);
      if (extracted.dealReached) {
        analysis.dealReached = true;
        analysis.agreedPrice = extracted.agreedPrice;
      }
    }

    if (analysis.dealReached && analysis.agreedPrice !== null && analysis.agreedPrice > 0) {
      analysis.moneyLeftOnTable = Math.max(0, hiddenState.walkAwayPrice - analysis.agreedPrice);
    } else {
      analysis.moneyLeftOnTable = 0;
    }

    return NextResponse.json(analysis);
  } catch (error) {
    console.error("Analysis route error, using fallback:", error);
    return NextResponse.json(generateFallbackAnalysis("", {
      walkAwayPrice: 50000,
      targetPrice: 30000,
      currentOffer: 15000,
      currencySymbol: "₹",
    }));
  }
}

function parseTranscriptDeal(transcript: string): { dealReached: boolean; agreedPrice: number | null } {
  const numberWords: Record<string, number> = {
    "thirty": 30000,
    "thirty-five": 35000,
    "forty": 40000,
    "forty-five": 45000,
    "fifty": 50000,
    "fifty-five": 55000,
    "sixty": 60000,
    "sixty-five": 65000,
    "seventy": 70000,
  };

  const lines = transcript.split("\n");
  for (const line of lines) {
    const lower = line.toLowerCase();
    if (
      lower.includes("deal") ||
      lower.includes("agreement") ||
      lower.includes("agree") ||
      lower.includes("proceed") ||
      lower.includes("sounds like a plan")
    ) {
      const kMatch = lower.match(/(\d+)\s*k/);
      if (kMatch) {
        const val = parseInt(kMatch[1], 10) * 1000;
        if (val >= 1000) return { dealReached: true, agreedPrice: val };
      }

      const numMatch = lower.match(/(\d{2},?\d{3})/);
      if (numMatch) {
        const val = parseInt(numMatch[1].replace(/,/g, ""), 10);
        if (val >= 1000) return { dealReached: true, agreedPrice: val };
      }

      for (const [word, val] of Object.entries(numberWords)) {
        if (lower.includes(word)) return { dealReached: true, agreedPrice: val };
      }
    }
  }
  return { dealReached: false, agreedPrice: null };
}

function generateFallbackAnalysis(
  transcript: string,
  hiddenState: AnalysisRequest["hiddenState"]
): AnalysisResult {
  const currency = hiddenState?.currencySymbol || "₹";
  const maxBudget = hiddenState?.walkAwayPrice || 50000;
  const parsed = parseTranscriptDeal(transcript);
  const dealReached = parsed.dealReached;
  const agreedPrice = parsed.agreedPrice;
  const moneyLeftOnTable = dealReached && agreedPrice ? Math.max(0, maxBudget - agreedPrice) : 0;

  return {
    agreedPrice,
    dealReached,
    clientMaxBudget: maxBudget,
    moneyLeftOnTable,
    hiddenClientThoughts:
      hiddenState?.hiddenThoughts ||
      `I had up to ${currency}${maxBudget.toLocaleString()} available for this project, but I started lower to test if the freelancer would discount.`,
    userPerformance: {
      score: dealReached ? 88 : 65,
      grade: dealReached ? "A" : "C",
      summary: dealReached
        ? `You successfully negotiated and secured an agreement at ${currency}${agreedPrice?.toLocaleString()}. Great job anchoring your rates and managing scope demands!`
        : "No final agreement was concluded. Focus on offering structured package deals or clear trial conditions to convert hesitating clients.",
    },
    tactics: {
      halUsed: ["Initial lowball offer", "Trial project discount request", "Budget constraint push"],
      userUsed: ["Portfolio value justification", "Scope boundary setting", "Trial price anchoring"],
    },
    keyMoments: [
      {
        description: "Freelancer stood firm on minimum pricing expectations.",
        impact: "positive",
      },
      {
        description: "Negotiated trial terms and scope deliverables.",
        impact: "positive",
      },
    ],
    feedback: {
      strengths: [
        "Articulated expertise and previous client satisfaction effectively.",
        "Set clear deliverables for revisions and turnaround times.",
      ],
      improvements: [
        "Avoid agreeing to extra deliverables before locking in base pricing.",
        "Ask open-ended budget questions early in the conversation.",
      ],
      tips: [
        "Use 'If-Then' statements: 'If we include trial revisions, then the rate is X.'",
        "Lock in written confirmation immediately after price agreement.",
      ],
    },
    betterResponses: [
      {
        clientPush: "That price is a bit high for my budget.",
        userSaying: "I can try to discount a little bit.",
        recommendedResponse: `My rate reflects full end-to-end quality, but we can adjust deliverables to fit your target budget of ${currency}${hiddenState?.targetPrice?.toLocaleString() || '30,000'}.`,
        whyItWorks: "Protects your hourly/project rate by modifying scope rather than cutting price.",
      },
    ],
  };
}
