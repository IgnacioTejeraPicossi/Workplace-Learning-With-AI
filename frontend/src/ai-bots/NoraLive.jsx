import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import { getNoraLiveConfig, getNoraSessionToken } from "../api";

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
  "You are a friendly guide demoing the \"Workplace Learning With AI\" platform. " +
  "This is a TEST demo with no real user data. Keep answers short and upbeat. " +
  "You are an AI — say so plainly if asked.";

export default function NoraLive() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const tr = (k, d) => t(`noraBot.live.${k}`, d);

  const [configured, setConfigured] = useState(null); // null=loading
  const [status, setStatus] = useState("idle"); // idle|connecting|live|ended
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState("");
  const [endedReason, setEndedReason] = useState("");

  const videoRef = useRef(null);
  const audioRef = useRef(null);
  const convRef = useRef(null);

  useEffect(() => {
    let alive = true;
    getNoraLiveConfig()
      .then((c) => { if (alive) setConfigured(!!(c && c.configured)); })
      .catch(() => { if (alive) setConfigured(false); });
    return () => {
      alive = false;
      // Best-effort: end any live call when leaving the tab (saves credits).
      try { convRef.current?.disconnect?.(); } catch { /* noop */ }
    };
  }, []);

  const buildSettings = () => ({
    personality: { system_prompt: prompt.trim() || DEFAULT_PROMPT },
    interface_setup: {
      // Privacy: don't use/record the user's camera — voice-only input.
      video: { input: { camera: false } },
      // Let the persona end the call and stay quiet when the user is thinking.
      runtime_tools: { end_call: true, stay_quiet: true },
    },
  });

  const start = async () => {
    setError(""); setTranscript(""); setEndedReason(""); setStatus("connecting");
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
        // Privacy: never open the user's local camera at all. Combined with
        // interface_setup.video.input.camera=false (persona never uses it), the
        // camera is never asked for, never turned on, never sent/recorded.
        mediaDevices: { cameraEnabled: false },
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
        }
      });

      conversation.onInterfaceEvent((event) => {
        if (event.type === "session.output_transcript.delta") {
          setTranscript((prev) => prev + String(event.delta || ""));
        }
      });

      await conversation.connect();
    } catch (e) {
      setError(String(e && e.message ? e.message : e));
      setStatus("idle");
    }
  };

  const hangUp = async () => {
    try { await convRef.current?.disconnect?.(); } catch { /* noop */ }
    setStatus("ended");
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
          ⚠️ {tr("testBanner", "Demo with TEST content only — no real user data. The camera is OFF (voice only); your face is never sent or recorded.")}
          {" "}{tr("creditWarn", "Each conversation spends credits while it runs (plan: ~10 credits, 1 at a time) — keep demos short and hang up when done.")}
        </p>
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
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {status !== "live" && status !== "connecting" ? (
            <button onClick={start} disabled={configured === null}
              style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "9px 18px", fontWeight: 700, cursor: "pointer" }}>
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
        </div>
        <span style={{ fontSize: 11.5, color: colors.textSecondary }}>
          {tr("micNote", "Your browser will ask for microphone access. Nora is English-only.")}
        </span>
      </div>

      {/* Avatar video + voice */}
      <div style={{ ...card, display: "grid", gap: 10, justifyItems: "center" }}>
        <video ref={videoRef} autoPlay playsInline muted
          style={{ width: "100%", maxWidth: 480, borderRadius: 12, background: "#000", aspectRatio: "4 / 5" }} />
        <audio ref={audioRef} autoPlay />
        {transcript && (
          <div style={{ width: "100%", maxWidth: 560, background: colors.background, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "10px 12px", fontSize: 13, color: colors.text, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
            <strong style={{ fontSize: 12, color: colors.textSecondary }}>{tr("transcript", "Transcript")}</strong>
            <div>{transcript}</div>
          </div>
        )}
      </div>

      {error && (
        <div style={{ ...card, borderLeft: "4px solid #dc2626", color: colors.text, fontSize: 13 }}>
          ⚠️ {tr("error", "Error")}: {error}
        </div>
      )}
    </div>
  );
}
