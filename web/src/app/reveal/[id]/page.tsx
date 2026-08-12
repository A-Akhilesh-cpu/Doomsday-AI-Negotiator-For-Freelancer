"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
} from "recharts";
import LightRays from "@/components/LightRays";

interface SessionData {
  hiddenState: {
    walkAwayPrice: number;
    targetPrice: number;
    currentOffer: number;
    currencySymbol?: string;
    personalityType?: string;
    hiddenThoughts?: string;
  };
  messages: Array<{
    role: "user" | "hal";
    content: string;
    timestamp: number;
  }>;
  stressHistory: number[];
  halContextLogs?: Array<{
    timestamp: number;
    stressScore: number;
    trend: string;
    contextSent: string;
    messageIndex: number;
  }>;
  tacticsUsed: Array<{
    timestamp: number;
    stressAtTime: number;
  }>;
}

interface BetterResponse {
  clientPush: string;
  userSaying: string;
  recommendedResponse: string;
  whyItWorks: string;
}

interface Analysis {
  agreedPrice: number | null;
  dealReached: boolean;
  userPerformance: {
    score: number;
    grade: string;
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
  betterResponses?: BetterResponse[];
  hiddenClientThoughts?: string;
  moneyLeftOnTable: number;
  clientMaxBudget?: number;
}

export default function RevealPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;

  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState<number | null>(null);
  const [revealStage, setRevealStage] = useState(0);
  const hasAnalyzedRef = useRef(false);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (hasAnalyzedRef.current) return;

    const stored =
      localStorage.getItem(`doomsday-session-${sessionId}`);

