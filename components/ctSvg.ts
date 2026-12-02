// Cartoon teaching scenes: a friendly teacher, a whiteboard that fills up, and a speech bubble.
export type Mood = "wave" | "talk" | "point" | "alert" | "thumbs" | "smile";

export type CartoonStage = {
  label: string;
  narration: string;
  mood: Mood;
  say: string; // short line shown in the speech bubble
  title?: string; // heading on the whiteboard
  points?: string[]; // points shown on the whiteboard so far
  newFrom?: number; // points from this number onward are the new ones (highlighted)
  recap?: boolean; // show ticks: the summary scene
};

const NAVY = "#0B1F3A", LINE = "#2A3E5C", GOLD = "#D4AF37", CREAM = "#F8F4E8", INK = "#0B1F3A";
const MUTED = "#9AA6B8", RED = "#E5584F", GREEN = "#2E9E6B", SKIN = "#B9774A", FONT = "Helvetica, Arial, sans-serif";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
type TO = { size?: number; fill?: string; anchor?: "start" | "middle" | "end"; weight?: number };
const t = (x: number, y: number, s: string, o: TO = {}) => {
  const { size = 14, fill = INK, anchor = "start", weight = 400 } = o;
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}" font-family="${FONT}">${esc(s)}</text>`;
};
function wrap(text: string, max: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? cur + " " + w : w;
    if (next.length <= max || !cur) cur = next;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

function teacher(mood: Mood): string {
  const mouth =
    mood === "talk" || mood === "point"
      ? `<ellipse cx="60" cy="51" rx="6" ry="5" fill="#7A2E2E"/><ellipse cx="60" cy="53.5" rx="3.5" ry="2" fill="#E58A8A"/>`
      : mood === "alert"
      ? `<ellipse cx="60" cy="52" rx="4" ry="5" fill="#7A2E2E"/>`
      : `<path d="M49 47 Q60 58 71 47" fill="none" stroke="#5A2A1E" stroke-width="2.4" stroke-linecap="round"/>`;
  const brows =
    mood === "alert"
      ? `<path d="M43 28 L56 31 M77 28 L64 31" stroke="#2B1B17" stroke-width="2.6" stroke-linecap="round"/>`
      : `<path d="M43 30 Q50 26 56 30 M64 30 Q70 26 77 30" fill="none" stroke="#2B1B17" stroke-width="2.4" stroke-linecap="round"/>`;
  // arms
  let arms = `<path d="M30 80 Q18 100 22 124" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><circle cx="22" cy="127" r="7" fill="${SKIN}"/>`;
  if (mood === "point") {
    arms += `<path d="M90 80 Q108 40 126 -2" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><circle cx="128" cy="-7" r="7" fill="${SKIN}"/><path d="M130 -12 L136 -24" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/>`;
  } else if (mood === "wave") {
    arms += `<path d="M90 80 Q112 70 112 38" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><circle cx="112" cy="30" r="8" fill="${SKIN}"/><path d="M106 22 L104 14 M112 21 L112 12 M118 22 L121 14" stroke="${SKIN}" stroke-width="4" stroke-linecap="round"/>`;
  } else if (mood === "thumbs") {
    arms += `<path d="M90 80 Q112 96 108 80" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><rect x="100" y="64" width="16" height="18" rx="7" fill="${SKIN}"/><rect x="104" y="48" width="8" height="20" rx="4" fill="${SKIN}"/>`;
  } else if (mood === "alert") {
    arms += `<path d="M90 80 Q116 78 118 52" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><circle cx="118" cy="46" r="7" fill="${SKIN}"/><path d="M118 40 L118 24" stroke="${SKIN}" stroke-width="5" stroke-linecap="round"/>`;
  } else {
    arms += `<path d="M90 80 Q102 100 98 124" fill="none" stroke="#FFFFFF" stroke-width="15" stroke-linecap="round"/><circle cx="98" cy="127" r="7" fill="${SKIN}"/>`;
  }
  return (
    `<g>` +
    `<path d="M20 150 L28 72 Q60 56 92 72 L100 150 Z" fill="#FFFFFF" stroke="#CBD3E0" stroke-width="2"/>` +
    `<polygon points="46,68 60,96 74,68" fill="#2A9D8F"/>` +
    `<path d="M44 72 Q36 104 56 108" fill="none" stroke="#5B6677" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="109" r="5" fill="#5B6677"/>` +
    arms +
    `<rect x="53" y="52" width="14" height="16" fill="${SKIN}"/>` +
    `<circle cx="34" cy="38" r="5" fill="${SKIN}"/><circle cx="86" cy="38" r="5" fill="${SKIN}"/>` +
    `<circle cx="60" cy="36" r="26" fill="${SKIN}"/>` +
    `<path d="M33 34 Q34 8 60 8 Q86 8 87 34 Q76 20 60 21 Q44 20 33 34 Z" fill="#2B1B17"/>` +
    `<circle cx="50" cy="38" r="3.2" fill="#2B1B17"/><circle cx="70" cy="38" r="3.2" fill="#2B1B17"/>` +
    `<circle cx="50" cy="38" r="9" fill="none" stroke="#2B1B17" stroke-width="2"/><circle cx="70" cy="38" r="9" fill="none" stroke="#2B1B17" stroke-width="2"/><path d="M59 38 L61 38" stroke="#2B1B17" stroke-width="2"/>` +
    brows +
    `<circle cx="42" cy="48" r="4" fill="#E58A8A" opacity="0.45"/><circle cx="78" cy="48" r="4" fill="#E58A8A" opacity="0.45"/>` +
    mouth +
    `</g>`
  );
}

export function buildCartoonSvg(s: CartoonStage): string {
  let board = `<rect x="16" y="76" width="348" height="212" rx="14" fill="${CREAM}" stroke="${GOLD}" stroke-width="3"/>`;
  let y = 106;
  const hasPoints = !!(s.points && s.points.length);
  if (s.title) {
    const big = !hasPoints;
    const tl = wrap(s.title, big ? 20 : 34);
    tl.forEach((l, i) => (board += t(190, big ? 150 + i * 30 : y + i * 22, l, { size: big ? 24 : 17, fill: big ? INK : INK, weight: 700, anchor: "middle" })));
    if (!big) {
      y += tl.length * 22 + 6;
      board += `<line x1="40" y1="${y - 14}" x2="340" y2="${y - 14}" stroke="${GOLD}" stroke-width="2"/>`;
      y += 10;
    }
  }
  const pts = s.points || [];
  const y0 = y;
  let chosen = "";
  for (const size of [14, 13, 12, 11]) {
    const lh = size + 4;
    let yy = y0;
    let part = "";
    pts.forEach((p, i) => {
      const isNew = s.newFrom !== undefined && i >= s.newFrom;
      const ls = wrap(p, Math.floor(286 / (size * 0.55)));
      const h = ls.length * lh + 6;
      if (isNew) part += `<rect x="26" y="${yy - size - 3}" width="328" height="${h + 2}" rx="8" fill="#FFF0B8"/>`;
      if (s.recap) {
        part += `<circle cx="44" cy="${yy - 4}" r="9" fill="${GREEN}"/><path d="M39 ${yy - 4} L43 ${yy} L50 ${yy - 9}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      } else {
        part += `<circle cx="42" cy="${yy - 4}" r="5" fill="${isNew ? RED : GOLD}"/>`;
      }
      ls.forEach((l, j) => (part += t(60, yy + j * lh, l, { size, weight: isNew ? 700 : 400 })));
      yy += h + 5;
    });
    chosen = part;
    if (yy <= 280) break;
  }
  board += chosen;

  // speech bubble
  const sl = wrap(s.say, 28);
  let bubble = `<polygon points="131,340 111,350 131,360" fill="#FFFFFF" stroke="${GOLD}" stroke-width="2"/>` +
    `<rect x="128" y="302" width="238" height="124" rx="18" fill="#FFFFFF" stroke="${GOLD}" stroke-width="2.5"/>` +
    `<polygon points="130,341 114,350 130,359" fill="#FFFFFF"/>`;
  const bs = sl.length > 5 ? 12 : 13.5;
  const startY = 302 + 62 - (sl.length * (bs + 4)) / 2 + bs - 2;
  sl.forEach((l, i) => (bubble += t(247, startY + i * (bs + 4), l, { size: bs, anchor: "middle", weight: 600 })));

  return (
    `<svg width="380" height="460" viewBox="0 0 380 460" xmlns="http://www.w3.org/2000/svg">` +
    `<rect width="380" height="460" fill="${NAVY}"/>` +
    t(190, 48, s.label, { size: s.label.length > 24 ? 17 : 22, fill: GOLD, weight: 700, anchor: "middle" }) +
    `<line x1="60" y1="64" x2="320" y2="64" stroke="${LINE}" stroke-width="1.5"/>` +
    board +
    `<g transform="translate(14,298) scale(0.85)">${teacher(s.mood)}</g>` +
    bubble +
    t(190, 448, "Faith and Focus Academy", { size: 10, fill: MUTED, anchor: "middle" }) +
    `</svg>`
  );
}
