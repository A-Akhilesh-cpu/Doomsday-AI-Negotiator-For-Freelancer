"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import GradientText from "@/components/GradientText";
import Plasma from "@/components/Plasma";

export interface HistoryItem {
  id: string;
  timestamp: number;
  clientTitle: string;
  serviceCategory: string;
  finalDeal: number | null;
  score: number;
  grade: string;
  moneyLeftOnTable: number;
  currencySymbol: string;
}

const PRESET_BRIEFS = [
  {
    title: "20 Instagram Reels (Video Editing)",
    brief: "Need 20 Instagram reels every month. Budget ₹8,000. Unlimited revisions. Delivery in 24 hours.",
    category: "Video Editing",
    desiredPrice: 18000,
    minPrice: 12000,
    currency: "₹",
  },
  {
    title: "SaaS Landing Page (Web Dev)",
    brief: "Looking for a high-converting Next.js landing page for a tech startup. Need full design + code. Budget $400. Want it live in 3 days with payment after deployment.",
    category: "Web Development",
    desiredPrice: 1200,
    minPrice: 800,
    currency: "$",
  },
  {
    title: "Brand Identity & Logo (Graphic Design)",
    brief: "Need a complete logo redesign and brand color palette for a boutique fitness studio. Budget ₹5,000. Need 5 initial concepts and unlimited tweaks.",
    category: "Graphic Design",
    desiredPrice: 15000,
    minPrice: 9000,
    currency: "₹",
  },
];

