// ─────────────────────────────────────────────────────────────────────────────
// AI Bots hub — registry (single source of truth)
// ─────────────────────────────────────────────────────────────────────────────
// Add a bot HERE and it appears automatically in the "AI Bots" sidebar group
// (Sidebar.jsx reads this) and is routable (App.jsx checks BOT_KEYS). Then map
// its component in AiBotsRouter.jsx. Full recipe: docs/ai-bots-add-a-bot.md.
//
// Descriptor fields:
//   key        unique section id (also the sidebar item key + route). kebab-case.
//   labelKey   i18n key for the sidebar label (add it to common.json `sidebar`).
//   icon       Sidebar.jsx Icon name (add the emoji to its `icons` map if new).
//   emoji      emoji shown in the module header (BotShell).
//   url        external bot URL (optional) — rendered as an "Open bot" link.
//   apiStatus  "none" | "signup" | "available"
//                none      → no programmatic API (manual / relay only)
//                signup    → an API exists but is gated behind a sign-up (e.g. Nora)
//                available → an API is configured and usable (build apps/tests on it)
// ─────────────────────────────────────────────────────────────────────────────

export const AI_BOTS = [
  {
    key: "nora-ai",
    labelKey: "sidebar.noraAi",
    icon: "handshake",
    emoji: "🤝",
    url: "https://app.nuancelabs.ai",
    apiStatus: "signup",
  },
  {
    // Multilingual video avatar (Tavus CVI) — the answer to Nora being
    // English-only: understands & replies by voice in Norwegian, Spanish, English.
    key: "tavus-multilingual",
    labelKey: "sidebar.tavusMultilingual",
    icon: "clapper",
    emoji: "🎬",
    url: "https://platform.tavus.io",
    apiStatus: "signup",
  },
  // ── Add the next bot below (copy the block above) ──
  // {
  //   key: "my-bot",
  //   labelKey: "sidebar.myBot",
  //   icon: "robot",
  //   emoji: "🤖",
  //   url: "https://example.ai",
  //   apiStatus: "none",
  // },
];

export const BOT_KEYS = AI_BOTS.map((b) => b.key);
export const getBot = (key) => AI_BOTS.find((b) => b.key === key) || null;
