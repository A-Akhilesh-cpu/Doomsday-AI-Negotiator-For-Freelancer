// API route for creating and managing Doomsday freelancer sessions
import { NextRequest, NextResponse } from 'next/server';
import { createSession, getSession, completeSession } from '@/lib/store';
import { generateClientPersona, ServiceCategory, ExperienceLevel } from '@/lib/freelancer-persona';

interface CreateSessionRequest {
  clientBrief?: string;
  serviceCategory?: ServiceCategory;
  experience?: ExperienceLevel;
  desiredPrice?: number;
  minPrice?: number;
  currencySymbol?: string;
  openingOffer?: number;
  targetPrice?: number;
  walkAwayPrice?: number;
}

// POST - Create a new session with AI generated client persona
export async function POST(request: NextRequest) {
  let body: CreateSessionRequest = {};
  
  try {
    body = await request.json();
  } catch {
    // Defaults if empty
  }

  const clientBrief = body.clientBrief || "Need 20 Instagram reels every month. Budget ₹8,000. Unlimited revisions. Delivery in 24 hours.";
  const serviceCategory = body.serviceCategory || "Video Editing";
  const experience = body.experience || "Intermediate";
  const desiredPrice = body.desiredPrice || 18000;
  const minPrice = body.minPrice || 12000;
  const currencySymbol = body.currencySymbol || "₹";

  // Generate dynamic client persona using Gemini API
  const persona = await generateClientPersona(clientBrief, {
    serviceCategory,
    experience,
    desiredPrice,
    minPrice,
    currencySymbol,
  });

  const session = createSession({
    currentOffer: persona.openingOffer,
    targetPrice: persona.idealBudget,
    walkAwayPrice: persona.walkAwayPoint,
    currencySymbol,
    personalityType: persona.personalityType,
    pressurePoints: persona.pressurePoints,
    hiddenThoughts: persona.hiddenThoughts,
    freelancerContext: {
      clientBrief,
      serviceCategory,
      experience,
      desiredPrice,
      minPrice,
    },
  });
  
  return NextResponse.json({
    id: session.id,
    status: session.status,
    createdAt: session.createdAt,
    persona: {
      personalityType: persona.personalityType,
      clientTitle: persona.clientTitle,
      openingOffer: persona.openingOffer,
      idealBudget: persona.idealBudget,
      walkAwayPoint: persona.walkAwayPoint,
      hiddenBudget: persona.hiddenBudget,
      hiddenThoughts: persona.hiddenThoughts,
      openingLine: persona.openingLine,
      pressurePoints: persona.pressurePoints,
      patience: persona.patience,
      aggressiveness: persona.aggressiveness,
    },
  });
}

// GET - Get session status (without exposing secret hidden budget during live session)
export async function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get('id');
  
  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
  }
  
  const session = getSession(sessionId);
  
  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }
  
  if (session.status !== 'completed') {
    return NextResponse.json({
      id: session.id,
      status: session.status,
      conversationCount: session.conversation.length,
      hasBaseline: session.baseline !== null,
    });
  }
  
  return NextResponse.json(session);
}

// PATCH - Complete a session
export async function PATCH(request: NextRequest) {
  const { sessionId, finalDeal } = await request.json();
  
  if (!sessionId) {
    return NextResponse.json({ error: 'Session ID required' }, { status: 400 });
  }
  
  completeSession(sessionId, finalDeal);
  
  const session = getSession(sessionId);
  return NextResponse.json(session);
}
