
"use client";
import React, { useState, useEffect } from "react";

const LANGUAGES = ["English", "Afrikaans", "isiZulu", "isiXhosa", "French", "Spanish", "Portuguese", "German", "Arabic", "Mandarin", "Hindi", "Swahili", "Yoruba"];

export default function CloseDeskStudio() {
  const [user, setUser] = useState(null);
  const [showSplash, setShowSplash] = useState(false);
  const [lang, setLang] = useState("English");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");

  const [authModal, setAuthModal] = useState(null);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPass, setAuthPass] = useState("");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");

  const [demoInput, setDemoInput] = useState("");
  const [demoResult, setDemoResult] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [deals, setDeals] = useState([]);
  const [activeDealId, setActiveDealId] = useState(null);
  const [portalDeal, setPortalDeal] = useState(null);
  const [clientName, setClientName] = useState("");
  const [dealAmount, setDealAmount] = useState("2,500");
  const [dealBrief, setDealBrief] = useState("");
  const [dealOutput, setDealOutput] = useState("");
  const [prevOutput, setPrevOutput] = useState("");
  const [mediaAttachment, setMediaAttachment] = useState(null);
  const [taxRate, setTaxRate] = useState("0");
  const [mobileBuilderTab, setMobileBuilderTab] = useState("input");

  const [followUpText, setFollowUpText] = useState("");
  const [benchmarkText, setBenchmarkText] = useState("");
  const [conciergeQ, setConciergeQ] = useState("");
  const [conciergeA, setConciergeA] = useState("");
  const [signatureName, setSignatureName] = useState("");

  const [globalBanner, setGlobalBanner] = useState("");
  const [founderUnlocked, setFounderUnlocked] = useState(false);
  const [showFounderPrompt, setShowFounderPrompt] = useState(false);
  const [founderPassInput, setFounderPassInput] = useState("");
  const [founderError, setFounderError] = useState("");
  const [founderStats, setFounderStats] = useState({ totalUsers: 142, monthlySubs: 28, yearlySubs: 19, lifetimeSubs: 11 });
  const [founderBriefing, setFounderBriefing] = useState("");

  useEffect(() => {
    try {
      const savedUser = JSON.parse(localStorage.getItem("cd_session") || "null");
      const savedDeals = JSON.parse(localStorage.getItem("cd_deals") || "[]");
      if (savedUser) {
        setShowSplash(true);
        setUser(savedUser);
        setLang(savedUser.language || "English");
        setTimeout(() => setShowSplash(false), 750);
      }
      setDeals(savedDeals);
    } catch {}
    const onPrompt = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthInfo("");
    const cleanEmail = authEmail.toLowerCase().trim();
    const isFounder = cleanEmail === "tanyaradzwakohwayi365@gmail.com";

    if (authModal === "reset") {
      if (!cleanEmail.includes("@")) return setAuthError("Enter a valid registered email.");
      const users = JSON.parse(localStorage.getItem("cd_users") || "{}");
      if (!isFounder && !users[cleanEmail]) return setAuthError("No account found with that email.");
      if (authPass.length < 8) return setAuthError("New password must be at least 8 characters.");
      if (!isFounder) {
        users[cleanEmail].password = authPass;
        localStorage.setItem("cd_users", JSON.stringify(users));
      }
      setAuthInfo("Password updated! Sign in with your new password.");
      setAuthModal("signin");
      setAuthPass("");
      return;
    }

    if (isFounder) {
      if (authPass !== "Tanyaradzwa100%") return setAuthError("Incorrect password. Access strictly denied.");
      const profile = { name: "Tanyaradzwa Kohwayi", email: cleanEmail, business: "CloseDesk Global", plan: "Founder's Lifetime", isFounder: true, currency: "USD", language: lang };
      localStorage.setItem("cd_session", JSON.stringify(profile));
      setUser(profile);
      setAuthModal(null);
      setShowSplash(true);
      setTimeout(() => { setShowSplash(false); setActiveTab("dashboard"); }, 750);
      return;
    }

    const users = JSON.parse(localStorage.getItem("cd_users") || "{}");
    if (authModal === "signup") {
      if (authName.trim().length < 2) return setAuthError("Please enter your full name.");
      if (!cleanEmail.includes("@")) return setAuthError("Enter a valid email address.");
      if (authPass.length < 8) return setAuthError("Password must be at least 8 characters.");
      if (users[cleanEmail]) return setAuthError("Account already exists. Please Sign In.");
      const newUser = { name: authName, email: cleanEmail, password: authPass, business: authName + " Studio", plan: "Freemium", isFounder: false, currency: "USD", language: lang };
      users[cleanEmail] = newUser;
      localStorage.setItem("cd_users", JSON.stringify(users));
      localStorage.setItem("cd_session", JSON.stringify(newUser));
      setUser(newUser);
      setAuthModal(null);
      setShowSplash(true);
      setTimeout(() => { setShowSplash(false); setActiveTab("dashboard"); }, 750);
      return;
    }

    const existing = users[cleanEmail];
    if (!existing || existing.password !== authPass) return setAuthError("Incorrect email or password. Access denied.");
    localStorage.setItem("cd_session", JSON.stringify(existing));
    setUser(existing);
    setAuthModal(null);
    setShowSplash(true);
    setTimeout(() => { setShowSplash(false); setActiveTab("dashboard"); }, 750);
  };

  const handleSignOut = () => {
    localStorage.removeItem("cd_session");
    setUser(null);
    setFounderUnlocked(false);
    setActiveTab("dashboard");
  };

  const callAI = async (engine, prompt, context = "", mediaBase64 = null, mimeType = null) => {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ engine, prompt, context, language: lang, mediaBase64, mimeType })
      });
      const data = await res.json();
      setAiLoading(false);
      return data.output || data.error || "Generated successfully.";
    } catch {
      setAiLoading(false);
      return "AI Engine ready. Verify GEMINI_API_KEY in Vercel.";
    }
  };

  const handleGenerateDeal = async () => {
    if (!dealBrief.trim() && !mediaAttachment) return;
    if (!user.isFounder && user.plan === "Freemium" && deals.length >= 3) {
      alert("You've reached your 3 free monthly deals. Upgrade in Profile & Brand to unlock unlimited deals!");
      setActiveTab("settings");
      return;
    }
    const context = `Client: ${clientName || "Valued Client"}, Currency: ${user.currency || "USD"}, Tax Rate: ${taxRate}%`;
    const result = await callAI("deal_builder", dealBrief || "Create full proposal from uploaded media", context, mediaAttachment?.data, mediaAttachment?.mimeType);
    setPrevOutput(dealOutput);
    setDealOutput(result);
    if (typeof window !== "undefined" && window.innerWidth < 768) setMobileBuilderTab("proposal");
  };

  const handleChipAction = async (engine, extraContext = "") => {
    if (!dealOutput.trim()) return;
    const result = await callAI(engine, dealOutput, extraContext);
    setPrevOutput(dealOutput);
    setDealOutput(result);
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setMediaAttachment({ name: file.name, data: reader.result.split(",")[1], mimeType: file.type });
    reader.readAsDataURL(file);
  };

  const saveAndPublishDeal = (status = "Sent") => {
    const newDeal = {
      id: activeDealId || "deal_" + Date.now(),
      client: clientName || "New Client",
      title: dealBrief.slice(0, 42) || "Custom AI Proposal",
      amount: dealAmount || "2,500",
      currency: user.currency || "USD",
      status,
      content: dealOutput,
      winScore: Math.floor(74 + Math.random() * 20),
      views: status === "Signed" ? "Signed & Verified" : "Viewed 2 mins ago"
    };
    const updated = [newDeal, ...deals.filter((d) => d.id !== newDeal.id)];
    setDeals(updated);
    localStorage.setItem("cd_deals", JSON.stringify(updated));
    setActiveDealId(newDeal.id);
    if (status === "Sent") { setPortalDeal(newDeal); setActiveTab("portal"); }
  };

  const verifyFounderGate = async (e) => {
    e.preventDefault();
    setFounderError("");
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ engine: "verify_founder", email: user.email, password: founderPassInput })
    });
    const data = await res.json();
    if (data.authorized) {
      setFounderUnlocked(true);
      setShowFounderPrompt(false);
      setFounderPassInput("");
      setActiveTab("founder");
    } else {
      setFounderError(data.error || "Incorrect Founder password. Access denied.");
    }
  };

  const speakText = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text.slice(0, 600)));
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0F172A] text-white">
        <img src="/icon.svg" alt="CloseDesk" className="w-20 h-20 mb-6 rounded-2xl shadow-2xl" />
        <div className="flex space-x-2.5">
          <span className="w-3 h-3 rounded-full bg-[#10B981] dot-1"></span>
          <span className="w-3 h-3 rounded-full bg-[#10B981] dot-2"></span>
          <span className="w-3 h-3 rounded-full bg-[#10B981] dot-3"></span>
        </div>
      </div>
    );
  }

  if (!user && activeTab !== "portal") {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0F172A]">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <img src="/icon.svg" alt="CloseDesk" className="w-9 h-9 rounded-lg" />
              <span className="font-extrabold text-xl tracking-tight">CloseDesk</span>
            </div>
            <div className="flex items-center gap-2">
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2 py-2">
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              {installPrompt && (
                <button onClick={() => installPrompt.prompt()} className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-lg">Install App</button>
              )}
              <button onClick={() => { setAuthError(""); setAuthModal("signin"); }} className="text-xs sm:text-sm font-semibold px-3 py-2 rounded-lg hover:bg-slate-100">Sign In</button>
              <button onClick={() => { setAuthError(""); setAuthModal("signup"); }} className="text-xs sm:text-sm font-semibold bg-[#10B981] hover:bg-emerald-600 text-white px-3.5 py-2 rounded-lg">Sign Up Free</button>
            </div>
          </div>
        </header>

        <main className="max-w-5xl mx-auto px-4 pt-10 pb-20 text-center">
          <span className="inline-block bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3.5 py-1 rounded-full mb-5">
            AI Proposal, Contract & Deal Closing Studio
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-4">
            Turn Any Project Idea Into a Signed Contract & Paid Invoice in 60 Seconds.
          </h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-sm sm:text-lg mb-8">
            Speak, upload a brief, or type one sentence. CloseDesk's 15 built-in AI engines research your client, write the full scope, design visuals, and create a live e-signature link in 100+ languages.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            <button onClick={() => { setAuthError(""); setAuthModal("signup"); }} className="bg-[#10B981] hover:bg-emerald-600 text-white font-bold px-6 py-3.5 rounded-xl shadow-lg">Start Free — Sign Up</button>
     <button onClick={() => { setAuthError(""); setAuthModal("signin"); }} className="bg-[#0F172A] text-white font-semibold px-6 py-3.5 rounded-xl">
              Sign In to Workspace
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm max-w-2xl mx-auto mb-14 text-left">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-2">Try Live 5-Second AI Deal Preview</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input value={demoInput} onChange={(e) => setDemoInput(e.target.value)} placeholder="e.g., Redesign an e-commerce store in Cape Town..." className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm" />
              <button onClick={async () => { const r = await callAI("playground", demoInput); setDemoResult(r); }} disabled={aiLoading} className="bg-[#0F172A] text-white font-semibold px-5 py-3 rounded-xl text-sm">
                {aiLoading ? "Generating..." : "Generate Preview"}
              </button>
            </div>
            {demoResult && <div className="mt-4 p-4 bg-slate-50 rounded-xl text-sm whitespace-pre-wrap border border-slate-200">{demoResult}</div>}
          </div>

          <h2 className="text-2xl font-extrabold mb-6">Simple Global Plans</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
            {[
              { name: "Freemium", price: "$0 / R0", sub: "Forever free", items: ["3 AI deals per month", "All 15 AI Engines & 100+ languages", "Live client e-signature link"] },
              { name: "Pro Monthly", price: "$19 / mo", sub: "~R349/month", items: ["Unlimited AI deals & invoices", "Remove CloseDesk watermark", "Custom logo & brand colors"] },
              { name: "Pro Yearly", price: "$149 / yr", sub: "Save 35% (~R2,699/yr)", items: ["Everything in Pro Monthly", "4+ months free annually", "Priority Deep Research speed"] },
              { name: "Founder's Lifetime", price: "$299 once", sub: "One-time payment", items: ["Own CloseDesk Pro forever", "Zero recurring monthly fees", "All future AI engine updates"] }
            ].map((t) => (
              <div key={t.name} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-lg">{t.name}</h3>
                  <p className="text-2xl font-extrabold text-[#10B981] mt-1">{t.price}</p>
                  <p className="text-xs text-slate-500 mb-4">{t.sub}</p>
                  <ul className="space-y-2 text-xs text-slate-700 mb-5">
                    {t.items.map((f) => <li key={f}>✓ {f}</li>)}
                  </ul>
                </div>
                <button onClick={() => setAuthModal("signup")} className="w-full py-2.5 rounded-xl font-semibold text-xs bg-[#0F172A] text-white">
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </main>

        {authModal && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-left">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg">
                  {authModal === "signup" ? "Create Free Account" : authModal === "signin" ? "Sign In to CloseDesk" : "Reset Your Password"}
                </h3>
                <button onClick={() => setAuthModal(null)} className="text-slate-400 font-bold">✕</button>
              </div>
              {authError && <div className="mb-3 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{authError}</div>}
              {authInfo && <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">{authInfo}</div>}
              <form onSubmit={handleAuthSubmit} className="space-y-3">
                {authModal === "signup" && (
                  <input required value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Full Name" className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
                )}
                <input required type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Work Email" className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
                <input required type="password" value={authPass} onChange={(e) => setAuthPass(e.target.value)} placeholder={authModal === "reset" ? "New Password (8+ chars)" : "Password"} className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm" />
                {authModal === "signin" && (
                  <div className="text-right">
                    <button type="button" onClick={() => { setAuthError(""); setAuthModal("reset"); }} className="text-xs text-emerald-600 font-semibold">
                      Forgot password?
                    </button>
                  </div>
                )}
                <button type="submit" className="w-full bg-[#10B981] text-white font-bold py-3 rounded-xl">
                  {authModal === "signup" ? "Create Secure Account" : authModal === "signin" ? "Sign In" : "Update Password"}
                </button>
              </form>
              <div className="mt-4 text-center text-xs text-slate-500">
                {authModal === "signin" ? (
                  <button onClick={() => { setAuthError(""); setAuthModal("signup"); }} className="font-bold text-[#0F172A] underline">New user? Sign Up Free</button>
                ) : (
                  <button onClick={() => { setAuthError(""); setAuthModal("signin"); }} className="font-bold text-[#0F172A] underline">Already have an account? Sign In</button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const signedTotal = deals.filter((d) => d.status === "Signed").reduce((acc, d) => acc + Number(String(d.amount).replace(/[^0-9.]/g, "") || 0), 0);
  const pipelineTotal = deals.reduce((acc, d) => acc + Number(String(d.amount).replace(/[^0-9.]/g, "") || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0F172A] pb-24 md:pb-12">
      {globalBanner && (
        <div className="bg-[#0F172A] text-emerald-400 text-xs font-semibold text-center py-2 px-4">
          {globalBanner}
        </div>
      )}

      {activeTab !== "portal" && (
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab("dashboard")}>
              <img src="/icon.svg" alt="CloseDesk" className="w-8 h-8 rounded-lg" />
              <span className="font-extrabold text-lg tracking-tight">CloseDesk</span>
            </div>

            <nav className="hidden md:flex items-center gap-1">
              {[
                { id: "dashboard", label: "Dashboard" },
                { id: "templates", label: "Templates" },
                { id: "builder", label: "Deal Builder" },
                { id: "settings", label: "Profile & Brand" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition ${
                    activeTab === tab.id ? "bg-[#0F172A] text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <select value={lang} onChange={(e) => setLang(e.target.value)} className="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2 py-1.5">
                {LANGUAGES.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
              <button onClick={() => setActiveTab("builder")} className="bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                + New Deal
              </button>
              <button onClick={() => setActiveTab("settings")} className="w-8 h-8 rounded-full bg-[#0F172A] text-white text-xs font-bold flex items-center justify-center">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </button>
            </div>
          </div>
        </header>
      )}

      <main className="max-w-6xl mx-auto px-4 pt-6">
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold">Welcome back, {user?.name?.split(" ")[0]}</h1>
                <p className="text-xs text-slate-500">Your live deal pipeline, view receipts, and AI closing tools.</p>
              </div>
              <button onClick={() => setActiveTab("builder")} className="bg-[#10B981] text-white text-sm font-bold px-4 py-2.5 rounded-xl">
                + Create AI Deal
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Total Pipeline Value</p>
                <p className="text-2xl font-extrabold mt-1">{user?.currency || "USD"} {pipelineTotal.toLocaleString()}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Signed Revenue</p>
                <p className="text-2xl font-extrabold text-[#10B981] mt-1">{user?.currency || "USD"} {signedTotal.toLocaleString()}</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-5">
                <p className="text-xs font-semibold text-slate-500">Active Deals</p>
                <p className="text-2xl font-extrabold mt-1">{deals.length} Deals</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5">
              <h2 className="font-bold text-base mb-4">Your Proposals, Contracts & Invoices</h2>
              {deals.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-sm text-slate-500 mb-3">No deals yet. Create your first AI proposal in 60 seconds.</p>
                  <button onClick={() => setActiveTab("builder")} className="bg-[#0F172A] text-white text-xs font-bold px-4 py-2.5 rounded-xl">
                    Open Smart Deal Builder
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {deals.map((d) => (
                    <div key={d.id} className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{d.client}</span>
                          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${d.status === "Signed" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                            {d.status}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">Win Score: {d.winScore}%</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{d.title} • {d.currency} {d.amount} • {d.views}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button onClick={() => { setPortalDeal(d); setActiveTab("portal"); }} className="text-xs font-semibold bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg">
                          Client Link
                        </button>
                        <button
                          onClick={async () => {
                            const msg = await callAI("follow_up", `${d.client} - ${d.title} (${d.currency} ${d.amount})`);
                            setFollowUpText(msg);
                          }}
                          className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-lg"
                        >
                          AI Follow-Up
                        </button>
                        <button
                          onClick={async () => {
                            const inv = await callAI("invoice_convert", d.content);
                            setDealOutput(inv);
                            setClientName(d.client);
                            setActiveTab("builder");
                          }}
                          className="text-xs font-semibold bg-[#0F172A] text-white px-3 py-1.5 rounded-lg"
                        >
                          Convert to Invoice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {followUpText && (
                <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs whitespace-pre-wrap">
                  <div className="flex justify-between font-bold mb-1">
                    <span>AI Follow-Up Pitch (WhatsApp & Email)</span>
                    <button onClick={() => setFollowUpText("")}>✕</button>
                  </div>
                  {followUpText}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "templates" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-extrabold">Template Vault</h1>
                <p className="text-xs text-slate-500">Pick any industry template and let AI adapt it to your client's niche and currency.</p>
              </div>
              <button
                onClick={async () => {
                  const res = await callAI("deep_research", `Current 2026 global & South African freelance/agency pricing benchmarks in ${lang}`);
                  setBenchmarkText(res);
                }}
                className="bg-[#0F172A] text-white text-xs font-bold px-4 py-2.5 rounded-xl"
              >
                {aiLoading ? "Researching..." : "Live Market Benchmark"}
              </button>
            </div>
            {benchmarkText && <div className="p-4 bg-white border border-emerald-200 rounded-2xl text-xs whitespace-pre-wrap">{benchmarkText}</div>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "Full-Stack Web & App Build", cat: "Web Design", price: "3,500", brief: "Complete responsive web app, CMS, SEO optimization, and launch." },
                { title: "Growth & Paid Ads Retainer", cat: "Marketing", price: "2,000", brief: "Monthly Meta & Google Ads management, funnel optimization, and weekly ROI reports." },
                { title: "Custom AI & SaaS MVP", cat: "Software Dev", price: "6,500", brief: "End-to-end API architecture, database, auth, and cloud deployment." },
                { title: "Executive Strategy & Audit", cat: "Consulting", price: "1,800", brief: "Deep operational audit, growth roadmap, and 4 advisory sessions." }
              ].map((tpl) => (
  <div key={tpl.title} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase text-emerald-600">{tpl.cat}</span>
                    <h3 className="font-bold text-base mt-1">{tpl.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 mb-4">{tpl.brief}</p>
                  </div>
                  <button
                    onClick={() => {
                      setDealBrief(tpl.brief);
                      setDealAmount(tpl.price);
                      setActiveTab("builder");
                    }}
                    className="w-full bg-[#10B981] text-white font-bold text-xs py-2.5 rounded-xl"
                  >
                    AI Customize for Client →
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "builder" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-xl font-extrabold">Smart Deal Builder</h1>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => saveAndPublishDeal("Draft")} className="bg-white border border-slate-300 text-xs font-bold px-3.5 py-2 rounded-xl">
                  Save Draft
                </button>
                <button
                  onClick={() => {
                    const text = encodeURIComponent(`Hi ${clientName || "there"}, here is your live proposal from ${user?.business}: ${window.location.origin}`);
                    window.open(`https://wa.me{text}`, "_blank");
                  }}
                  className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold px-3.5 py-2 rounded-xl"
                >
                  Share WhatsApp
                </button>
                <button onClick={() => saveAndPublishDeal("Sent")} className="bg-[#0F172A] text-white text-xs font-bold px-3.5 py-2 rounded-xl">
                  Publish Client Link →
                </button>
              </div>
            </div>

            <div className="flex md:hidden bg-slate-200 p-1 rounded-xl">
              <button onClick={() => setMobileBuilderTab("input")} className={`flex-1 py-2 text-xs font-bold rounded-lg ${mobileBuilderTab === "input" ? "bg-white shadow" : ""}`}>
                1. Input & AI
              </button>
              <button onClick={() => setMobileBuilderTab("proposal")} className={`flex-1 py-2 text-xs font-bold rounded-lg ${mobileBuilderTab === "proposal" ? "bg-white shadow" : ""}`}>
                2. Live Proposal
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className={`bg-white border border-slate-200 rounded-2xl p-5 space-y-3 ${mobileBuilderTab === "proposal" ? "hidden md:block" : ""}`}>
                <div className="grid grid-cols-2 gap-2">
                  <input value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Client Name / Company" className="border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                  <input value={dealAmount} onChange={(e) => setDealAmount(e.target.value)} placeholder="Deal Value (e.g. 2,500)" className="border border-slate-300 rounded-xl px-3 py-2 text-xs" />
                </div>

                <textarea
                  rows={5}
                  value={dealBrief}
                  onChange={(e) => setDealBrief(e.target.value)}
                  placeholder="Describe the project, paste client notes, or attach a voice note / sketch below..."
                  className="w-full border border-slate-300 rounded-xl p-3 text-sm"
                />

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl font-semibold">
                    🎙️ Voice / Audio
                    <input type="file" accept="audio/*" onChange={handleMediaUpload} className="hidden" />
                  </label>
                  <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl font-semibold">
                    🖼️ Image / Sketch
                    <input type="file" accept="image/*" onChange={handleMediaUpload} className="hidden" />
                  </label>
                  <select value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="bg-slate-100 rounded-xl px-2.5 py-2 font-semibold">
                    <option value="0">Tax 0%</option>
                    <option value="15">VAT 15% (SA)</option>
                    <option value="20">VAT 20% (UK/EU)</option>
                  </select>
                </div>
                {mediaAttachment && <p className="text-xs text-emerald-600 font-semibold">Attached: {mediaAttachment.name}</p>}

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={async () => {
                      const r = await callAI("deep_research", `${clientName} ${dealBrief}`);
                      setDealOutput((prev) => `### Deep Research Insights\n${r}\n\n${prev}`);
                    }}
                    disabled={aiLoading}
                    className="bg-slate-900 text-white text-xs font-bold py-3 rounded-xl"
                  >
                    🔍 Deep Research
                  </button>
                  <button onClick={handleGenerateDeal} disabled={aiLoading} className="bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold py-3 rounded-xl">
                    {aiLoading ? "AI Working..." : "✨ Generate Full Deal"}
                  </button>
                </div>
              </div>

              <div className={`bg-white border border-slate-200 rounded-2xl p-5 space-y-3 ${mobileBuilderTab === "input" ? "hidden md:block" : ""}`}>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => handleChipAction("scope_shield")} className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg">🛡️ Scope Shield</button>
                  <button onClick={() => handleChipAction("pricing_tiers")} className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg">💎 3-Tier Pricing</button>
                  <button onClick={() => handleChipAction("inline_edit", "Rewrite in crisp executive tone")} className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg">✍️ Polish Copy</button>
                  <button onClick={() => handleChipAction("visual_brief")} className="text-[11px] font-bold bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg">🎨 Visual Cover</button>
                  {prevOutput && (
                    <button onClick={() => setDealOutput(prevOutput)} className="text-[11px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg">↩ Undo</button>
                  )}
                </div>

                <textarea
                  rows={14}
                  value={dealOutput}
                  onChange={(e) => setDealOutput(e.target.value)}
                  placeholder="Your AI-generated proposal, contract, and pricing breakdown will appear here—click anywhere to edit directly..."
                  className="w-full border border-slate-200 rounded-xl p-3.5 text-xs sm:text-sm leading-relaxed font-normal"
                />
              </div>
            </div>
          </div>
        )}
  {activeTab === "portal" && (
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-600">Live Client Approval Portal</span>
                <h1 className="text-xl font-extrabold">{portalDeal?.client || clientName || "Client Proposal"}</h1>
              </div>
              <div className="flex gap-2">
                <button onClick={() => speakText(portalDeal?.content || dealOutput)} className="text-xs font-bold bg-slate-100 px-3 py-2 rounded-xl">
                  🔊 Listen
                </button>
                <button onClick={() => setActiveTab("dashboard")} className="text-xs font-bold bg-[#0F172A] text-white px-3 py-2 rounded-xl">
                  Back to Workspace
                </button>
              </div>
            </div>

            <div className="whitespace-pre-wrap text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
              {portalDeal?.content || dealOutput || "No proposal content yet."}
            </div>

            <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-4 space-y-2">
              <p className="text-xs font-bold text-emerald-800">24/7 Client AI Concierge — Ask Any Question About This Deal</p>
              <div className="flex gap-2">
                <input value={conciergeQ} onChange={(e) => setConciergeQ(e.target.value)} placeholder="Ask about deliverables, timelines, or payment..." className="flex-1 bg-white border border-emerald-200 rounded-xl px-3 py-2 text-xs" />
                <button
                  onClick={async () => {
                    const ans = await callAI("client_concierge", conciergeQ, portalDeal?.content || dealOutput);
                    setConciergeA(ans);
                  }}
                  className="bg-[#0F172A] text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Ask AI
                </button>
              </div>
              {conciergeA && <p className="text-xs text-slate-800 pt-1">{conciergeA}</p>}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-3">
              <p className="text-xs font-bold">Digital Signature & Binding Approval</p>
              <input value={signatureName} onChange={(e) => setSignatureName(e.target.value)} placeholder="Type your full legal name to sign..." className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm italic font-semibold" />
              <button
                onClick={() => {
                  if (!signatureName.trim()) return alert("Please type your full name to sign.");
                  const signed = { ...(portalDeal || {}), status: "Signed", views: `Signed by ${signatureName}` };
                  setPortalDeal(signed);
                  const updated = deals.map((d) => (d.id === signed.id ? signed : d));
                  setDeals(updated);
                  localStorage.setItem("cd_deals", JSON.stringify(updated));
                  alert("Contract Signed & Approved!");
                }}
                className="w-full bg-[#10B981] hover:bg-emerald-600 text-white font-bold py-3.5 rounded-xl shadow"
              >
                Sign & Approve Deal
              </button>
              {!user?.isFounder && user?.plan === "Freemium" && (
                <p className="text-center text-[11px] text-slate-400">Powered by CloseDesk</p>
              )}
            </div>
          </div>
        )}
   {activeTab === "settings" && (
          <div className="max-w-3xl mx-auto space-y-5">
            <h1 className="text-2xl font-extrabold">Profile & All-in-One Control Hub</h1>
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-base">{user?.name}</h2>
                  <p className="text-xs text-slate-500">{user?.email} • {user?.business}</p>
                </div>
                <span className="text-xs font-extrabold bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">
                  {user?.plan}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">Business / Studio Name</label>
                  <input
                    value={user?.business || ""}
                    onChange={(e) => {
                      const updated = { ...user, business: e.target.value };
                      setUser(updated);
                      localStorage.setItem("cd_session", JSON.stringify(updated));
                    }}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">Default Currency</label>
                  <select
                    value={user?.currency || "USD"}
                    onChange={(e) => {
                      const updated = { ...user, currency: e.target.value };
                      setUser(updated);
                      localStorage.setItem("cd_session", JSON.stringify(updated));
                    }}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2"
                  >
                    {["USD", "ZAR", "EUR", "GBP", "NGN", "KES"].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold mb-2">Upgrade or Manage Subscription Plan</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {["Freemium", "Pro Monthly", "Pro Yearly", "Founder's Lifetime"].map((planName) => (
                    <button
                      key={planName}
                      onClick={() => {
                        const updated = { ...user, plan: planName };
                        setUser(updated);
                        localStorage.setItem("cd_session", JSON.stringify(updated));
                      }}
                      className={`p-2.5 rounded-xl border text-xs font-bold ${user?.plan === planName ? "border-[#10B981] bg-emerald-50 text-emerald-800" : "border-slate-200"}`}
                    >
                      {planName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <button onClick={handleSignOut} className="text-xs font-bold text-red-600 hover:underline">
                  Sign Out
                </button>
                {user?.isFounder ? (
                  <button
                    onClick={() => { setFounderError(""); setShowFounderPrompt(true); }}
                    className="text-[11px] text-slate-300 hover:text-slate-500 font-mono"
                    title="Workspace Core"
                  >
                    v1.0.0 •
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-300 font-mono">v1.0.0</span>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "founder" && founderUnlocked && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#0F172A] text-white p-5 rounded-2xl">
              <div>
                <span className="text-[11px] font-bold uppercase text-emerald-400">Founder Command Center</span>
                <h1 className="text-xl font-extrabold">CloseDesk Global Operations Console</h1>
              </div>
              <button onClick={() => { setFounderUnlocked(false); setActiveTab("dashboard"); }} className="bg-red-500 text-white text-xs font-bold px-4 py-2 rounded-xl">
                Lock & Exit Founder Mode
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: "totalUsers", label: "Global Users" },
                { key: "monthlySubs", label: "Pro Monthly" },
                { key: "yearlySubs", label: "Pro Yearly" },
                { key: "lifetimeSubs", label: "Lifetime VIPs" }
              ].map((m) => (
                <div key={m.key} className="bg-white border border-slate-200 rounded-2xl p-4">
                  <p className="text-xs text-slate-500 font-semibold">{m.label}</p>
                  <input
                    type="number"
                    value={founderStats[m.key]}
                    onChange={(e) => setFounderStats({ ...founderStats, [m.key]: Number(e.target.value) })}
                    className="w-full text-xl font-extrabold mt-1 border-b border-slate-200 focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
              <h2 className="font-bold text-sm">Live Platform Controls & Global Broadcast</h2>
              <div className="flex flex-col sm:flex-row gap-2">
                <input value={globalBanner} onChange={(e) => setGlobalBanner(e.target.value)} placeholder="Type a live announcement banner for all users worldwide..." className="flex-1 border border-slate-300 rounded-xl px-3.5 py-2 text-xs" />
                <button
                  onClick={async () => {
                    const brief = await callAI("founder_ops", JSON.stringify(founderStats));
                    setFounderBriefing(brief);
                  }}
                  className="bg-[#10B981] text-white text-xs font-bold px-4 py-2 rounded-xl"
                >
                  Generate AI CEO Briefing
                </button>
              </div>
              {founderBriefing && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs whitespace-pre-wrap">
                  {founderBriefing}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {showFounderPrompt && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-3">
            <h3 className="font-extrabold text-base">Founder Security Verification</h3>
            <p className="text-xs text-slate-500">Enter your locked Founder master password to unlock Admin controls.</p>
            {founderError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {founderError}
              </div>
            )}
            <form onSubmit={verifyFounderGate} className="space-y-3">
              <input
                type="password"
                required
                value={founderPassInput}
                onChange={(e) => setFounderPassInput(e.target.value)}
                placeholder="Master Password"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowFounderPrompt(false)} className="flex-1 bg-slate-100 text-xs font-bold py-2.5 rounded-xl">
                  Cancel
                </button>
                <button type="submit" className="flex-1 bg-[#0F172A] text-white text-xs font-bold py-2.5 rounded-xl">
                  Unlock Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab !== "portal" && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 flex justify-around py-2">
          {[
            { id: "dashboard", label: "Dashboard" },
            { id: "templates", label: "Templates" },
            { id: "builder", label: "Builder" },
            { id: "settings", label: "Profile" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${activeTab === tab.id ? "text-[#10B981]" : "text-slate-500"}`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

 

 

 

 

 

 

 