    if (stored) {
      const data = JSON.parse(stored) as SessionData;
      setSessionData(data);

      hasAnalyzedRef.current = true;
      runAnalysis(data);
    }
    setLoading(false);
  }, [sessionId]);

  async function runAnalysis(data: SessionData, isRetry = false) {
    setAnalyzing(true);
    setAnalysisError(null);
    setRetryCountdown(null);

    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: data.messages,
          hiddenState: data.hiddenState,
          stressHistory: data.stressHistory,
        }),
      });

      if (response.ok) {
        const result: Analysis = await response.json();
        setAnalysis(result);
        setAnalysisError(null);

        // Save to Doomsday history
        saveToHistory(data, result);
      } else if (response.status === 429) {
        const errorData = await response.json();
        const retryAfter = errorData.retryAfter || 30;

        setAnalysisError(`Rate limit reached. Auto-retrying in ${retryAfter}s...`);
        setRetryCountdown(retryAfter);

        const countdownInterval = setInterval(() => {
          setRetryCountdown((prev) => {
            if (prev === null || prev <= 1) {
              clearInterval(countdownInterval);
              return null;
            }
            return prev - 1;
          });
        }, 1000);

        retryTimeoutRef.current = setTimeout(() => {
          clearInterval(countdownInterval);
          runAnalysis(data, true);
        }, retryAfter * 1000);
      } else {
        console.error("Analysis failed:", await response.text());
        setAnalysisError("Analysis failed. Click to retry.");
      }
    } catch (error) {
      console.error("Analysis error:", error);
      setAnalysisError("Analysis error. Click to retry.");
    } finally {
      setAnalyzing(false);
    }
  }

  const saveToHistory = (data: SessionData, res: Analysis) => {
    try {
      const historyRaw = localStorage.getItem("doomsday-history");
      const historyList = historyRaw ? JSON.parse(historyRaw) : [];
      const currency = data.hiddenState?.currencySymbol || "₹";

      const newItem = {
        id: sessionId,
        timestamp: Date.now(),
        clientTitle: data.hiddenState?.personalityType || "Client Negotiation",
        serviceCategory: "Freelance Client",
        finalDeal: res.agreedPrice,
        score: res.userPerformance?.score || 70,
        grade: res.userPerformance?.grade || "B",
        moneyLeftOnTable: res.moneyLeftOnTable || 0,
        currencySymbol: currency,
      };

      const updatedHistory = [newItem, ...historyList.filter((h: any) => h.id !== sessionId)];
      localStorage.setItem("doomsday-history", JSON.stringify(updatedHistory));
    } catch (e) {
      console.error("Failed to save to history:", e);
    }
  };

  useEffect(() => {
    if (!sessionData) return;

    const timers = [
      setTimeout(() => setRevealStage(1), 300),
      setTimeout(() => setRevealStage(2), 1200),
      setTimeout(() => setRevealStage(3), 2400),
      setTimeout(() => setRevealStage(4), 3600),
      setTimeout(() => setRevealStage(5), 4800),
    ];

    return () => timers.forEach(clearTimeout);
  }, [sessionData]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
      </main>
    );
  }

  if (!sessionData) {
    return (
      <main className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-xl mb-4">Session not found</p>
          <button
            onClick={() => (window.location.href = "/")}
            className="text-neutral-400 hover:text-white transition-colors"
          >
            Start new simulation
          </button>
        </div>
      </main>
    );
  }

  const currency = sessionData.hiddenState?.currencySymbol || "₹";
  const finalDeal = analysis?.agreedPrice ?? null;
  const moneyLeft = analysis?.moneyLeftOnTable ?? 0;

  const chartData = sessionData.stressHistory.map((score, index) => ({
    time: index,
    stress: score,
  }));

  const gradeColors: Record<string, string> = {
    A: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
    "B+": "text-green-400 border-green-500/30 bg-green-500/10",
    B: "text-amber-400 border-amber-500/30 bg-amber-500/10",
    C: "text-orange-400 border-orange-500/30 bg-orange-500/10",
    D: "text-red-400 border-red-500/30 bg-red-500/10",
    F: "text-red-500 border-red-600/30 bg-red-600/10",
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white relative selection:bg-orange-500 selection:text-white">
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <LightRays
          raysOrigin="top-center"
          raysColor="#f97316"
          raysSpeed={0.5}
          lightSpread={0.4}
          rayLength={2}
          followMouse={false}
          mouseInfluence={0}
          noiseAmount={0}
          distortion={0}
          pulsating={false}
          fadeDistance={1}
          saturation={0.5}
        />
      </div>

      {/* Header */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-3 bg-neutral-900/90 backdrop-blur-md rounded-full px-4 py-2 border border-white/10 hover:border-orange-500/50 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center font-black text-xs text-black">
              D
            </div>
            <span className="font-extrabold tracking-wider text-xs bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">
              DOOMSDAY REPORT
            </span>
          </a>
          <button
            onClick={() => (window.location.href = "/")}
            className="bg-gradient-to-r from-orange-600 to-amber-600 text-white px-5 py-2 rounded-full text-xs font-bold hover:from-orange-500 hover:to-amber-500 transition-all shadow-lg shadow-orange-500/20"
          >
            Practice Next Client →
          </button>
        </div>
      </nav>

      <div className="pt-24 pb-20 px-6 relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Title */}
          <div
            className={`text-center transition-all duration-700 ${revealStage >= 1 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <span className="text-xs font-bold uppercase tracking-widest text-orange-400 bg-orange-500/10 px-3 py-1 rounded-full border border-orange-500/20">
              Negotiation Post-Mortem
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mt-3 mb-2">
              Client Deal Breakdown
            </h1>
            <p className="text-neutral-400 text-sm max-w-lg mx-auto">
              Analyzing how you defended your price, handled scope creep, and where you left money on the table.
            </p>
          </div>

          {/* Performance & Score Card */}
          {analysis && (
            <div
              className={`transition-all duration-700 ${revealStage >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className="bg-neutral-900/90 rounded-3xl p-8 border border-white/10 flex flex-col md:flex-row items-center gap-8 justify-between">
                <div className="flex items-center gap-6">
                  <div className={`w-24 h-24 rounded-2xl border flex items-center justify-center font-mono text-5xl font-black ${gradeColors[analysis.userPerformance.grade] || "text-white"}`}>
                    {analysis.userPerformance.grade}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-neutral-400 uppercase tracking-wider">
                      Negotiation Score
                    </div>
                    <div className="text-3xl font-extrabold font-mono text-white mt-0.5">
                      {analysis.userPerformance.score}<span className="text-lg text-neutral-500">/100</span>
                    </div>
                    <span className="text-xs text-orange-400 font-semibold mt-1 block">
                      {analysis.dealReached ? "Deal Closed" : "No Agreement Reached"}
                    </span>
                  </div>
                </div>

                <div className="max-w-md text-sm text-neutral-300 bg-neutral-950 p-4 rounded-2xl border border-white/5 leading-relaxed">
                  {analysis.userPerformance.summary}
                </div>
              </div>
            </div>
          )}

          {/* Financial Breakdown Cards */}
          <div
            className={`grid md:grid-cols-3 gap-4 transition-all duration-700 ${revealStage >= 2 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <div className="bg-neutral-900/80 p-6 rounded-2xl border border-white/10">
              <span className="text-xs font-semibold text-neutral-400">Client Max Budget</span>
              <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">
                {currency}{(sessionData.hiddenState?.walkAwayPrice || analysis?.clientMaxBudget || 0).toLocaleString()}
              </p>
              <span className="text-[11px] text-neutral-500 mt-1 block">The absolute ceiling client could pay</span>
            </div>

            <div className="bg-neutral-900/80 p-6 rounded-2xl border border-white/10">
              <span className="text-xs font-semibold text-neutral-400">Final Agreed Price</span>
              <p className="text-2xl font-bold font-mono text-amber-400 mt-1">
                {finalDeal !== null ? `${currency}${finalDeal.toLocaleString()}` : "No Deal"}
              </p>
              <span className="text-[11px] text-neutral-500 mt-1 block">Accepted rate from voice call</span>
            </div>

            <div className="bg-neutral-900/80 p-6 rounded-2xl border border-red-500/20 bg-red-500/5">
              <span className="text-xs font-semibold text-red-400">Money Left on the Table</span>
              <p className="text-3xl font-extrabold font-mono text-red-500 mt-1">
                {currency}{moneyLeft.toLocaleString()}
              </p>
              <span className="text-[11px] text-red-400/80 mt-1 block">Difference between max budget & agreed price</span>
            </div>
          </div>

          {/* Hidden Client Thoughts */}
          <div
            className={`transition-all duration-700 ${revealStage >= 3 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <div className="bg-gradient-to-br from-orange-950/40 to-neutral-900 rounded-3xl p-8 border border-orange-500/30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xl">
                  🧠
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Hidden Client Thoughts (Reveal)</h3>
                  <p className="text-xs text-orange-400 font-medium">Inside the AI Client&apos;s mind after the negotiation</p>
                </div>
              </div>

              <div className="bg-neutral-950 p-5 rounded-2xl border border-white/5 text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap italic">
                &ldquo;{analysis?.hiddenClientThoughts || sessionData.hiddenState?.hiddenThoughts || "I had a higher budget available, but I pushed early to test if the freelancer would discount or give away free revisions."}&rdquo;
              </div>
            </div>
          </div>

          {/* Recommended Responses (Better Responses) */}
          {analysis && analysis.betterResponses && analysis.betterResponses.length > 0 && (
            <div
              className={`transition-all duration-700 ${revealStage >= 4 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className="bg-neutral-900/90 rounded-3xl p-8 border border-white/10">
                <div className="mb-6">
                  <h3 className="text-xl font-bold">Recommended Responses (Key Moments)</h3>
                  <p className="text-xs text-neutral-400 mt-1">Exact verbatim scripts you should have used when challenged</p>
                </div>

                <div className="space-y-4">
                  {analysis.betterResponses.map((item, idx) => (
                    <div key={idx} className="bg-neutral-950 p-5 rounded-2xl border border-white/5 space-y-3">
                      <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                        <div>
                          <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider">Client Push</span>
                          <p className="text-sm font-semibold text-white mt-0.5">&ldquo;{item.clientPush}&rdquo;</p>
                        </div>
                        {item.userSaying && (
                          <div className="text-right">
                            <span className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">You Said</span>
                            <p className="text-xs text-neutral-400 mt-0.5">&ldquo;{item.userSaying}&rdquo;</p>
                          </div>
                        )}
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                          Ideal Script Response
                        </span>
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-emerald-300 text-sm font-medium leading-relaxed">
                          &ldquo;{item.recommendedResponse}&rdquo;
                        </div>
                      </div>

                      <p className="text-xs text-neutral-400 italic">
                        <span className="font-semibold text-neutral-300">Why it works:</span> {item.whyItWorks}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Strengths & Mistakes */}
          {analysis && (
            <div
              className={`grid md:grid-cols-2 gap-6 transition-all duration-700 ${revealStage >= 4 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className="bg-neutral-900/90 rounded-3xl p-6 border border-emerald-500/20">
                <h4 className="text-emerald-400 font-bold text-sm mb-4 flex items-center gap-2">
                  <span>✅</span> What You Did Well (Strengths)
                </h4>
                <ul className="space-y-2.5">
                  {analysis.feedback.strengths.map((str, i) => (
                    <li key={i} className="text-xs text-neutral-300 flex items-start gap-2">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-neutral-900/90 rounded-3xl p-6 border border-red-500/20">
                <h4 className="text-red-400 font-bold text-sm mb-4 flex items-center gap-2">
                  <span>⚠️</span> Mistakes Made (Areas to Improve)
                </h4>
                <ul className="space-y-2.5">
                  {analysis.feedback.improvements.map((imp, i) => (
                    <li key={i} className="text-xs text-neutral-300 flex items-start gap-2">
                      <span className="text-red-400 font-bold">•</span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Stress Timeline */}
          {chartData.length > 0 && (
            <div
              className={`transition-all duration-700 ${revealStage >= 5 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
            >
              <div className="bg-neutral-900/90 rounded-3xl p-8 border border-white/10">
                <h3 className="text-lg font-bold mb-4">Physiological Stress Timeline</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <ComposedChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                    <XAxis dataKey="time" stroke="#525252" tick={false} />
                    <YAxis stroke="#525252" domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#171717",
                        border: "1px solid #262626",
                        borderRadius: "12px",
                      }}
                      labelStyle={{ color: "#F5F5F5" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="stress"
                      fill="#f97316"
                      fillOpacity={0.2}
                      stroke="#f97316"
                      strokeWidth={2}
                      name="Stress %"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Full Conversation Transcript */}
          <div
            className={`transition-all duration-700 ${revealStage >= 5 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}`}
          >
            <div className="bg-neutral-900/90 rounded-3xl p-8 border border-white/10">
              <h3 className="text-lg font-bold mb-4">Full Call Transcript</h3>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {sessionData.messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-3 text-xs leading-relaxed ${
                        message.role === "user"
                          ? "bg-orange-600 text-white rounded-2xl rounded-br-none font-medium"
                          : "bg-neutral-950 text-neutral-300 rounded-2xl rounded-bl-none border border-white/10"
                      }`}
                    >
                      <span className="font-bold opacity-75 block text-[10px] uppercase mb-1">
                        {message.role === "user" ? "Freelancer (You)" : "Client"}
                      </span>
                      {message.content}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
