"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabaseClient";

type Doc = { id: string; title: string; category: string; specialty: string | null; file_path: string };
type Question = { question: string; options: string[]; answer: number; explanation: string };
type Phase = "pick" | "loading" | "quiz" | "result";

const LETTERS = ["A", "B", "C", "D", "E"];
const CACHE_PREFIX = "quiz2-";
const primary = "px-4 py-2 rounded bg-navy text-paper text-sm disabled:opacity-40";
const secondary = "px-4 py-2 rounded border border-navy/30 text-navy/70 text-sm disabled:opacity-40";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function stopVoice() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel();
}

function speak(q: Question) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const text = `${q.question}. ` + q.options.map((o, i) => `${LETTERS[i]}. ${o}.`).join(" ");
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

// Cut long PDF text into overlapping parts so every question gets read
function splitIntoParts(text: string, size = 12000, overlap = 700): string[] {
  const parts: string[] = [];
  let start = 0;
  while (start < text.length) {
    let end = Math.min(start + size, text.length);
    if (end < text.length) {
      const tail = text.slice(Math.max(start, end - 800), end);
      const cut = Math.max(tail.lastIndexOf("\n"), tail.lastIndexOf(". "));
      if (cut > 0) end = end - tail.length + cut + 1;
    }
    parts.push(text.slice(start, end));
    if (end >= text.length) break;
    start = Math.max(end - overlap, start + 1);
  }
  return parts;
}