export default function Home() {
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [showWizard, setShowWizard] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // Form State
  const [clientBrief, setClientBrief] = useState(PRESET_BRIEFS[0].brief);
  const [serviceCategory, setServiceCategory] = useState("Video Editing");
  const [experience, setExperience] = useState<"Beginner" | "Intermediate" | "Expert">("Intermediate");
  const [currencySymbol, setCurrencySymbol] = useState("₹");
  const [desiredPrice, setDesiredPrice] = useState<number>(18000);
  const [minPrice, setMinPrice] = useState<number>(12000);

  // History State
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("doomsday-history");
    if (stored) {
      try {
        setHistory(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse history:", e);
      }
    }
  }, []);

  const selectPreset = (preset: typeof PRESET_BRIEFS[0]) => {
    setClientBrief(preset.brief);
    setServiceCategory(preset.category);
    setDesiredPrice(preset.desiredPrice);
    setMinPrice(preset.minPrice);
    setCurrencySymbol(preset.currency);
  };

  const handleStartSimulation = async () => {
    if (!clientBrief.trim()) return;
    setIsCreating(true);

    const payload = {
      clientBrief,
      serviceCategory,
      experience,
      desiredPrice: Number(desiredPrice) || 10000,
      minPrice: Number(minPrice) || 7000,
      currencySymbol,
    };

    try {
      const response = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.id) {
        localStorage.setItem(`doomsday-config-${data.id}`, JSON.stringify({
          ...payload,
          openingOffer: data.persona?.openingOffer,
          targetPrice: data.persona?.idealBudget || Math.round(Number(desiredPrice) * 0.75),
          walkAwayPrice: data.persona?.walkAwayPoint || data.persona?.hiddenBudget || Math.round(Number(desiredPrice) * 1.2),
          hiddenThoughts: data.persona?.hiddenThoughts,
          persona: data.persona,
        }));
        router.push(`/session/${data.id}`);
      }
    } catch (error) {
      console.error("Failed to start simulation session:", error);
      setIsCreating(false);
    }
  };

  // Stats calculation
  const avgScore = history.length > 0
    ? Math.round(history.reduce((acc, item) => acc + item.score, 0) / history.length)
    : 0;
  const totalMoneyLeft = history.reduce((acc, item) => acc + (item.moneyLeftOnTable || 0), 0);

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white selection:bg-orange-500 selection:text-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-3 bg-neutral-900/90 backdrop-blur-md rounded-full px-4 py-2 border border-white/10 hover:border-orange-500/50 transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center font-black text-xs text-black">
              D
            </div>
            <span className="font-extrabold tracking-wider text-sm bg-clip-text text-transparent bg-gradient-to-r from-white to-neutral-400">
              DOOMSDAY
            </span>
          </a>

          <div className="flex items-center gap-2 bg-neutral-900/80 backdrop-blur-md rounded-full px-2 py-1 border border-white/10">
            <button
              onClick={() => setShowHistory(true)}
              className="px-4 py-1.5 rounded-full text-xs font-semibold text-neutral-300 hover:text-white hover:bg-white/10 transition-all flex items-center gap-1.5"
            >
              <span>📊 History</span>
              {history.length > 0 && (
                <span className="bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                  {history.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setShowWizard(true)}
              className="px-4 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white transition-all shadow-lg shadow-orange-500/20"
            >
              Start Simulation
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative">
        <div style={{ width: "100%", height: "100vh", position: "relative" }}>
          <Plasma
            color="#ff6b35"
            speed={0.6}
            direction="forward"
            scale={1.1}
            opacity={0.85}
            mouseInteractive={true}
          />
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent pointer-events-none" />
        </div>

        <div className="absolute inset-0 flex items-center pt-16 px-6">
          <div className="max-w-6xl mx-auto w-full relative z-10">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/20 text-orange-400 px-3 py-1 rounded-full text-xs font-medium mb-6">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                AI Freelancer Client Negotiation Simulator
              </div>

              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6">
                Practice Client Negotiations{" "}
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-orange-400 via-amber-400 to-red-500">
                  Before You Lose Real Money.
                </span>
              </h1>

              <p className="text-lg md:text-xl text-neutral-300 mb-8 leading-relaxed max-w-2xl font-normal">
                Upload your client&apos;s requirements, negotiate with an AI version of that client, and learn exactly how much money you left on the table.
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={() => setShowWizard(true)}
                  className="px-8 py-4 rounded-xl font-bold bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 hover:from-orange-500 hover:to-amber-500 text-white text-lg shadow-xl shadow-orange-500/25 transition-all transform hover:-translate-y-0.5"
                >
                  Start Simulation →
                </button>
                <button
                  onClick={() => {
                    document.getElementById("features")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-6 py-4 rounded-xl font-semibold bg-neutral-900/80 hover:bg-neutral-800 border border-white/10 text-neutral-300 hover:text-white transition-all"
                >
                  Learn How It Works
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview */}
      <section id="features" className="py-24 px-6 border-t border-white/5 bg-[#0a0a0a]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Stop Underpricing Your Work & Agreeing to Bad Scope
            </h2>
            <p className="text-neutral-400">
              Doomsday turns real client messages into realistic AI negotiators that exploit your hesitation, push for free revisions, and force you to defend your pricing.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-neutral-900/50 border border-white/10 p-8 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-orange-500/10 text-orange-400 flex items-center justify-center font-bold text-xl mb-6">
                1
              </div>
              <h3 className="text-xl font-bold mb-3">Paste Raw Client Briefs</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Paste WhatsApp messages, client emails, or job briefs. Our AI automatically extracts scope expectations, budget traps, and urgency signals.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-white/10 p-8 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold text-xl mb-6">
                2
              </div>
              <h3 className="text-xl font-bold mb-3">Voice Negotiation Session</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Face a simulated AI client in real-time voice chat. The client pushes for discounts, unlimited revisions, quick turnarounds, and free trial work.
              </p>
            </div>

            <div className="bg-neutral-900/50 border border-white/10 p-8 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center font-bold text-xl mb-6">
                3
              </div>
              <h3 className="text-xl font-bold mb-3">Hidden Budget & Deal Reveal</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Uncover the client&apos;s true max budget, money left on the table, negotiation grade, mistakes made, and the exact response scripts you should have used.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SETUP WIZARD MODAL */}
      {showWizard && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/15 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between bg-neutral-950/50">
              <div>
                <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">
                  Step {step} of 2
                </span>
                <h3 className="text-xl font-bold">
                  {step === 1 ? "Paste Client Requirements" : "Set Your Freelancer Context"}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowWizard(false);
                  setStep(1);
                }}
                className="w-8 h-8 rounded-full bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              {step === 1 ? (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-neutral-300 mb-2">
                      Client Brief / Message (WhatsApp, Email, Discord, Brief)
                    </label>
                    <textarea
                      rows={5}
                      value={clientBrief}
                      onChange={(e) => setClientBrief(e.target.value)}
                      placeholder="e.g. Need 20 Instagram reels every month. Budget ₹8,000. Unlimited revisions. Delivery in 24 hours."
                      className="w-full bg-neutral-950 border border-white/10 rounded-xl p-4 text-white placeholder-neutral-500 focus:outline-none focus:border-orange-500 transition-colors text-sm leading-relaxed"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                      Or pick a sample client message:
                    </span>
                    <div className="grid gap-2">
                      {PRESET_BRIEFS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => selectPreset(preset)}
                          className="text-left bg-neutral-950/60 hover:bg-neutral-800 border border-white/5 hover:border-orange-500/40 p-3 rounded-xl transition-all"
                        >
                          <div className="flex items-center justify-between text-xs font-bold text-orange-400 mb-1">
                            <span>{preset.title}</span>
                            <span>{preset.currency}{preset.desiredPrice.toLocaleString()} Target</span>
                          </div>
                          <p className="text-xs text-neutral-300 line-clamp-1">
                            {preset.brief}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-2">
                        Service Category
                      </label>
                      <select
                        value={serviceCategory}
                        onChange={(e) => setServiceCategory(e.target.value)}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-orange-500"
                      >
                        <option value="Video Editing">Video Editing</option>
                        <option value="Graphic Design">Graphic Design</option>
                        <option value="Web Development">Web Development</option>
                        <option value="UI/UX">UI/UX Design</option>
                        <option value="Copywriting">Copywriting</option>
                        <option value="Photography">Photography</option>
                        <option value="Marketing">Marketing</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-2">
                        Your Experience
                      </label>
                      <select
                        value={experience}
                        onChange={(e) => setExperience(e.target.value as any)}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-orange-500"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Expert">Expert</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-300 mb-2">
                      Currency Symbol
                    </label>
                    <div className="flex gap-3">
                      {["₹", "$", "€", "£"].map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => setCurrencySymbol(curr)}
                          className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${
                            currencySymbol === curr
                              ? "bg-orange-500/20 border-orange-500 text-orange-400"
                              : "bg-neutral-950 border-white/10 text-neutral-400 hover:text-white"
                          }`}
                        >
                          {curr}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-2">
                        Desired Target Price ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        value={desiredPrice}
                        onChange={(e) => setDesiredPrice(Number(e.target.value))}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-orange-500"
                      />
                      <span className="text-[11px] text-neutral-500 mt-1 block">
                        Ideal rate you want to charge
                      </span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-300 mb-2">
                        Minimum Acceptable Price ({currencySymbol})
                      </label>
                      <input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(Number(e.target.value))}
                        className="w-full bg-neutral-950 border border-white/10 rounded-xl p-3 text-white text-sm focus:outline-none focus:border-orange-500"
                      />
                      <span className="text-[11px] text-neutral-500 mt-1 block">
                        Absolute walkaway floor
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-8 py-5 border-t border-white/10 bg-neutral-950/50 flex items-center justify-between">
              {step === 2 ? (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white"
                >
                  ← Back to Brief
                </button>
              ) : (
                <span className="text-xs text-neutral-500">
                  AI will analyze the brief automatically
                </span>
              )}

              {step === 1 ? (
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!clientBrief.trim()}
                  className="px-6 py-2.5 rounded-xl font-bold bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white text-sm transition-all"
                >
                  Next: Your Context →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartSimulation}
                  disabled={isCreating}
                  className="px-8 py-3 rounded-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm shadow-lg shadow-orange-500/20 disabled:opacity-50 transition-all"
                >
                  {isCreating ? "Generating Client..." : "Launch Voice Simulation 🔥"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* HISTORY MODAL */}
      {showHistory && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/15 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-white/10 flex items-center justify-between bg-neutral-950/50">
              <div>
                <h3 className="text-xl font-bold">Negotiation Simulation History</h3>
                <p className="text-xs text-neutral-400">Track your performance over time</p>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="w-8 h-8 rounded-full bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-8 max-h-[70vh] overflow-y-auto space-y-6">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-neutral-950 p-4 rounded-xl border border-white/5">
                  <span className="text-xs text-neutral-400 font-medium">Total Simulations</span>
                  <p className="text-2xl font-bold text-white mt-1">{history.length}</p>
                </div>
                <div className="bg-neutral-950 p-4 rounded-xl border border-white/5">
                  <span className="text-xs text-neutral-400 font-medium">Average Deal Score</span>
                  <p className="text-2xl font-bold text-orange-400 mt-1">{avgScore}/100</p>
                </div>
                <div className="bg-neutral-950 p-4 rounded-xl border border-white/5">
                  <span className="text-xs text-neutral-400 font-medium">Total Money Left</span>
                  <p className="text-2xl font-bold text-red-400 mt-1">₹{totalMoneyLeft.toLocaleString()}</p>
                </div>
              </div>

              {/* History List */}
              {history.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-white/10 rounded-2xl">
                  <p className="text-neutral-400 text-sm">No simulations completed yet.</p>
                  <button
                    onClick={() => {
                      setShowHistory(false);
                      setShowWizard(true);
                    }}
                    className="mt-4 px-4 py-2 bg-orange-600 text-white font-bold rounded-xl text-xs"
                  >
                    Start First Simulation
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => router.push(`/reveal/${item.id}`)}
                      className="bg-neutral-950 hover:bg-neutral-800/60 border border-white/5 hover:border-orange-500/40 p-4 rounded-xl transition-all cursor-pointer flex items-center justify-between"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md">
                            {item.serviceCategory}
                          </span>
                          <span className="text-xs text-neutral-500">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm">{item.clientTitle}</h4>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <span className="text-xs text-neutral-400">Money Left</span>
                          <p className="text-sm font-bold text-red-400">
                            {item.currencySymbol}{item.moneyLeftOnTable?.toLocaleString() || 0}
                          </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 font-extrabold flex items-center justify-center text-sm">
                          {item.grade}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
