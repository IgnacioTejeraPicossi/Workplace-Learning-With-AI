import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import {
  getNoraLiveConfig, getNoraSessionToken, noraWebSearch, getNoraUsage,
  saveNoraTranscript, listNoraTranscripts, deleteNoraTranscript, getAgiProgress,
  searchWlwaiDocs,
} from "../api";

// Characters Nuance offers (docs.nuancelabs.ai/configure/personas).
// 2026-12-21: after Nuance's beta-API relaunch ("upgrades"), the old example
// personas sam/sonia were removed — the live deployment now returns
// 400 persona_unavailable for them and reports it "offers: mira". So mira is
// the only valid id today. If Nuance adds more, read them from the error hint
// ("this deployment offers: …") or the playground and extend this list.
const PERSONAS = ["mira"];

/**
 * NoraLive — real-time avatar (Nuance Live) demo mode for the Nora bot.
 *
 * Flow (docs.nuancelabs.ai): our backend mints a short-lived session token with
 * the secret key; this component loads the Nuance JS SDK (from the CDN at runtime,
 * so the app builds with no extra npm install), creates the conversation and
 * renders the avatar's WebRTC video/voice.
 *
 * SCOPE: demo / TEST content only — see docs/nora-api-due-diligence.md. We default
 * `camera: false` so the user's face is never sent or recorded (only mic voice),
 * which also keeps your face out of Nuance's training data.
 */
const SDK_URL = "https://esm.sh/@nuancelabs/js-sdk@0.40.0";

// A friendly, honest, English demo persona (Nuance Live is English-only).
const DEFAULT_PROMPT =
  "You are Nora, a friendly real-time guide to the \"Workplace Learning With AI\" " +
  "(WLWAI) platform. This is a TEST demo — no real user data. When the user asks " +
  "about the platform or any of its modules, look it up with your WLWAI docs tool " +
  "and answer from what it returns; if you don't find it, say you're not sure " +
  "rather than guessing. You can also search the live web, check the AGI tracker, " +
  "and put key points on screen as cards. Keep answers short and upbeat. You are " +
  "an AI — say so plainly if asked, and don't claim to know which model powers you.";

