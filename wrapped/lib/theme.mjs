// Shared by /api/vibe and /api/wrap: turns anything (AI output or a browser-sent theme)
// into a safe theme. Colours must be hex; every card's text passes WCAG AA (4.5:1).
export const EFFECTS = ["snow", "confetti", "lightning", "swoosh", "sparkle", "none"];
const INK = "#2A1033", WHITE = "#FFFFFF";
const HEX = /^#[0-9a-fA-F]{6}$/;

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }
const bestText = (bg) => (contrast(bg, INK) >= contrast(bg, WHITE) ? INK : WHITE);
const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

export function safeTheme(t) {
  if (!t || typeof t !== "object") return null;
  const bg = HEX.test(t.page) ? t.page.toUpperCase() : null;
  const cards = (Array.isArray(t.cards) ? t.cards : [])
    .map((c) => {
      const b = HEX.test(c?.bg) ? c.bg.toUpperCase() : null;
      if (!b) return null;
      let fg = HEX.test(c?.text) ? c.text.toUpperCase() : bestText(b);
      if (contrast(b, fg) < 4.5) fg = bestText(b);
      return [b, fg];
    })
    .filter(Boolean)
    .slice(0, 6);
  if (!bg || cards.length < 3) return null;
  while (cards.length < 6) cards.push(cards[cards.length % 3]);
  return {
    name: clean(t.name, 32).toLowerCase() || "my vibe",
    emoji: clean(t.emoji, 4) || "✨",
    bg,
    dark: lum(bg) < 0.18,
    fx: EFFECTS.includes(t.effect) && t.effect !== "none" ? t.effect : null,
    voice: clean(t.voice, 200),
    cards
  };
}

export const THEME_TOOL = {
  name: "design_theme",
  description: "Design a colour theme, effect, and writing voice for a person's year-in-review story.",
  input_schema: {
    type: "object",
    properties: {
      name: { type: "string", description: "A fun lowercase name for the vibe, 2 to 4 words. Never a real person's or character's name." },
      emoji: { type: "string", description: "One emoji that fits." },
      page: { type: "string", description: "Page background colour, hex like #FFD6E8." },
      cards: {
        type: "array", minItems: 6, maxItems: 6,
        description: "Six story card colour pairs. Text must be very readable on its background (high contrast).",
        items: { type: "object", properties: { bg: { type: "string", description: "hex" }, text: { type: "string", description: "hex" } }, required: ["bg", "text"] }
      },
      effect: { type: "string", enum: EFFECTS, description: "The animated effect that best fits." },
      voice: { type: "string", description: "How the story should be written in this vibe, one sentence, max 30 words." }
    },
    required: ["name", "emoji", "page", "cards", "effect", "voice"]
  }
};
