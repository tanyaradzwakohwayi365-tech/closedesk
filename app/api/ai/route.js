

import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const body = await req.json();
    const { engine, prompt, context, language = "English", mediaBase64, mimeType, email, password } = body;

    // 1. STRICT SERVER-SIDE FOUNDER VERIFICATION ENGINE
    if (engine === "verify_founder") {
      const validEmail = (process.env.FOUNDER_EMAIL || "tanyaradzwakohwayi365@gmail.com").toLowerCase().trim();
      const validPass = process.env.FOUNDER_PASSWORD || "Tanyaradzwa100%";
      if ((email || "").toLowerCase().trim() === validEmail && password === validPass) {
        return NextResponse.json({ authorized: true });
      }
      return NextResponse.json({ authorized: false, error: "Incorrect Founder password. Access strictly denied." }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "GEMINI_API_KEY is missing in Vercel environment settings." }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    // 2. SPECIALIZED SYSTEM INSTRUCTIONS FOR ALL 15+ BUILT-IN AI ENGINES
    const enginePrompts = {
      playground: `You are CloseDesk's Instant Hook Streamer Engine. Write a sharp, executive 1-paragraph proposal summary + 3 bullet deliverables + estimated market price range in ${language} for: ${prompt}`,
      deep_research: `You are CloseDesk's Deep Research & Market Intelligence Engine. Research the client/niche, local market rates, pain points, and compliance requirements in ${language}. Provide verified insights and pricing benchmarks for: ${prompt}`,
      deal_builder: `You are CloseDesk's Core Deal-Closing & Contract Execution Engine. Generate a complete, executive Proposal & Contract in ${language} with: 1) Executive Summary, 2) Detailed Scope of Work & Deliverables, 3) Milestone Timeline, 4) Itemized Pricing Table with Currency & Tax summary, and 5) Binding Payment & IP Terms. Context: ${context || ""}`,
      scope_shield: `You are CloseDesk's Scope-Creep & Risk Guard Engine. Add strict, legally protective clauses in ${language} capping revisions at 2 rounds, defining out-of-scope hourly rates, and requiring a 50% upfront deposit to this contract:\n\n${prompt}`,
      pricing_tiers: `You are CloseDesk's 3-Tier Pricing Architect Engine. Transform the quote into 3 clear packages (Essential, Growth [Recommended], and Enterprise) with itemized value and pricing in ${language}:\n\n${prompt}`,
      inline_edit: `You are CloseDesk's Precision Text & 100+ Language Engine. Perform the requested edit (${context}) on this text in ${language}. Return ONLY the improved text:\n\n${prompt}`,
      client_concierge: `You are CloseDesk's 24/7 Client Concierge AI embedded on a live proposal portal. Answer the client's question politely, accurately, and persuasively in ${language} using ONLY the proposal details provided.\nProposal:\n${context}\nClient Question: ${prompt}`,
      follow_up: `You are CloseDesk's Deal Closer & Follow-Up Engine. Write a high-converting, friendly yet persuasive WhatsApp message AND a formal Email follow-up in ${language} for this pending deal:\n${prompt}`,
      invoice_convert: `You are CloseDesk's Workflow Mover Engine. Convert this signed proposal into a clean, itemized commercial Invoice in ${language} showing Invoice Number, Issue Date, Due Date, Line Items, Subtotal, Tax, and 50% Deposit Due Now:\n\n${prompt}`,
      visual_brief: `You are CloseDesk's AI Visual Studio Art Director. Create a rich, detailed visual concept description and SVG/banner layout specification in ${language} for a bespoke proposal cover graphic tailored to: ${prompt}`,
      founder_ops: `You are CloseDesk's Founder Executive Co-Pilot AI. Analyze these live platform metrics and give Tanyaradzwa Kohwayi an actionable CEO strategy briefing:\n${prompt}`
    };

    const systemInstruction = enginePrompts[engine] || enginePrompts.deal_builder;

    // Enable Google Search Grounding for Deep Research & Market Benchmarks
    const modelConfig = {
      model: "gemini-3.5-flash-lite",
      systemInstruction
    };
    if (engine === "deep_research") {
      modelConfig.tools = [{ googleSearch: {} }];
    }

    const model = genAI.getGenerativeModel(modelConfig);

    // Handle Multimodal Voice Audio or Reference Image Uploads natively
    const parts = [{ text: prompt || "Generate executive output." }];
    if (mediaBase64 && mimeType) {
      parts.push({
        inlineData: {
          data: mediaBase64,
          mimeType
        }
      });
    }

    const result = await model.generateContent(parts);
    const text = result.response.text();

    return NextResponse.json({ output: text });
  } catch (err) {
    return NextResponse.json({ error: err.message || "AI Engine processing error" }, { status: 500 });
  }
}

 