export default function NoraLive() {
  const { t, i18n } = useTranslation("common");
  const { colors } = useTheme();
  const tr = (k, d) => t(`noraBot.live.${k}`, d);
  const uiLang = (i18n && i18n.language ? String(i18n.language) : "en").slice(0, 2);

  const [configured, setConfigured] = useState(null); // null=loading
  const [status, setStatus] = useState("idle"); // idle|connecting|live|ended
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [endedReason, setEndedReason] = useState("");
  const [toolStatus, setToolStatus] = useState(""); // e.g. "🔎 searching the web…"
  const [cameraOn, setCameraOn] = useState(true); // owner wants the full 4-way exchange
  const [usage, setUsage] = useState(null); // credits/limits from /api/nora/usage
  const [maxMinutes, setMaxMinutes] = useState(3); // auto-end cap (protects credits)
  const [sessions, setSessions] = useState([]); // practice log (saved transcripts)
  const [openLog, setOpenLog] = useState(null); // expanded log entry id
  const [personaId, setPersonaId] = useState("mira"); // character (face/voice)
  const [expressiveness, setExpressiveness] = useState(1); // 0 calm … 2 expressive
  const [noraCard, setNoraCard] = useState(null); // {title, body} Nora pushed onto the screen via show_card
  const [showData, setShowData] = useState(false); // transparency panel (what's saved / what's sent)

  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const convRef = useRef(null);
  const transcriptRef = useRef("");   // latest transcript (avoids stale closure on save)
  const startedAtRef = useRef(null);  // ISO time the call started
  const toolsUsedRef = useRef([]);    // tool names used this call
  const savedRef = useRef(false);     // guard: save each conversation once

  const refreshUsage = () => {
    getNoraUsage().then((u) => setUsage(u)).catch(() => { /* non-fatal */ });
  };
  const refreshLog = () => {
    listNoraTranscripts().then((r) => setSessions((r && r.sessions) || [])).catch(() => {});
  };

  // Save the just-finished conversation to the practice log (once, if non-empty).
  const saveSession = (reason) => {
    if (savedRef.current) return;
    const text = (transcriptRef.current || "").trim();
    if (!text) return;
    savedRef.current = true;
    saveNoraTranscript({
      prompt: prompt.trim(),
      transcript: text,
      tools_used: toolsUsedRef.current,
      camera: cameraOn,
      started_at: startedAtRef.current,
      ended_at: new Date().toISOString(),
      reason: String(reason || ""),
    }).then(refreshLog).catch(() => {});
  };

  useEffect(() => {
    let alive = true;
    getNoraLiveConfig()
      .then((c) => {
        if (!alive) return;
        const ok = !!(c && c.configured);
        setConfigured(ok);
        if (ok) { refreshUsage(); refreshLog(); } // only when a key is set
      })
      .catch(() => { if (alive) setConfigured(false); });
    return () => {
      alive = false;
      // Best-effort: end any live call when leaving the tab (saves credits).
      try { convRef.current?.disconnect?.(); } catch { /* noop */ }
    };
  }, []);

  // Human time (local) for when today's credits renew (Nuance gives ISO UTC).
  const renewsLabel = () => {
    const iso = usage && usage.credits && usage.credits.renews_at;
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch { return ""; }
  };

  // Turn an SDK/backend error into a short, human message (credits, mic, etc.).
  const friendlyError = (e) => {
    const name = (e && e.name) || "";
    const code = (e && e.code) || "";
    const msg = String((e && e.message) || e || "");
    const hay = (msg + " " + code + " " + name).toLowerCase();
    const has = (s) => hay.includes(s);
    if (has("credits_spent") || has(":429:") || (has("429") && has("credit"))) {
      const r = renewsLabel();
      return tr("errCredits", "You've used up today's credits.") +
        (r ? ` ${tr("errRenewsAt", "They renew at")} ${r} (00:00 UTC).` : "");
    }
    if (name === "ActiveSessionError" || has("concurrency") || has(":409:")) {
      return tr("errConcurrency", "Another conversation is still active. End it (or wait a few seconds) and try again.");
    }
    if (has("start_limit")) return tr("errStartLimit", "Too many starts this hour. Wait a little and try again.");
    if (has("capacity")) return tr("errCapacity", "Nuance is busy right now. Try again in a moment.");
    if (name === "MediaAccessError" || has("notallowed") || has("microphone") || has("camera") || has("getusermedia") || has("permission")) {
      return tr("errMedia", "Couldn't access your microphone or camera. Check the browser's site permissions and try again.");
    }
    if (name === "WebRTCUnavailableError" || has("webrtc")) return tr("errWebrtc", "This browser has WebRTC turned off. Enable it or use another browser.");
    if (name === "JoinTimeoutError" || has("jointimeout") || has("timeout")) return tr("errJoin", "Couldn't connect — a VPN or privacy extension may be blocking the call. Try turning it off.");
    if (name === "PolicyCurfewError" || has("curfew")) return tr("errCurfew", "New conversations are paused for now due to policy. Try again later.");
    if (name === "LegalRequiredError" || has("legal")) return tr("errLegal", "The Nuance account hasn't accepted the required agreements.");
    if (name === "MaintenanceError" || has("maintenance")) return tr("errMaintenance", "Nuance is under maintenance. Try again later.");
    if (has("api_not_open") || (has("paused") && has("update"))) {
      return tr("errApiPaused", "Nora is paused for provider maintenance right now (Nuance) — it's not your key or your credits. Try again later; status at platform.nuancelabs.ai");
    }
    if (has("persona_unavailable")) {
      return tr("errPersona", "The selected character isn't available on this Nuance deployment. Pick another from the Character list, or check platform.nuancelabs.ai/playground for the current personas.");
    }
    if (has("503") || has("not configured") || has("nora_api_key")) {
      return tr("notConfigured", "The server has no NORA_API_KEY.");
    }
    return `${tr("errGeneric", "Something went wrong")}: ${msg}`;
  };

  const outOfCredits = !!(usage && usage.available_credits === 0);

  const fmtDate = (iso) => {
    try { return new Date(iso).toLocaleString([], { dateStyle: "short", timeStyle: "short" }); }
    catch { return iso || ""; }
  };
  const fmtDuration = (a, b) => {
    if (!a || !b) return "";
    try {
      const s = Math.max(0, Math.round((new Date(b) - new Date(a)) / 1000));
      const m = Math.floor(s / 60);
      return m ? `${m}m ${s % 60}s` : `${s}s`;
    } catch { return ""; }
  };

  const buildSettings = () => ({
    personality: {
      system_prompt: prompt.trim() || DEFAULT_PROMPT,
      persona_id: personaId, // which character's face/voice
    },
    expressiveness, // 0 (calm) … 2 (expressive); top-level per docs/configure
    interface_setup: {
      // Camera is the user's choice (default on): when off, Nora never uses/records it.
      video: { input: { camera: cameraOn } },
      // Let the persona end the call and stay quiet when the user is thinking.
      runtime_tools: { end_call: true, stay_quiet: true },
      // Tools Nora can call: live web search + the AGI Progress Tracker (both WLWAI).
      delegation: {
        type: "responses",
        responses: {
          instructions:
            "You have four tools. Call wlwai_knowledge FIRST whenever the user asks anything specific about THIS platform (Workplace Learning With AI) — what it does, what a module does, how a feature works — and answer ONLY from the excerpts it returns; if it returns nothing relevant, say you're not sure rather than guessing or inventing features. Call web_search for current events, news, recent facts, prices, or anything needing fresh information from the open internet. Call agi_tracker when the user asks about AGI progress or which AI model is closest to AGI. Call show_card to put a short title + text on the user's screen — a summary, a definition, a small list, or a key takeaway — whenever it helps them follow along; keep talking naturally while you do. For the lookup tools, say you're checking, then answer in one or two short sentences based on what comes back.",
          tools: [
            {
              type: "function",
              name: "wlwai_knowledge",
              description:
                "Searches THIS platform's own documentation (the Workplace Learning With AI modules, features and help) and returns real excerpts. Use it whenever the user asks what the platform or a specific module does, how a feature works, or anything specific about this app — instead of guessing.",
              parameters: {
                type: "object",
                properties: {
                  query: { type: "string", description: "What to look up about the platform or a module." },
                },
                required: ["query"],
              },
            },
            {
              type: "function",
              name: "web_search",
              description:
                "Searches the live web and returns a short, cited answer. Use for news, current events, recent facts, prices, or anything you are unsure about.",
              parameters: {
                type: "object",
                properties: {
                  query: { type: "string", description: "A concise web search query." },
                },
                required: ["query"],
              },
            },
            {
              type: "function",
              name: "agi_tracker",
              description:
                "Looks up this platform's AGI Progress Tracker: the AI models ranked by a 0-100 cognitive-breadth score. Use when the user asks about AGI progress or which model is closest to AGI.",
              parameters: { type: "object", properties: {} },
            },
            {
              type: "function",
              name: "show_card",
              description:
                "Displays a highlighted card on the user's screen with a short title and body. Use it to put a key point, summary, definition, or small list in front of the user while you keep talking.",
              parameters: {
                type: "object",
                properties: {
                  title: { type: "string", description: "A short card title (a few words)." },
                  body: { type: "string", description: "A short body: 1-3 sentences or a few bullet lines." },
                },
                required: ["title", "body"],
              },
            },
          ],
        },
      },
    },
  });

  const start = async () => {
    setError(""); setTranscript(""); setEndedReason(""); setToolStatus(""); setNoraCard(null); setStatus("connecting");
    transcriptRef.current = ""; toolsUsedRef.current = []; savedRef.current = false;
    startedAtRef.current = new Date().toISOString();
    try {
      // Load the SDK at runtime from the CDN. Hiding the import inside a Function
      // keeps webpack/CRA from trying to bundle or resolve the URL at build time;
      // the browser runs a native dynamic import of the ESM module.
      const dynamicImport = new Function("u", "return import(u)");
      const mod = await dynamicImport(SDK_URL);
      const createNuanceConversation = mod.createNuanceConversation || (mod.default && mod.default.createNuanceConversation) || mod.default;
      if (typeof createNuanceConversation !== "function") {
        throw new Error("SDK did not expose createNuanceConversation");
      }
      const conversation = createNuanceConversation({
        // User's choice: when cameraOn is false the SDK never opens the local
        // camera (no prompt, light stays off); when true, Nora sees the user.
        mediaDevices: { cameraEnabled: cameraOn },
        // Auto-end cap so a forgotten call can't drain the day's credits.
        maxSessionSeconds: Math.max(60, maxMinutes * 60),
        token: async () => {
          const r = await getNoraSessionToken(buildSettings());
          if (!r || !r.token) throw new Error("No session token from server");
          return r.token;
        },
      });
      convRef.current = conversation;

      conversation.onChange((event) => {
        if (event.type === "tracks-changed") {
          try {
            conversation.avatar.videoTrack?.attach(videoRef.current);
            conversation.avatar.audioTrack?.attach(audioRef.current);
          } catch { /* noop */ }
        }
        if (event.type === "avatar-presented") {
          setStatus("live");
          // The persona never speaks first — ask it to greet.
          try {
            conversation.sendInterfaceEvent({
              type: "response.create",
              response: { instructions: "Greet the user warmly in one short sentence." },
            });
          } catch { /* noop */ }
        }
        if (event.type === "session-ended") {
          setStatus("ended");
          setEndedReason(String(event.reason || ""));
          saveSession(event.reason); // keep it in the practice log
          refreshUsage(); // credits were just spent — update the panel
        }
      });

      conversation.onInterfaceEvent((event) => {
        if (event.type === "session.output_transcript.delta") {
          const d = String(event.delta || "");
          transcriptRef.current += d;
          setTranscript((prev) => prev + d);
        }
      });

      // Tools: run Nora's tool calls (web search → WLWAI's /api/web-search-ai).
      conversation.onToolCall(async (call) => {
        try {
          if (call.name === "wlwai_knowledge") {
            const q = String((call.arguments && call.arguments.query) || "").trim();
            if (!toolsUsedRef.current.includes("wlwai_knowledge")) toolsUsedRef.current.push("wlwai_knowledge");
            setToolStatus(`📚 ${tr("docsLookup", "Looking it up in the WLWAI docs")}…`);
            const data = await searchWlwaiDocs(q, uiLang, 4);
            setToolStatus("");
            const results = ((data && data.results) || []).map((r) => ({
              source: r.heading && r.heading !== r.doc ? `${r.doc} — ${r.heading}` : r.doc,
              text: String(r.text || "").slice(0, 900),
            }));
            await conversation.sendToolResult(call.callId, {
              note: results.length
                ? "Answer only from these WLWAI documentation excerpts; do not invent features."
                : "No matching platform docs found — tell the user you're not sure rather than guessing.",
              results,
              available_docs: (data && data.index) || [],
            });
            return;
          }
          if (call.name === "web_search") {
            const q = String((call.arguments && call.arguments.query) || "").trim();
            if (!toolsUsedRef.current.includes("web_search")) toolsUsedRef.current.push("web_search");
            setToolStatus(`🔎 ${tr("searching", "Searching the web")}: "${q}"…`);
            const data = await noraWebSearch(q, 5);
            setToolStatus("");
            await conversation.sendToolResult(call.callId, {
              answer: data.answer,
              sources: (data.citations || []).slice(0, 5),
            });
            return;
          }
          if (call.name === "agi_tracker") {
            if (!toolsUsedRef.current.includes("agi_tracker")) toolsUsedRef.current.push("agi_tracker");
            setToolStatus(`📊 ${tr("agiLookup", "Checking the AGI tracker")}…`);
            const items = await getAgiProgress();
            setToolStatus("");
            const ranked = (Array.isArray(items) ? items : [])
              .slice()
              .sort((a, b) => (b.total || 0) - (a.total || 0))
              .slice(0, 5)
              .map((m) => ({ model: m.model, score: m.total, year: m.year }));
            await conversation.sendToolResult(call.callId, {
              scale: "0-100 cognitive breadth (CHC domains); higher = closer to AGI",
              top_models: ranked,
            });
            return;
          }
          if (call.name === "show_card") {
            const title = String((call.arguments && call.arguments.title) || "").slice(0, 120).trim();
            const body = String((call.arguments && call.arguments.body) || "").slice(0, 600).trim();
            if (!toolsUsedRef.current.includes("show_card")) toolsUsedRef.current.push("show_card");
            setNoraCard(title || body ? { title, body } : null);
            await conversation.sendToolResult(call.callId, { shown: true });
            return;
          }
          await conversation.sendToolResult(call.callId, {
            error: { message: `Unknown tool ${call.name}` },
          });
        } catch (e) {
          setToolStatus("");
          await conversation.sendToolResult(call.callId, {
            error: { message: `${call.name} failed` },
          });
        }
      });

      await conversation.connect();
    } catch (e) {
      setError(friendlyError(e));
      setStatus("idle");
      refreshUsage(); // e.g. a credits error — refresh what's left
    }
  };

  const hangUp = async () => {
    try { await convRef.current?.disconnect?.(); } catch { /* noop */ }
    setStatus("ended");
    saveSession("hangup");
    refreshUsage();
  };

  const removeSession = (id) => {
    deleteNoraTranscript(id)
      .then(() => setSessions((s) => s.filter((x) => x.id !== id)))
      .catch(() => {});
  };

  const card = { background: colors.cardBackground, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 16 };
  const live = status === "live" || status === "connecting";

  if (configured === false) {
    return (
      <div style={{ ...card, borderLeft: `4px solid #f59e0b` }}>
        <strong style={{ color: colors.text }}>🔑 {tr("notConfiguredTitle", "Live mode not configured")}</strong>
        <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
          {tr("notConfigured", "The server has no NORA_API_KEY. Create a key at platform.nuancelabs.ai → API keys, add it to the backend .env as NORA_API_KEY (never commit it), and restart the backend.")}
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* Test-content + credits banner */}
      <div style={{ ...card, borderLeft: `4px solid ${colors.primary}` }}>
        <strong style={{ color: colors.text }}>🎭 {tr("title", "Live avatar (beta)")}</strong>
        <p style={{ fontSize: 12.5, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
          ⚠️ {tr("testBanner", "Demo with TEST content only — no real user data (camera is your choice below).")}
          {" "}{tr("creditWarn", "Each conversation spends credits while it runs (plan: ~10 credits, 1 at a time) — keep demos short and hang up when done.")}
        </p>
        {usage && usage.credits && (
          <div style={{ marginTop: 10, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", fontSize: 12.5 }}>
            <span style={{ fontWeight: 700, color: outOfCredits ? "#dc2626" : colors.text }}>
              💳 {tr("creditsLabel", "Credits")}: {usage.credits.remaining}/{usage.limits ? usage.limits.daily_credits : "?"}
            </span>
            {renewsLabel() && (
              <span style={{ color: colors.textSecondary }}>· {tr("renewsLabel", "renews")} {renewsLabel()}</span>
            )}
            {usage.credit_balance > 0 && (
              <span style={{ color: colors.textSecondary }}>· {tr("balanceLabel", "bought")}: {usage.credit_balance}</span>
            )}
            {usage.limits && usage.active_sessions != null && (
              <span style={{ color: colors.textSecondary }}>· {tr("activeLabel", "active")}: {usage.active_sessions}/{usage.limits.concurrent_sessions}</span>
            )}
            <button onClick={refreshUsage} title={tr("refresh", "Refresh")}
              style={{ background: "transparent", border: `1px solid ${colors.border}`, borderRadius: 6, color: colors.textSecondary, cursor: "pointer", fontSize: 11, padding: "2px 7px" }}>↻</button>
          </div>
        )}
      </div>

      {/* Transparency — what's saved locally vs. what's sent to Nuance */}
      <div style={{ ...card, padding: 0, overflow: "hidden" }}>
        <button onClick={() => setShowData((v) => !v)} aria-expanded={showData}
          style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, background: "transparent", border: "none", cursor: "pointer", padding: "12px 16px", color: colors.text, fontSize: 13.5, fontWeight: 700, textAlign: "left" }}>
          <span>🔐 {tr("dataTitle", "What's saved and what's sent?")}</span>
          <span style={{ color: colors.textSecondary }}>{showData ? "▲" : "▼"}</span>
        </button>
        {showData && (
          <div style={{ padding: "0 16px 14px", display: "grid", gap: 10, fontSize: 12.5, color: colors.text, lineHeight: 1.55 }}>
            <div style={{ background: colors.background, border: `1px solid ${colors.border}`, borderLeft: "4px solid #16a34a", borderRadius: 8, padding: "10px 12px" }}>
              <strong style={{ color: "#16a34a" }}>🟢 {tr("dataLocalTitle", "Kept on this platform (text only)")}</strong>
              <p style={{ margin: "4px 0 0", color: colors.textSecondary }}>
                {tr("dataLocal", "Your practice log stores only text: Nora's transcript, your prompt, which tools she used, whether the camera was on (a yes/no flag), and the times. No audio, no video, no images. It stays in this app's database under your account, and you can delete any entry.")}
              </p>
            </div>
            <div style={{ background: colors.background, border: `1px solid ${colors.border}`, borderLeft: "4px solid #dc2626", borderRadius: 8, padding: "10px 12px" }}>
              <strong style={{ color: "#dc2626" }}>🔴 {tr("dataNuanceTitle", "Sent to Nuance Labs (their servers)")}</strong>
              <p style={{ margin: "4px 0 0", color: colors.textSecondary }}>
                {tr("dataNuance", "To generate the avatar, your microphone audio — and your camera video if the camera is on — stream live to Nuance Labs. Per their developer terms, this (your voice, and your face when the camera is on) may be retained and used to train their models. Turning the camera off removes your face, but your voice is still sent. For zero biometric exposure, use the Supervised relay (text) mode instead.")}
              </p>
            </div>
            <span style={{ color: colors.textSecondary, fontSize: 11.5 }}>
              {tr("dataFootnote", "Demo scope: test content only. Don't share real personal, sensitive, or third-party data.")}
            </span>
          </div>
        )}
      </div>

      {/* Persona prompt (editable test content) */}
      <div style={{ ...card, display: "grid", gap: 8 }}>
        <label style={{ fontWeight: 700, fontSize: 13, color: colors.text }}>
          {tr("promptLabel", "Persona instructions (English — test content)")}
        </label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={3}
          disabled={live}
          style={{ padding: "10px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text, fontSize: 13, resize: "vertical" }}
        />
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: colors.text, cursor: live ? "default" : "pointer" }}>
          <input type="checkbox" checked={cameraOn} disabled={live} onChange={(e) => setCameraOn(e.target.checked)} />
          📷 {tr("cameraLabel", "Let Nora see me (turn on my camera)")}
        </label>
        {cameraOn ? (
          <span style={{ fontSize: 11.5, color: "#b45309", lineHeight: 1.5 }}>
            ⚠️ {tr("cameraWarn", "Your face is sent to Nuance and, per their terms, may be used to train their models. Enable only if you accept that.")}
          </span>
        ) : (
          <span style={{ fontSize: 11.5, color: colors.textSecondary, lineHeight: 1.5 }}>
            {tr("cameraOffNote", "Camera off: your face is never opened, sent or recorded (voice only).")}
          </span>
        )}
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: colors.text, flexWrap: "wrap" }}>
          ⏱️ {tr("maxLabel", "Auto-end after")}
          <select value={maxMinutes} disabled={live} onChange={(e) => setMaxMinutes(Number(e.target.value))}
            style={{ padding: "5px 8px", borderRadius: 6, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text }}>
            {[1, 2, 3, 5].map((m) => <option key={m} value={m}>{m} min</option>)}
          </select>
          <span style={{ fontSize: 11.5, color: colors.textSecondary }}>{tr("maxNote", "(protects your credits)")}</span>
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: colors.text, flexWrap: "wrap" }}>
          🎭 {tr("personaLabel", "Character")}
          <select value={personaId} disabled={live} onChange={(e) => setPersonaId(e.target.value)}
            style={{ padding: "5px 8px", borderRadius: 6, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text, textTransform: "capitalize" }}>
            {PERSONAS.map((p) => (
              <option key={p} value={p}>{p}{p === "sam" ? ` (${tr("defaultTag", "default")})` : ""}</option>
            ))}
          </select>
        </label>
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: colors.text, flexWrap: "wrap" }}>
          😊 {tr("exprLabel", "Expressiveness")}
          <input type="range" min={0} max={2} step={0.5} value={expressiveness} disabled={live}
            onChange={(e) => setExpressiveness(Number(e.target.value))} />
          <span style={{ fontSize: 12, color: colors.textSecondary }}>{expressiveness}</span>
        </label>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {status !== "live" && status !== "connecting" ? (
            <button onClick={start} disabled={configured === null || outOfCredits}
              style={{ background: outOfCredits ? colors.border : colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "9px 18px", fontWeight: 700, cursor: outOfCredits ? "not-allowed" : "pointer" }}>
              ▶ {tr("start", "Start conversation")}
            </button>
          ) : (
            <button onClick={hangUp}
              style={{ background: "#dc2626", color: "#fff", border: 0, borderRadius: 8, padding: "9px 18px", fontWeight: 700, cursor: "pointer" }}>
              ⏹ {tr("hangUp", "Hang up")}
            </button>
          )}
          <span style={{ fontSize: 12, color: colors.textSecondary }}>
            {status === "connecting" && tr("connecting", "Connecting… the persona can take ~30s to appear.")}
            {status === "live" && ("🟢 " + tr("statusLive", "Live"))}
            {status === "ended" && ("⏹ " + tr("statusEnded", "Conversation ended") + (endedReason ? ` (${endedReason})` : ""))}
          </span>
          {outOfCredits && (
            <span style={{ fontSize: 12, color: "#dc2626", fontWeight: 600 }}>
              {tr("outOfCredits", "No credits left today.")}{renewsLabel() ? ` ${tr("errRenewsAt", "They renew at")} ${renewsLabel()}.` : ""}
            </span>
          )}
        </div>
        <span style={{ fontSize: 11.5, color: colors.textSecondary }}>
          {tr("micNote", "Your browser will ask for microphone (and camera, if enabled) access. Nora is English-only.")}
        </span>
        <span style={{ fontSize: 11.5, color: colors.textSecondary }}>
          🔎 {tr("toolsNote", "Nora can search the live web and check the AGI tracker when you ask.")}
        </span>
      </div>

      {/* Avatar video + voice */}
      <div style={{ ...card, display: "grid", gap: 10, justifyItems: "center" }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width: "100%", maxWidth: 480, borderRadius: 12, background: "#000", aspectRatio: "4 / 5" }} />
        <audio ref={audioRef} autoPlay />
        {toolStatus && (
          <div style={{ fontSize: 12.5, color: colors.primary, fontWeight: 600 }}>{toolStatus}</div>
        )}
        {noraCard && (
          <div style={{ width: "100%", maxWidth: 560, background: colors.background, border: `2px solid ${colors.primary}`, borderRadius: 10, padding: "12px 14px", position: "relative" }}>
            <button onClick={() => setNoraCard(null)} aria-label={tr("cardClose", "Dismiss")} title={tr("cardClose", "Dismiss")}
              style={{ position: "absolute", top: 6, right: 8, background: "transparent", border: "none", color: colors.textSecondary, fontSize: 16, cursor: "pointer", lineHeight: 1 }}>×</button>
            <div style={{ fontSize: 10.5, letterSpacing: 0.4, textTransform: "uppercase", color: colors.primary, fontWeight: 700, marginBottom: 4 }}>
              📌 {tr("cardTag", "Nora put this on screen")}
            </div>
            {noraCard.title && <div style={{ fontSize: 15, fontWeight: 700, color: colors.text, marginBottom: noraCard.body ? 4 : 0 }}>{noraCard.title}</div>}
            {noraCard.body && <div style={{ fontSize: 13, color: colors.text, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{noraCard.body}</div>}
          </div>
        )}
        {transcript && (
          <div style={{ width: "100%", maxWidth: 560, background: colors.background, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "10px 12px", fontSize: 13, color: colors.text, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
            <strong style={{ fontSize: 12, color: colors.textSecondary }}>{tr("transcript", "Transcript")}</strong>
            <div>{transcript}</div>
          </div>
        )}
      </div>

      {error && (
        <div style={{ ...card, borderLeft: "4px solid #dc2626", color: colors.text, fontSize: 13 }}>
          ⚠️ {error}
        </div>
      )}

      {/* Practice log — saved transcripts (no credits to review) */}
      {sessions.length > 0 && (
        <div style={{ ...card, display: "grid", gap: 10 }}>
          <strong style={{ color: colors.text, fontSize: 14 }}>
            📝 {tr("logTitle", "Practice log")}{" "}
            <span style={{ fontWeight: 400, fontSize: 12, color: colors.textSecondary }}>({sessions.length})</span>
          </strong>
          <div style={{ display: "grid", gap: 8, maxHeight: 360, overflowY: "auto" }}>
            {sessions.map((s) => {
              const isOpen = openLog === s.id;
              const dur = fmtDuration(s.started_at, s.ended_at);
              return (
                <div key={s.id} style={{ border: `1px solid ${colors.border}`, borderRadius: 8, padding: "8px 10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <button onClick={() => setOpenLog(isOpen ? null : s.id)}
                      style={{ background: "transparent", border: 0, color: colors.text, cursor: "pointer", fontWeight: 600, fontSize: 13, flex: 1, textAlign: "left" }}>
                      {isOpen ? "▾" : "▸"} {fmtDate(s.created_at)}{dur ? ` · ${dur}` : ""}
                      {s.camera ? " · 📷" : ""}{(s.tools_used || []).includes("web_search") ? " · 🔎" : ""}
                    </button>
                    <button onClick={() => removeSession(s.id)} title={tr("delete", "Delete")}
                      style={{ background: "transparent", border: `1px solid ${colors.border}`, borderRadius: 6, color: colors.textSecondary, cursor: "pointer", fontSize: 11, padding: "2px 7px" }}>🗑</button>
                  </div>
                  {isOpen && (
                    <div style={{ marginTop: 8, whiteSpace: "pre-wrap", fontSize: 12.5, color: colors.text, lineHeight: 1.5, background: colors.background, borderRadius: 6, padding: "8px 10px" }}>
                      {s.transcript}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
