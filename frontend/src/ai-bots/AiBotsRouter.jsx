import React from "react";
import { useTranslation } from "react-i18next";
import NoraBot from "./NoraBot";
import TavusBot from "./TavusBot";

/**
 * AiBotsRouter — renders the active bot module by its section key.
 *
 * App.jsx delegates every `BOT_KEYS` section here, so routing a new bot is just
 * one line in the COMPONENTS map below (+ its registry entry). See
 * docs/ai-bots-add-a-bot.md.
 */
const COMPONENTS = {
  "nora-ai": NoraBot,
  "tavus-multilingual": TavusBot,
  // "my-bot": MyBot,   ← add your bot here
};

export default function AiBotsRouter({ botKey }) {
  const { t } = useTranslation("common");
  const Comp = COMPONENTS[botKey];
  if (Comp) return <Comp />;
  return (
    <div style={{ padding: 28, color: "#6b7280" }}>
      {t("aiBots.notReady", "This bot is registered but not implemented yet.")}
    </div>
  );
}
