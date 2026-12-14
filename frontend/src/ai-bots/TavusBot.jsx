import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import BotShell from "./BotShell";
import { getBot } from "./botsRegistry";
import {
  getTavusConfig, createTavusConversation, endTavusConversation,
  saveTavusSession, listTavusSessions, deleteTavusSession,
} from "../api";

/**
 * Tavus Multilingual — second AI Bot (below Nora AI). A real-time video avatar
 * (Tavus CVI) that understands and replies by VOICE in Norwegian, Spanish and
 * English — the multilingual answer to Nora being English-only.
 *
 * Flow (mirrors NoraLive): our backend holds the secret TAVUS_API_KEY, creates
 * the conversation (`POST /api/tavus/conversation`) and returns only the
 * `conversation_url` (a Daily-backed room). The browser joins it with the Daily
 * SDK (loaded from the CDN at runtime, like Nora's SDK). A `room_url` is also
 * returned as a no-SDK fallback (opens in a new tab). Demo/test content only.
 */
const DAILY_SDK = "https://esm.sh/@daily-co/daily-js@0.90.0";
const ALL_LANGS = ["no", "es", "en"]; // first picked = the language that opens

export default function TavusBot() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const tr = (k, d) => t(`tavusBot.${k}`, d);

  const [cfg, setCfg] = useState(null);           // {configured, has_pal, ...}
  const [langs, setLangs] = useState(["no"]);      // ordered; first opens
  const [context, setContext] = useState("");
  const [greeting, setGreeting] = useState("");
  const [maxMinutes, setMaxMinutes] = useState(5);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [status, setStatus] = useState("idle");    // idle|creating|live|ended|error
  const [error, setError] = useState("");
  const [roomUrl, setRoomUrl] = useState("");
  const [embedFailed, setEmbedFailed] = useState(false);
  const [log, setLog] = useState([]);              // practice-log entries

  const frameRef = useRef(null);      // Daily call frame
  const containerRef = useRef(null);  // where the avatar iframe mounts
  const convIdRef = useRef(null);
  const startedAtRef = useRef(null);  // for the practice log
  const langsRef = useRef([]);
  const savedRef = useRef(false);     // save the session exactly once

  const refreshLog = async () => {
    try { const r = await listTavusSessions(); setLog((r && r.sessions) || []); } catch { /* noop */ }
  };

  useEffect(() => {
    let alive = true;
    getTavusConfig().then((c) => { if (alive) setCfg(c); }).catch(() => {});
    refreshLog();
    return () => {
      alive = false;
      teardown(); // leave any live call if the user navigates away
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save one conversation's metadata (no media) to the practice log, exactly once.
  const saveSession = async (reason) => {
    if (savedRef.current || !startedAtRef.current) return;
    savedRef.current = true;
    try {
      await saveTavusSession({
        conversation_id: convIdRef.current || "",
        languages: langsRef.current || [],
        persona: (cfg && (cfg.has_pal ? "PAL" : cfg.face_id)) || "",
        started_at: startedAtRef.current,
        ended_at: new Date().toISOString(),
        reason: String(reason || ""),
      });
      refreshLog();
    } catch { /* best effort */ }
  };

  const teardown = async () => {
    saveSession("left"); // safety net if the user navigated away without hanging up
    try { await frameRef.current?.leave?.(); } catch { /* noop */ }
    try { frameRef.current?.destroy?.(); } catch { /* noop */ }
    frameRef.current = null;
    const id = convIdRef.current;
    convIdRef.current = null;
    if (id) { try { await endTavusConversation(id); } catch { /* best effort */ } }
  };

  const toggleLang = (code) => {
    setLangs((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  const start = async () => {
    setError(""); setEmbedFailed(false); setRoomUrl(""); setStatus("creating");
    const chosen = langs.length ? langs : ["en"];
    startedAtRef.current = new Date().toISOString();
    langsRef.current = chosen;
    savedRef.current = false;
    // Timers + billing start the moment the conversation is created, so get the
    // mic-permission prompt out of the way FIRST — then create + join quickly and
    // the free minutes aren't spent watching an "Allow microphone?" dialog.
    try {
      const probe = await navigator.mediaDevices.getUserMedia({ audio: true });
      probe.getTracks().forEach((tk) => tk.stop());
    } catch { /* denied/unsupported — Daily will prompt again at join time */ }
    try {
      const res = await createTavusConversation({
        languages: chosen,
        context: context.trim(),
        greeting: greeting.trim(),
        max_seconds: Math.max(60, maxMinutes * 60),
      });
      convIdRef.current = res?.conversation_id || null;
      setRoomUrl(res?.room_url || "");
      const url = res?.conversation_url;
      if (!url) throw new Error("No conversation URL returned");
      await joinWithDaily(url);
      setStatus("live");
    } catch (e) {
      setError(friendlyError(e));
      setStatus("error");
    }
  };

  const joinWithDaily = async (url) => {
    // Step 1 — load the SDK + mount the frame. A failure HERE means we truly
    // can't embed (CDN blocked, etc.) → show the hosted-room fallback link.
    let Daily;
    try {
      // The import is hidden in a Function so CRA/webpack doesn't try to bundle it.
      const dynamicImport = new Function("u", "return import(u)");
      const mod = await dynamicImport(DAILY_SDK);
      Daily = mod.default || mod;
      if (!Daily || typeof Daily.createFrame !== "function") {
        throw new Error("Daily SDK did not expose createFrame");
      }
    } catch (e) {
      setEmbedFailed(true);
      throw e;
    }
    const frame = Daily.createFrame(containerRef.current, {
      showLeaveButton: true,
      iframeStyle: { width: "100%", height: "480px", border: "0", borderRadius: "12px" },
    });
    frameRef.current = frame;
    // The call ended (cap reached, persona hung up, or the user left) — not an error.
    frame.on("left-meeting", () => { setStatus("ended"); saveSession("ended"); teardown(); });
    // Step 2 — join. A rejection here is a call problem, not an embed problem,
    // so don't flip to the "couldn't embed" fallback; surface a friendly error.
    // Camera off by default (privacy — you just talk); mic stays on.
    await frame.join({ url, startVideoOff: true });
  };

  const hangUp = async () => { setStatus("ended"); await saveSession("hangup"); await teardown(); };

  const friendlyError = (e) => {
    // Robustly extract a message (Daily/fetch errors may be objects, not Errors).
    let msg = "";
    if (e && typeof e.message === "string") msg = e.message;
    else if (typeof e === "string") msg = e;
    else { try { msg = JSON.stringify(e); } catch { msg = ""; } }
    if (msg === "[object Object]" || msg === "{}") msg = "";
    if (msg.includes("503")) return tr("notConfigured", "Live mode is not configured on the server (TAVUS_API_KEY is missing).");
    if (msg.includes("tavus:400")) return tr("errFace", "Tavus needs a face or persona (PAL). Set TAVUS_FACE_ID or TAVUS_PAL_ID on the server.");
    if (msg.includes("402") || msg.includes("429")) return tr("errMinutes", "Out of Tavus minutes for now — the free tier includes only ~20–25 minutes.");
    if (msg.includes("401") || msg.includes("403")) return tr("errAuth", "Tavus rejected the API key. Check TAVUS_API_KEY on the server.");
    return msg || tr("errGeneric", "Something went wrong starting the conversation.");
  };

  const removeLog = async (id) => { try { await deleteTavusSession(id); refreshLog(); } catch { /* noop */ } };
  const fmtDate = (iso) => { try { return new Date(iso).toLocaleString(); } catch { return iso || ""; } };
  const fmtDur = (a, b) => {
    try {
      const s = Math.max(0, Math.round((new Date(b) - new Date(a)) / 1000));
      return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
    } catch { return ""; }
  };

  const bot = getBot("tavus-multilingual");
  const card = { background: colors.cardBackground, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 16 };
  const live = status === "live" || status === "creating";
  const notConfigured = cfg && cfg.configured === false;

  return (
    <BotShell
      bot={bot}
      title={t("sidebar.tavusMultilingual", "Tavus Multilingual")}
      subtitle={tr("moduleSubtitle", "A real-time video avatar (Tavus CVI) you can talk to by voice in Norwegian, Spanish and English")}
    >
      <div style={{ display: "grid", gap: 16 }}>
        {/* Honesty / scope banner */}
        <div style={{ ...card, borderLeft: `4px solid ${colors.primary}` }}>
          <strong style={{ color: colors.text }}>ℹ️ {t("aiBots.about", "About this bot")}</strong>
          <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
            {tr("about", "Tavus CVI is a cloud video-avatar API. Unlike Nora (English-only), it understands and replies in many languages — Norwegian, Spanish and English are all supported. Demo / test content only: the free tier includes only ~20–25 conversational minutes, so keep calls short. Your mic streams to Tavus to run the avatar; the camera stays off by default.")}
          </p>
        </div>

        {notConfigured && (
          <div style={{ ...card, borderLeft: "4px solid #f59e0b" }}>
            <strong style={{ color: colors.text }}>🔑 {tr("setupTitle", "Not configured yet")}</strong>
            <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
              {tr("setupBody", "Live mode needs a Tavus account. Create an API key in the Tavus portal and set TAVUS_API_KEY on the server (never commit it). Optionally set TAVUS_FACE_ID (a stock face like r4b03c679d42) or TAVUS_PAL_ID (a persona you created). Then do a full backend restart.")}
            </p>
          </div>
        )}

        {/* Controls */}
        {!live && status !== "ended" && (
          <div style={{ ...card, display: "grid", gap: 14 }}>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13, color: colors.text, marginBottom: 6 }}>
                🌍 {tr("langsLabel", "Languages (the first one opens the conversation)")}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {ALL_LANGS.map((code) => {
                  const on = langs.includes(code);
                  const order = langs.indexOf(code) + 1;
                  return (
                    <button key={code} onClick={() => toggleLang(code)}
                      style={{
                        border: `1px solid ${on ? colors.primary : colors.border}`,
                        background: on ? colors.primary : "transparent",
                        color: on ? "#fff" : colors.text,
                        borderRadius: 999, padding: "6px 14px", fontWeight: 600, fontSize: 13, cursor: "pointer",
                      }}>
                      {on ? `${order}. ` : ""}{tr(`lang.${code}`, code.toUpperCase())}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <label style={{ fontSize: 13, color: colors.text }}>
                ⏱️ {tr("maxLabel", "Auto-end after")}{" "}
                <select value={maxMinutes} onChange={(e) => setMaxMinutes(Number(e.target.value))}
                  style={{ padding: "5px 8px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text }}>
                  {[3, 5, 10].map((m) => <option key={m} value={m}>{m} min</option>)}
                </select>
                <span style={{ marginLeft: 8, fontSize: 11, color: colors.textSecondary }}>
                  {tr("maxNote", "The cap starts when the call is created — join promptly so setup doesn't eat it.")}
                </span>
              </label>
              <button onClick={() => setShowAdvanced((s) => !s)}
                style={{ background: "transparent", border: `1px solid ${colors.border}`, color: colors.textSecondary, borderRadius: 8, padding: "5px 10px", fontSize: 12, cursor: "pointer" }}>
                {showAdvanced ? "▲" : "▼"} {tr("advanced", "Advanced")}
              </button>
            </div>

            {showAdvanced && (
              <div style={{ display: "grid", gap: 10 }}>
                <label style={{ fontSize: 12, color: colors.textSecondary }}>
                  {tr("contextLabel", "Context / instructions (used when no custom persona is set)")}
                  <textarea value={context} onChange={(e) => setContext(e.target.value)} rows={2}
                    placeholder={tr("contextPlaceholder", "e.g. You are a friendly QA testing tutor. Keep answers short.")}
                    style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text, fontSize: 13, resize: "vertical" }} />
                </label>
                <label style={{ fontSize: 12, color: colors.textSecondary }}>
                  {tr("greetingLabel", "Custom greeting (optional)")}
                  <input value={greeting} onChange={(e) => setGreeting(e.target.value)}
                    placeholder={tr("greetingPlaceholder", "e.g. Hei! Hva vil du øve på i dag?")}
                    style={{ width: "100%", marginTop: 4, padding: "8px 10px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text, fontSize: 13 }} />
                </label>
              </div>
            )}

            <div>
              <button onClick={start} disabled={status === "creating" || !!notConfigured}
                style={{
                  background: notConfigured ? colors.border : colors.primary, color: "#fff", border: 0,
                  borderRadius: 8, padding: "10px 20px", fontWeight: 700, fontSize: 14,
                  cursor: notConfigured ? "not-allowed" : "pointer",
                }}>
                {status === "creating" ? "⏳ " + tr("creating", "Starting…") : "🎬 " + tr("start", "Start conversation")}
              </button>
            </div>
          </div>
        )}

        {/* Avatar surface */}
        {(live || status === "ended") && (
          <div style={{ ...card }}>
            {status === "creating" && (
              <div style={{ padding: "8px 0", fontSize: 13, color: colors.textSecondary }}>
                ⏳ {tr("connecting", "Connecting the avatar… if it doesn't appear here, use the live-room link below.")}
              </div>
            )}
            <div ref={containerRef} style={{ minHeight: live ? 480 : 0, borderRadius: 12, overflow: "hidden" }} />
            {embedFailed && (
              <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 10 }}>
                {tr("embedFailed", "Couldn't embed the avatar here. Open the conversation in a new tab instead:")}
              </p>
            )}
            {live && !embedFailed && (
              <p style={{ fontSize: 12, color: colors.textSecondary, marginTop: 8 }}>
                {tr("permHint", "The embedded player may ask once more to allow microphone/camera — that prompt comes from Tavus.")}
              </p>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap", alignItems: "center" }}>
              {live && (
                <button onClick={hangUp}
                  style={{ background: "#dc2626", color: "#fff", border: 0, borderRadius: 8, padding: "9px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                  📵 {tr("end", "Hang up")}
                </button>
              )}
              {status === "ended" && (
                <button onClick={() => { setStatus("idle"); }}
                  style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "9px 18px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
                  🔄 {tr("again", "New conversation")}
                </button>
              )}
              {roomUrl && (
                <a href={roomUrl} target="_blank" rel="noopener noreferrer"
                   style={{ color: colors.primary, fontSize: 13, fontWeight: 600 }}>
                  ↗ {tr("openRoom", "Open the live room")}
                </a>
              )}
            </div>
          </div>
        )}

        {error && (
          <div style={{ ...card, borderLeft: "4px solid #dc2626", color: colors.text, fontSize: 13 }}>
            ⚠️ {error}
          </div>
        )}

        {/* Practice log — session metadata only (no audio/video/transcript) */}
        {log.length > 0 && (
          <div style={{ ...card }}>
            <strong style={{ color: colors.text }}>📝 {tr("logTitle", "Practice log")}</strong>
            <div style={{ fontSize: 11, color: colors.textSecondary, margin: "2px 0 8px" }}>
              {tr("logNote", "Only language, duration and persona are saved — never audio, video or a transcript.")}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {log.map((s) => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: colors.text, borderTop: `1px solid ${colors.border}`, paddingTop: 8 }}>
                  <span>🎬</span>
                  <span style={{ flex: 1 }}>
                    {fmtDate(s.created_at)} · {(s.languages || []).join("/") || "—"} · {fmtDur(s.started_at, s.ended_at)}
                    {s.persona ? ` · ${s.persona}` : ""}
                  </span>
                  <button onClick={() => removeLog(s.id)}
                    style={{ background: "transparent", border: `1px solid ${colors.border}`, color: colors.textSecondary, borderRadius: 8, padding: "4px 8px", fontSize: 12, cursor: "pointer" }}>
                    🗑 {tr("delete", "Delete")}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </BotShell>
  );
}
