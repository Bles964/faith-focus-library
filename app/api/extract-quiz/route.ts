// Save as: app/api/extract-quiz/route.ts  (replace the old file)
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

// Same fast model twice: "high demand" errors are usually temporary.
const ATTEMPTS = [
  "gemini-flash-lite-latest",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
];

const TOTAL_BUDGET_MS = 52000;
const FIRST_TRY_MS = 25000;
const LATER_TRY_MS = 18000;
const MAX_CHARS = 12000; // the page sends parts of about 10,000 characters
const MAX_KEY_CHARS = 8000;
const MAX_QUESTIONS = 100;

function parseJson(raw: string) {
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}

function clean(parsed: any) {
  const list = Array.isArray(parsed) ? parsed : parsed?.questions;
  if (!Array.isArray(list)) return null;
  const out: { question: string; options: string[]; answer: number; explanation: string }[] = [];
  for (const q of list) {
    if (!q || typeof q.question !== "string" || !Array.isArray(q.options)) continue;
    const options = q.options
      .map((o: any) => String(o).replace(/^\s*[A-Ea-e][.)]\s*/, "").trim())
      .filter(Boolean);
    if (options.length < 2) continue;
    const letter = String(q.answer ?? "").trim().toUpperCase().charAt(0);
    const idx = "ABCDE".indexOf(letter);
    if (idx < 0 || idx >= options.length) continue;
    out.push({
      question: q.question.trim(),
      options,
      answer: idx,
      explanation: typeof q.explanation === "string" ? q.explanation.trim() : "",
    });
    if (out.length >= MAX_QUESTIONS) break;
  }
  return out;
}

function buildPrompt(section: string, keyText: string) {
  return `The text below is one SECTION of a medical study guide. It may contain multiple-choice questions (MCQs) with options A to E. The answers may appear right after each question, or in a separate answer key${
    keyText ? " (the end of the document is given after the section, in case the answer key is there)" : ""
  }.

Your job is to EXTRACT EVERY multiple-choice question that already exists in the SECTION. Do not stop early and do not skip any. Do NOT invent, rewrite or add questions. If the SECTION has no multiple-choice questions, return an empty list. Ignore a question that is cut off at the very start or end of the SECTION.

For each question return:
- "question": the question text only, without its number
- "options": an array of the option texts in order (A first), without the letter prefixes
- "answer": the single letter of the correct option, taken from the text's own answer or answer key
- "explanation": the short reason given in the text for the answer, or an empty string if none is given

Skip any question whose answer cannot be found in the text.

Return ONLY valid JSON in this shape, with no markdown fences and no commentary:
{"questions":[{"question":"...","options":["...","..."],"answer":"C","explanation":"..."}]}

SECTION:
"""
${section}
"""${
    keyText
      ? `

END OF DOCUMENT (may contain the answer key):
"""
${keyText}
"""`
      : ""
  }`;
}

type Result = { questions: any[] } | { error: string; quota?: boolean };

async function generate(prompt: string, apiKey: string): Promise<Result> {
  const started = Date.now();
  const failures: string[] = [];
  const quotaModels = new Set<string>();
  let lastWasBusy = false;

  for (let i = 0; i < ATTEMPTS.length; i++) {
    const model = ATTEMPTS[i];

    if (quotaModels.has(model)) {
      failures.push(`${model}: skipped, quota used up`);
      continue;
    }
    if (lastWasBusy && i > 0) await new Promise((r) => setTimeout(r, 2000));

    const remaining = TOTAL_BUDGET_MS - (Date.now() - started);
    if (remaining < 6000) {
      failures.push(`${model}: skipped, out of time`);
      break;
    }
    const timeout = Math.min(i === 0 ? FIRST_TRY_MS : LATER_TRY_MS, remaining - 1000);
    lastWasBusy = false;

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json", "X-goog-api-key": apiKey },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 8192 },
          }),
          signal: AbortSignal.timeout(timeout),
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        failures.push(`${model}: HTTP ${res.status} ${errText.slice(0, 100)}`);
        if (res.status === 429) quotaModels.add(model);
        if (res.status === 503 || res.status === 429) lastWasBusy = true;
        continue;
      }

      const data = await res.json();
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

      let parsed: any;
      try {
        parsed = parseJson(rawText);
      } catch {
        failures.push(`${model}: returned invalid JSON`);
        continue;
      }
      const questions = clean(parsed);
      if (questions === null) {
        failures.push(`${model}: unexpected response shape`);
        continue;
      }
      return { questions };
    } catch (e: any) {
      const timedOut = e?.name === "TimeoutError" || e?.name === "AbortError";
      failures.push(`${model}: ${timedOut ? "timed out" : e?.message || "network error"}`);
    }
  }

  const detail = failures.join(" | ").slice(0, 300);
  const quotaHit = failures.some((f) => f.includes("HTTP 429"));
  return quotaHit
    ? { error: `The question service has reached its free usage limit for now. Wait a few minutes and try again. (${detail})`, quota: true }
    : { error: `The question service is busy right now. Please try again in a minute. (${detail})` };
}

export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
  const text = body?.text;
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }
  const keyText =
    typeof body?.keyText === "string" && body.keyText.trim() ? body.keyText.slice(-MAX_KEY_CHARS) : "";

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "Server missing GEMINI_API_KEY" }, { status: 500 });
  }

  const section = text.length > MAX_CHARS ? text.slice(0, MAX_CHARS) : text;
  const prompt = buildPrompt(section, keyText);

  // Stream a blank space every 5 seconds so mobile networks and Safari do not
  // drop the connection while the AI is thinking. The JSON arrives at the end.
  // Leading spaces are ignored by res.json(). Errors come back as {"error": ...}
  // in the body, so always check data.error on the client.
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const ping = setInterval(() => {
        try {
          controller.enqueue(enc.encode(" "));
        } catch {}
      }, 5000);
      try {
        controller.enqueue(enc.encode(" "));
        const result = await generate(prompt, apiKey);
        controller.enqueue(enc.encode(JSON.stringify(result)));
      } catch {
        controller.enqueue(enc.encode(JSON.stringify({ error: "Unexpected server error. Please try again." })));
      } finally {
        clearInterval(ping);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
