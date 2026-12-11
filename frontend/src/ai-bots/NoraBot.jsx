import React from "react";
import { useTranslation } from "react-i18next";
import NoraDialogue from "../andres-robot/NoraDialogue";
import BotShell from "./BotShell";
import NoraAbout from "./NoraAbout";
import { getBot } from "./botsRegistry";

/**
 * Nora AI — first bot of the "AI Bots" hub.
 *
 * The interaction is the supervised relay already built: Andrés drafts each turn,
 * the user approves/edits and relays it to the real Nora (Nuance Labs, API gated
 * behind a sign-up), then pastes her reply back — or a clearly-labelled simulated
 * Nora answers. Backend is unchanged (`/api/andres/nora/*`). No credentials here.
 */
export default function NoraBot() {
  const { t } = useTranslation("common");
  return (
    <BotShell
      bot={getBot("nora-ai")}
      title={t("noraBot.moduleTitle", "Nora AI")}
      subtitle={t("noraBot.moduleSubtitle", "An external conversational AI (Nuance Labs) — Andrés converses with her, supervised by you")}
    >
      <div style={{ display: "grid", gap: 16 }}>
        <NoraAbout />
        <NoraDialogue />
      </div>
    </BotShell>
  );
}
