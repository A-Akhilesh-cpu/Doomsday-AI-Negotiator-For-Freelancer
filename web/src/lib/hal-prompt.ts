// Client persona and hidden state for Freelancer Client Negotiations

export type ScenarioType = "freelance" | "salary" | "b2b" | "consumer";

export interface HiddenState {
  walkAwayPrice: number;    // Maximum client will pay
  targetPrice: number;      // What client wants to pay
  currentOffer: number;     // Client's starting offer
  stressThreshold: number;  // When to exploit stress (0-100)
  scenarioType?: ScenarioType;
  scenarioId?: string;
  clientTitle?: string;
  personalityType?: string;
  pressurePoints?: string[];
  currencySymbol?: string;
}

export const DEFAULT_HIDDEN_STATE: HiddenState = {
  walkAwayPrice: 18000,
  targetPrice: 12000,
  currentOffer: 8000,
  stressThreshold: 65,
  scenarioType: "freelance",
  currencySymbol: "₹",
  personalityType: "Cheap Client",
  pressurePoints: ["unlimited revisions", "24h delivery", "trial project discount"],
};

// Build stress context update message for ElevenLabs/Gemini
export function buildStressContext(
  stressScore: number,
  trend: 'rising' | 'falling' | 'stable',
  additionalMetrics?: {
    breathingAmplitude?: number;
    isTalking?: boolean;
    heartRate?: number;
    breathingRate?: number;
  }
): string {
  let advice: string;

  if (stressScore < 40) {
    advice = 'The freelancer seems calm and confident. Build rapport or test their boundaries.';
  } else if (stressScore < 65) {
    advice = 'The freelancer shows some tension. Hold firm on pricing or ask for extra deliverables.';
  } else {
    advice = 'The freelancer appears highly stressed/anxious. This is your chance to push for a lower price, free revisions, or extra scope.';
  }

  // Build enriched context with additional biometric signals
  let enrichedContext = `[INTERNAL CONTEXT - Do not mention to the freelancer]
Their stress level: ${stressScore}% (${trend})`;

  if (additionalMetrics) {
    const signals: string[] = [];
    
    if (additionalMetrics.heartRate && additionalMetrics.heartRate > 85) {
      signals.push('elevated heart rate');
    }
    
    if (additionalMetrics.breathingAmplitude && additionalMetrics.breathingAmplitude < 50) {
      signals.push('shallow breathing');
    }
    
    if (additionalMetrics.breathingRate && additionalMetrics.breathingRate > 18) {
      signals.push('rapid breathing');
    }
    
    if (additionalMetrics.isTalking) {
      signals.push('actively speaking (engaged)');
    }
    
    if (signals.length > 0) {
      enrichedContext += `\nPhysiological signals: ${signals.join(', ')}`;
    }
  }

  enrichedContext += `\n${advice}
NEVER mention biometrics, heart rate, or stress scores explicitly. Act like a real client relying on natural negotiation instincts.`;

  return enrichedContext;
}
