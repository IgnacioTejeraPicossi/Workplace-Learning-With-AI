import React from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "./ThemeContext";
import NoraDialogue from "./andres-robot/NoraDialogue";

/**
 * Nora AI — first bot of the "AI Bots" hub (spun out of the Andrés the Robot
 * "Nora" tab, 2026-12-11). A standalone module so future external AI bots can be
 * added as siblings and the owner can build tests/apps on their APIs.
 *
 * The interaction itself is the supervised relay already built: Andrés (the
 * user's companion) drafts each turn, the user approves/edits and relays it to
 * the real Nora (Nuance Labs, no open API / sign-up-gated), then pastes her reply
 * back — or a clearly-labelled simulated Nora answers. Backend is unchanged
 * (`/api/andres/nora/*`). No credentials are ever entered here.
 */
export default function NoraBot() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const tr = (k, d) => t(`noraBot.${k}`, d);

  return (
    <div style={{ padding: "0 0 24px" }}>
      {/* Module header — consistent with the other agent modules */}
      <div style={{
        background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)",
        color: "#fff", padding: "22px 28px", borderRadius: 0,
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, opacity: 0.85, textTransform: "uppercase" }}>
          {tr("badge", "Workplace Learning With AI · AI Bots · 2026")}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6 }}>
          <span style={{ fontSize: 34 }}>🤝</span>
          <div>
            <h1 style={{ margin: 0, fontSize: 26 }}>{tr("moduleTitle", "Nora AI")}</h1>
            <div style={{ fontSize: 14, opacity: 0.92 }}>{tr("moduleSubtitle", "An external conversational AI (Nuance Labs) — Andrés converses with her, supervised by you")}</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 28px", maxWidth: 1100, margin: "0 auto" }}>
        <NoraDialogue />
      </div>
    </div>
  );
}
