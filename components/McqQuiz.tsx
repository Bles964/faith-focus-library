"use client";

/*
SETUP (run once in the Supabase SQL editor)

create table mcqs (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  position int not null default 0,
  question text not null,
  options text[] not null,
  answer int not null check (answer >= 0 and answer < cardinality(options)),
  explanation text
);
alter table mcqs enable row level security;
create policy "signed-in users read" on mcqs
  for select to authenticated using (true);
create policy "admin manages" on mcqs for all to authenticated
  using (exists (select 1 from profiles where id = auth.uid() and is_admin))
  with check (exists (select 1 from profiles where id = auth.uid() and is_admin));

ADD A QUESTION (answer: 0 = A, 1 = B, 2 = C, 3 = D)

insert into mcqs (document_id, position, question, options, answer, explanation)
values ('PASTE-DOCUMENT-ID', 1, 'Which vitamin deficiency causes scurvy?',
  array['Vitamin A','Vitamin B1','Vitamin C','Vitamin D'], 2,
  'Vitamin C is needed to make stable collagen.');

USE IT ON THE PDF PAGE
  <McqQuiz supabase={supabase} documentId={doc.id} />
*/

import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

type Mcq = {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string | null;
};

export default function McqQuiz({ supabase, documentId }: { supabase: SupabaseClient; documentId: string }) {
  const [items, setItems] = useState<Mcq[] | null>(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setItems(null);
    setError(false);
    setIndex(0);
    setPicked(null);
    setScore(0);
    supabase
      .from("mcqs")
      .select("id, question, options, answer, explanation")
      .eq("document_id", documentId)
      .order("position")
      .then(({ data, error }) => {
        if (error) setError(true);
        else setItems(data as Mcq[]);
      });
  }, [supabase, documentId]);

  if (error) return <p>Couldn’t load the questions. Check your connection and reload.</p>;
  if (!items) return <p>Loading questions…</p>;
  if (items.length === 0) return <p>No questions for this guide yet.</p>;

  const button = "w-full rounded border p-3 text-left";

  if (index >= items.length) {
    return (
      <div className="space-y-3">
        <p className="text-xl font-semibold">You scored {score} of {items.length}</p>
        <button className={button} onClick={() => { setIndex(0); setScore(0); }}>Try again</button>
      </div>
    );
  }

  const q = items[index];
  const answered = picked !== null;

  return (
    <div className="space-y-3">
      <p className="text-sm">Question {index + 1} of {items.length}</p>
      <p className="font-semibold">{q.question}</p>
      {q.options.map((option, i) => {
        let style = "border-gray-400";
        if (answered && i === q.answer) style = "border-green-700 bg-green-100 text-green-900";
        else if (answered && i === picked) style = "border-red-700 bg-red-100 text-red-900";
        return (
          <button
            key={i}
            className={`${button} ${style}`}
            disabled={answered}
            onClick={() => { setPicked(i); if (i === q.answer) setScore(score + 1); }}
          >
            {String.fromCharCode(65 + i)}. {option}
          </button>
        );
      })}
      {answered && (
        <div aria-live="polite" className="space-y-3">
          <p>
            <strong>{picked === q.answer ? "Correct." : `The answer is ${String.fromCharCode(65 + q.answer)}.`}</strong>{" "}
            {q.explanation}
          </p>
          <button className="rounded bg-blue-950 px-5 py-3 text-white" onClick={() => { setIndex(index + 1); setPicked(null); }}>
            {index + 1 === items.length ? "See score" : "Next question"}
          </button>
        </div>
      )}
    </div>
  );
}
