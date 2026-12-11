// ─────────────────────────────────────────────────────────────────────────────
// TEMPLATE — copy this file to <YourBot>.jsx to add a new AI Bot module.
// It is NOT routed by itself (filename starts with "_"). See
// docs/ai-bots-add-a-bot.md for the full 5-step recipe.
//
// Steps:
//   1) Add an entry to botsRegistry.js (key, labelKey, icon, emoji, url, apiStatus).
//   2) Add the sidebar label to i18n: common.json `sidebar.<yourLabelKey>` (EN/ES/NO).
//   3) Copy this file → <YourBot>.jsx and fill in the TODOs.
//   4) Map it in AiBotsRouter.jsx: COMPONENTS["<your-key>"] = YourBot.
//   5) (Optional) Backend: copy backend/routers/_bot_template.py.txt and register it.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import BotShell from "./BotShell";
import { getBot } from "./botsRegistry";

export default function TemplateBot() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();

  // TODO: replace "my-bot" with your bot key from botsRegistry.js.
  const bot = getBot("my-bot");
  const [note, setNote] = useState("");

  const card = { background: colors.cardBackground, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 18 };

  return (
    <BotShell
      bot={bot}
      // TODO: add noraBot-style i18n keys for your bot, or inline defaults.
      title={bot?.key || "New bot"}
      subtitle={t("aiBots.templateSubtitle", "Describe what this bot is and how you interact with it.")}
    >
      <div style={{ display: "grid", gap: 14 }}>
        {/* About / honesty panel — state plainly how you reach this bot. */}
        <div style={{ ...card, borderLeft: `4px solid ${colors.primary}` }}>
          <strong style={{ color: colors.text }}>ℹ️ {t("aiBots.about", "About this bot")}</strong>
          <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
            {/* TODO: honest description — API status, what works today, what is simulated. */}
            {t("aiBots.templateAbout", "This is a scaffold. Replace this with the real interaction (chat, API calls, a supervised relay like Nora, etc.).")}
          </p>
        </div>

        {/* TODO: your interaction UI. Example: a scratch note area. */}
        <div style={{ ...card, display: "grid", gap: 8 }}>
          <strong style={{ color: colors.text }}>{t("aiBots.workspace", "Workspace")}</strong>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={4}
            placeholder={t("aiBots.templatePlaceholder", "Scratch area — wire this to your bot's API or relay.")}
            style={{ padding: "10px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text, fontSize: 14, resize: "vertical" }}
          />
        </div>
      </div>
    </BotShell>
  );
}
