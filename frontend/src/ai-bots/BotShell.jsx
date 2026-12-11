import React from "react";
import { useTranslation } from "react-i18next";

/**
 * BotShell — the shared chrome for every "AI Bots" module.
 *
 * Renders the gradient module header (badge, emoji, title, subtitle), an API-status
 * chip, and an optional "Open bot" external link, then your body as children.
 * Compose it in each bot module so the hub stays visually consistent and a new bot
 * only has to supply its body. See docs/ai-bots-add-a-bot.md.
 *
 * Props: bot (registry descriptor), title, subtitle, children.
 */
const STATUS = {
  none:      { emoji: "⛓️", color: "#6b7280", bg: "#f3f4f6" },
  signup:    { emoji: "🔑", color: "#92400e", bg: "#fef3c7" },
  available: { emoji: "🟢", color: "#065f46", bg: "#ecfdf5" },
};

export default function BotShell({ bot, title, subtitle, children }) {
  const { t } = useTranslation("common");
  const status = bot?.apiStatus || "none";
  const st = STATUS[status] || STATUS.none;

  return (
    <div style={{ padding: "0 0 24px" }}>
      <div style={{ background: "linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)", color: "#fff", padding: "22px 28px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, opacity: 0.85, textTransform: "uppercase" }}>
          {t("aiBots.badge", "Workplace Learning With AI · AI Bots · 2026")}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 34 }}>{bot?.emoji || "🤖"}</span>
          <div style={{ flex: 1, minWidth: 180 }}>
            <h1 style={{ margin: 0, fontSize: 26 }}>{title}</h1>
            {subtitle && <div style={{ fontSize: 14, opacity: 0.92 }}>{subtitle}</div>}
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <span title={t("aiBots.apiStatusHint", "Whether this bot exposes a programmatic API")}
                  style={{ padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 700, background: st.bg, color: st.color }}>
              {st.emoji} {t(`aiBots.apiStatus.${status}`, status)}
            </span>
            {bot?.url && (
              <a href={bot.url} target="_blank" rel="noopener noreferrer"
                 style={{ background: "rgba(255,255,255,0.2)", color: "#fff", padding: "6px 12px", borderRadius: 8, textDecoration: "none", fontWeight: 600, fontSize: 13 }}>
                ↗ {t("aiBots.openBot", "Open bot")}
              </a>
            )}
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 28px", maxWidth: 1100, margin: "0 auto" }}>
        {children}
      </div>
    </div>
  );
}