export default function QuizPage() {
  const supabase = createClient();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [phase, setPhase] = useState<Phase>("pick");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [current, setCurrent] = useState<Doc | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>([]);
  const [voice, setVoice] = useState(true);
  const autoStarted = useRef(false);

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      setSignedIn(!!user);
      if (user) {
        const { data } = await supabase
          .from("documents")
          .select("id,title,category,specialty,file_path")
          .order("created_at", { ascending: false });
        if (data) {
          setDocs(data as Doc[]);
          const wanted = new URLSearchParams(window.location.search).get("doc");
          const match = (data as Doc[]).find((x) => x.id === wanted);
          if (match && !autoStarted.current) {
            autoStarted.current = true;
            startQuiz(match);
          }
        }
      }
      setLoadingDocs(false);
    }
    load();
    return stopVoice;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase !== "quiz") return;
    if (voice) speak(questions[idx]);
    else stopVoice();
  }, [phase, idx, voice, questions]);

  // Reads one part of the PDF, with up to 3 tries
  async function fetchPart(part: string, keyText: string, label: string): Promise<Question[]> {
    let lastErr = "";
    for (let attempt = 1; attempt <= 3; attempt++) {
      let wait = 5000 * attempt;
      try {
        const res = await fetch("/api/extract-quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: part, keyText }),
        });
        if (res.status === 429) wait = 30000;
        const json = await res.json().catch(() => null);
        if (!res.ok || !json) {
          throw new Error(`Status ${res.status}: ${json?.error ?? "no reply from server"}`);
        }
        return json.questions ?? [];
      } catch (e: any) {
        lastErr = e?.message || "Something went wrong";
        if (attempt < 3) {
          setStatus(`${label} failed (${lastErr.slice(0, 100)}). Trying again...`);
          await sleep(wait);
        }
      }
    }
    throw new Error(
      `Stopped at ${label}. Finished parts are saved on this device, so tap the document again later. (${lastErr.slice(0, 200)})`
    );
  }

  async function generate(doc: Doc): Promise<Question[]> {
    setStatus("Opening the PDF...");
    const { data, error: urlErr } = await supabase.storage
      .from("library-pdfs")
      .createSignedUrl(doc.file_path, 300);
    if (!data?.signedUrl) throw new Error(urlErr?.message ?? "Could not open this file");

    setStatus("Reading the PDF...");
    const { extractPdfText } = await import("@/lib/pdfText");
    const text = await extractPdfText(data.signedUrl);
    if (!text.trim()) throw new Error("Couldn't find any text in that PDF");

    const parts = splitIntoParts(text);
    const keyText = text.length > 14000 ? text.slice(-6000) : "";
    const all: Question[] = [];
    const seen = new Set<string>();

    for (let p = 0; p < parts.length; p++) {
      const label = `part ${p + 1} of ${parts.length}`;
      setStatus(`Finding the questions... ${label} (${all.length} found so far)`);
      const partKey = `quizpart-${doc.id}-${text.length}-${p}`;
      let found: Question[] | null = null;
      try {
        found = JSON.parse(localStorage.getItem(partKey) || "null");
      } catch {}
      if (!found) {
        if (p > 0) await sleep(6000);
        found = await fetchPart(parts[p], keyText, label);
        try {
          localStorage.setItem(partKey, JSON.stringify(found));
        } catch {}
      }
      for (const q of found) {
        const k = q.question.toLowerCase().replace(/\W+/g, " ").trim().slice(0, 90);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        all.push(q);
      }
    }
    if (!all.length) throw new Error("No multiple-choice questions were found in this document");
    return all;
  }

  async function startQuiz(doc: Doc) {
    setError("");
    setCurrent(doc);
    setStatus("Loading the quiz...");
    setPhase("loading");
    // Unlock speech on phones while the tap is still fresh
    if ("speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(""));

    try {
      // 1. Shared copy in Supabase
      const { data: saved } = await supabase
        .from("quizzes")
        .select("questions")
        .eq("doc_id", doc.id)
        .maybeSingle();
      let qs = (saved?.questions as Question[]) ?? null;

      if (!qs) {
        // 2. Copy on this device, 3. otherwise generate it
        try {
          qs = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${doc.id}`) || "null");
        } catch {}
        if (!qs) qs = await generate(doc);
        try {
          localStorage.setItem(`${CACHE_PREFIX}${doc.id}`, JSON.stringify(qs));
        } catch {}
        // Only the admin is allowed to save this (enforced by Supabase)
        await supabase.from("quizzes").upsert({ doc_id: doc.id, questions: qs });
      }

      setQuestions(qs);
      setPicked(qs.map(() => null));
      setIdx(0);
      setPhase("quiz");
    } catch (e: any) {
      setError(e?.message || "Something went wrong");
      setPhase("pick");
    }
  }

  function choose(i: number) {
    setPicked((prev) => prev.map((v, n) => (n === idx ? i : v)));
  }

  function next() {
    if (idx < questions.length - 1) return setIdx(idx + 1);
    stopVoice();
    setPhase("result");
  }

  function restart() {
    setPicked(questions.map(() => null));
    setIdx(0);
    setPhase("quiz");
  }

  function backToList() {
    stopVoice();
    setPhase("pick");
    setCurrent(null);
    setQuestions([]);
  }

  if (!signedIn && !loadingDocs) {
    return (
      <div className="text-center py-16">
        <p className="text-navy/70 mb-3">Sign in to take a quiz.</p>
        <a href="/login" className="text-gold underline">Go to sign in</a>
      </div>
    );
  }

  if (phase === "pick") {
    return (
      <div>
        <h1 className="font-serif text-2xl text-navy mb-1">Quiz</h1>
        <p className="text-sm text-navy/60 mb-5">
          Pick a document. The quiz uses the multiple-choice questions already inside it.
        </p>
        {error && <p className="text-sm text-red-600 mb-4 border border-red-200 rounded p-3">{error}</p>}
        {loadingDocs ? (
          <p className="text-navy/50 text-sm">Loading…</p>
        ) : docs.length === 0 ? (
          <p className="text-navy/50 text-sm">No documents yet.</p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">
            {docs.map((d) => (
              <button
                key={d.id}
                onClick={() => startQuiz(d)}
                className="text-left border border-navy/15 rounded-lg p-4 bg-white hover:border-gold"
              >
                <span className="text-xs uppercase tracking-wide text-gold font-medium">
                  {d.category}{d.specialty ? ` · ${d.specialty}` : ""}
                </span>
                <h2 className="font-serif text-lg text-navy mt-1">{d.title}</h2>
                <span className="text-xs text-navy/50">Tap to start the quiz</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (phase === "loading") {
    return (
      <div className="text-center py-16">
        <h1 className="font-serif text-xl text-navy mb-2">{current?.title}</h1>
        <p className="text-navy/60 text-sm">{status}</p>
        <p className="text-navy/40 text-xs mt-3">
          A new quiz can take a few minutes the first time. Keep this page open.
        </p>
      </div>
    );
  }

  if (phase === "result") {
    const total = questions.length;
    const score = picked.filter((p, i) => p === questions[i].answer).length;
    const pct = Math.round((score / total) * 100);
    const msg =
      pct >= 80 ? "Excellent work."
      : pct >= 50 ? "Good effort. Review the ones below."
      : "Keep going. Re-read the guide and try again.";

    return (
      <div>
        <h1 className="font-serif text-2xl text-navy mb-1">Your score</h1>
        <p className="text-sm text-navy/60 mb-4">{current?.title}</p>
        <div className="border border-navy/15 rounded-lg bg-white p-6 text-center mb-6">
          <p className="font-serif text-4xl text-navy">{score} / {total}</p>
          <p className="text-gold font-medium mt-1">{pct}%</p>
          <p className="text-sm text-navy/70 mt-2">{msg}</p>
        </div>
        <div className="space-y-3 mb-6">
          {questions.map((q, i) => {
            const p = picked[i];
            if (p === q.answer) return null;
            return (
              <div key={i} className="border border-navy/15 rounded-lg bg-white p-4 text-sm">
                <p className="text-navy font-medium mb-2">{i + 1}. {q.question}</p>
                <p className="text-red-600">
                  Your answer: {p === null ? "no answer" : `${LETTERS[p]}. ${q.options[p]}`}
                </p>
                <p className="text-green-700">Correct: {LETTERS[q.answer]}. {q.options[q.answer]}</p>
                {q.explanation && <p className="text-navy/60 mt-1">{q.explanation}</p>}
              </div>
            );
          })}
        </div>
        <div className="flex gap-3">
          <button onClick={restart} className={primary}>Retake quiz</button>
          <button onClick={backToList} className={secondary}>Choose another document</button>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const selected = picked[idx];

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-navy/60">Question {idx + 1} of {questions.length}</p>
        <div className="flex gap-3 text-xs text-navy/60 underline">
          <button onClick={() => speak(q)}>Replay</button>
          <button onClick={() => setVoice((v) => !v)}>{voice ? "Voice on" : "Voice off"}</button>
        </div>
      </div>
      <div className="h-1.5 bg-navy/10 rounded mb-5">
        <div className="h-1.5 bg-gold rounded" style={{ width: `${((idx + 1) / questions.length) * 100}%` }} />
      </div>
      <h2 className="font-serif text-lg text-navy mb-4">{q.question}</h2>
      <div className="space-y-2 mb-6">
        {q.options.map((o, i) => (
          <button
            key={i}
            onClick={() => choose(i)}
            className={`w-full text-left border rounded-lg px-4 py-3 text-sm ${
              selected === i ? "bg-navy text-paper border-navy" : "bg-white text-navy border-navy/20"
            }`}
          >
            <span className="font-medium mr-2">{LETTERS[i]}.</span>
            {o}
          </button>
        ))}
      </div>
      <div className="flex justify-between">
        <button onClick={() => setIdx(idx - 1)} disabled={idx === 0} className={secondary}>Back</button>
        <button onClick={next} disabled={selected === null} className={primary}>
          {idx === questions.length - 1 ? "Finish" : "Next"}
        </button>
      </div>
    </div>
  );
}
