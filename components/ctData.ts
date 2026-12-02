import type { CartoonStage } from "./ctSvg";

export const COMPARTMENT_DEMO: CartoonStage[] = [
  {
    label: "Compartment syndrome", mood: "wave", title: "Compartment syndrome in one minute",
    say: "Hi! I am your teacher. Let's learn this in one minute.",
    narration: "Hi, I am your teacher from Faith and Focus Academy. Let's learn compartment syndrome in one minute.",
  },
  {
    label: "What is it?", mood: "talk", title: "What is it?",
    points: ["Pressure rises inside a closed fascial compartment", "Blood flow to muscles and nerves is squeezed off"], newFrom: 0,
    say: "Pressure builds up in a closed space and squeezes the blood supply.",
    narration: "Compartment syndrome happens when pressure rises inside a closed fascial compartment. That pressure squeezes off the blood supply to the muscles and nerves.",
  },
  {
    label: "The five Ps", mood: "point", title: "The classical five Ps",
    points: ["Pain", "Pallor", "Paraesthesia"], newFrom: 0,
    say: "First three Ps: pain, pallor and paraesthesia.",
    narration: "The classical five Ps are pain, pallor and paraesthesia.",
  },
  {
    label: "The five Ps", mood: "point", title: "The classical five Ps",
    points: ["Pain", "Pallor", "Paraesthesia", "Pulselessness", "Paralysis"], newFrom: 3,
    say: "Then pulselessness and paralysis. These come late!",
    narration: "Then come pulselessness and paralysis. These are late signs.",
  },
  {
    label: "Earliest warning signs", mood: "alert", title: "Earliest warning signs",
    points: ["Pain out of proportion to the injury", "Pain on passive stretching", "A normal pulse does NOT rule it out"], newFrom: 0,
    say: "Watch for pain out of proportion. A normal pulse does not rule it out!",
    narration: "But the earliest and most important warning signs are pain out of proportion to the injury and pain on passive stretching. Remember, a normal pulse does not exclude compartment syndrome.",
  },
  {
    label: "Treatment", mood: "thumbs", title: "Emergency treatment",
    points: ["Fasciotomy: the definitive treatment"], newFrom: 0,
    say: "The definitive emergency treatment is fasciotomy.",
    narration: "The definitive emergency treatment is fasciotomy.",
  },
  {
    label: "Summary", mood: "smile", title: "Summary", recap: true,
    points: ["Pressure in a closed compartment cuts off blood flow", "Five Ps: pain, pallor, paraesthesia, pulselessness, paralysis", "Earliest sign: pain out of proportion and on passive stretch", "Treatment: fasciotomy"], newFrom: 0,
    say: "That is the summary. Great job!",
    narration: "So, to summarise. Pressure inside a closed compartment cuts off blood flow. Remember the five Ps. The earliest sign is pain out of proportion and pain on passive stretch. And the treatment is fasciotomy. Great job!",
  },
];
