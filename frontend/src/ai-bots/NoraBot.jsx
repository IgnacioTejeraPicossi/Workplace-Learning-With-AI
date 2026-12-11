import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import NoraDialogue from "../andres-robot/NoraDialogue";
import NoraLive from "./NoraLive";
import BotShell from "./BotShell";
import NoraAbout from "./NoraAbout";
import { getBot } from "./botsRegistry";

/**
 * Nora AI — first bot of the "AI Bots" hub. Two modes:
 *  • Relay (default, no credits): Andrés drafts → you approve/relay → paste Nora's
 *    reply (or a labelled simulated reply). Backend `/api/andres/nora/*`.
 *  • Live (beta): the real Nuance Live avatar (WebRTC) for DEMOS with test content.
 *    Backend `/api/nora/*` mints the token; spends credits → mounted only on demand.
 */
export default function NoraBot() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const [mode, setMode] = useState("relay"); // relay | live

  const tab = (key, label) => (
    <button
      key={key}
      onClick={() => setMode(key)}
      style={{
        border: `1px solid ${mode === key ? colors.primary : colors.border}`,
        background: mode === key ? colors.primary : "transparent",
        color: mode === key ? "#fff" : colors.text,
        borderRadius: 8, padding: "7px 14px", fontWeight: 600, fontSize: 13, cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  return (
    <BotShell
      bot={getBot("nora-ai")}
      title={t("noraBot.moduleTitle", "Nora AI")}
      subtitle={t("noraBot.moduleSubtitle", "A real-time avatar AI (Nuance Labs) — talk to her live, or relay messages with an on-board draft assistant")}
    >
      <div style={{ display: "grid", gap: 16 }}>
        <NoraAbout />
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {tab("relay", "🤝 " + t("noraBot.modes.relay", "Supervised relay"))}
          {tab("live", "🎭 " + t("noraBot.modes.live", "Live avatar (beta)"))}
        </div>
        {mode === "relay" ? <NoraDialogue /> : <NoraLive />}
      </div>
    </BotShell>
  );
}
