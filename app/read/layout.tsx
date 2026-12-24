"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabaseClient";
import McqQuiz from "@/components/McqQuiz";

function Quiz() {
  const id = useSearchParams().get("doc");
  const [supabase] = useState(() => createClient());
  if (!id) return null;
  return (
    <div className="mt-6 mb-10">
      <h2 className="font-serif text-lg text-navy mb-2">Quiz</h2>
      <McqQuiz key={id} supabase={supabase} documentId={id} />
    </div>
  );
}

export default function ReadLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Suspense>
        <Quiz />
      </Suspense>
    </>
  );
}
