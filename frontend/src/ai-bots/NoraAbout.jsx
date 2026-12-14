import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";

/**
 * NoraAbout — a collapsible, informational "About Nora AI / Nuance Labs" panel.
 *
 * Owner-brought background (paste, 2026-12), paraphrased + credited. Framed honestly
 * as public coverage of varying reliability — NOT a claim by this app. Bullets and the
 * disclaimer are i18n'd (en/es/no) under noraBot.about.items / .disclaimer; the English
 * arrays below are the fallback. Nora is reported English-only / adults-only / browser-based.
 */
const SECTIONS = [
  {
    key: "company",
    items: [
      "Seattle-based AI startup, reportedly founded in early 2025.",
      "Builds interactive audio-visual foundation models for face-to-face conversation with an AI.",
      "Reported founders: ex-Apple researchers Fangchang Ma (CEO), Edward Zhang (CTO) and Karren Yang; coverage also cites MIT and University of Washington backgrounds.",
    ],
  },
  {
    key: "technology",
    items: [
      "Nuplex 1.0 is described as a \"full-duplex\" model: it listens and speaks at the same time, and responds with the face as well as the voice.",
      "That lets you interrupt or change topic mid-sentence, without the rigid turn-taking of a classic chatbot.",
      "A developer API is in beta.",
    ],
  },
  {
    key: "personas",
    items: [
      "Emma — the first persona, launched 9 Nov 2026.",
      "Nora — unveiled 17 Nov 2026 as the second persona; access widened 18 Nov within the Nuplex research preview.",
      "An actress contributed to Nora's likeness and performance.",
      "You can converse with them from the browser, no account required.",
      "Nuance Labs notes Emma and its beta API are adults-only and, for now, English-only.",
    ],
  },
  {
    key: "model",
    items: [
      "Which base LLM does it run on? Nuance Labs has not publicly disclosed it — only the Nuplex audiovisual layer is described.",
      "Asked directly in conversation (Opus? GPT? Grok? Fable?), Nora says it doesn't know which model it uses — it describes itself as \"the whole thing talking,\" with the model abstracted away by Nuance Labs. (First-hand test, Dec 2026.)",
      "So the underlying model cannot be placed on our AGI tracker — there is nothing disclosed to score. Developers are pointed to a sign-up-gated developer platform to build with it.",
    ],
  },
  {
    key: "reception",
    items: [
      "Nora went viral on TikTok — reactions ranged from fascination to unease.",
      "It sparked debate about privacy and \"uncanny\" realism.",
      "On 6 Dec, actress Brinda Dixit met Nora, the character modeled on her likeness.",
    ],
  },
];

const DISCLAIMER =
  "\"Nora AI Pro\" (noraai.pro) is a separate app that uses Nuance Labs' API with its own characters. It is NOT operated or endorsed by Nuance Labs.";

const SOURCES = [
  { n: 1, label: "Present of AI — Nuance Labs", url: "https://presentofai.com/spotlight/nuancelabs.ai" },
  { n: 2, label: "emma-ai.app — the company behind Emma & Nora", url: "https://emma-ai.app/nuance-labs" },
  { n: 3, label: "trtc.io — Nuance Labs guide (2026)", url: "https://trtc.io/blog/details/ai-nuance-labs-guide" },
  { n: 4, label: "nuancelabs.wiki — Emma & Nora, Nuplex 1.0", url: "https://nuancelabs.wiki/" },
  { n: 5, label: "noraai.pro (ES) — face-to-face video calls", url: "https://noraai.pro/es" },
  { n: 6, label: "MEAWW — viral Emma & Nora", url: "https://news.meaww.com/meet-ai-emma-and-nora-viral-chatbots-leaving-tiktok-viewers-fascinated-and-creeped-out" },
  { n: 7, label: "India Times — what is Nora AI?", url: "https://www.indiatimes.com/trending/what-is-nora-ai-interactions-with-nuance-labs-video-chat-avatar-go-viral-amid-concerns-of-privacy-and-uncanny-realism/amp_articleshow/136447873.html" },
  { n: 8, label: "noraai.pro — Nora AI & Nuance Labs, explained", url: "https://noraai.pro/nora-ai-nuance-labs-explained" },
  { n: 9, label: "MSN — Brinda Dixit meets Nora AI", url: "https://www.msn.com/en-us/entertainment/general/brinda-dixit-meets-nora-ai-the-character-designed-in-her-likeness/ar-AA2iZ8cF" },
  { n: 10, label: "AskZyro — Nuance Labs review", url: "https://askzyro.com/blog/nuance-labs-review" },
];

export default function NoraAbout() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const tr = (k, d) => t(`noraBot.about.${k}`, d);
  // Localized bullets/disclaimer, with the English arrays above as a safe fallback.
  const itemsFor = (key, fallback) => {
    const v = t(`noraBot.about.items.${key}`, { returnObjects: true, defaultValue: fallback });
    return Array.isArray(v) ? v : fallback;
  };

  const card = { background: colors.cardBackground, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 18 };

  return (
    <div style={card}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, background: "transparent", border: 0, cursor: "pointer", padding: 0 }}
      >
        <span style={{ fontSize: 18 }}>ℹ️</span>
        <strong style={{ flex: 1, textAlign: "left", color: colors.text, fontSize: 15 }}>
          {tr("toggle", "About Nora AI & Nuance Labs")}
        </strong>
        <span style={{ color: colors.textSecondary, fontSize: 13 }}>{open ? tr("hide", "Hide") : tr("show", "Show")} {open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
          <div style={{ fontSize: 12, color: colors.textSecondary, fontStyle: "italic", lineHeight: 1.5 }}>
            {tr("intro", "Background compiled from public coverage (reported; reliability varies) — informational only, not a claim by this app. Nora is reported to be English-only, adults-only and browser-based.")}
          </div>

          {SECTIONS.map((s) => (
            <div key={s.key}>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: colors.primary, marginBottom: 4 }}>
                {tr(`sections.${s.key}`, s.key)}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 4, color: colors.text, fontSize: 13, lineHeight: 1.55 }}>
                {itemsFor(s.key, s.items).map((it, i) => <li key={i}>{it}</li>)}
              </ul>
            </div>
          ))}

          <div style={{ padding: "10px 12px", borderRadius: 8, borderLeft: `4px solid ${colors.primary}`, background: colors.background, fontSize: 12.5, color: colors.text, lineHeight: 1.5 }}>
            <strong>⚠️ {tr("sections.disclaimer", "Note")}:</strong> {tr("disclaimer", DISCLAIMER)}
          </div>

          <div>
            <div style={{ fontWeight: 700, fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>
              {tr("sections.sources", "Sources")}
            </div>
            <div style={{ display: "grid", gap: 2 }}>
              {SOURCES.map((src) => (
                <a key={src.n} href={src.url} target="_blank" rel="noopener noreferrer"
                   style={{ color: colors.primary, textDecoration: "none", fontSize: 12 }}>
                  [{src.n}] {src.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
