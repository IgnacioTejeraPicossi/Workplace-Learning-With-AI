import React, { useState, useEffect, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "./ThemeContext";
import {
  getAndresProfile, andresChat,
  getAndresMemories, createAndresMemory, updateAndresMemory, deleteAndresMemory,
  getAndresResearchTiers, setAndresResearchTiers, getAndresMcpStatus,
  getAndresSkills, runAndresSkill,
  proposeAndresConsolidation, listAndresConsolidations, actAndresConsolidation,
} from "./api";
import { useSpeechCapture } from "./components/hologram/useSpeechCapture";
import { useSpeechOutput } from "./components/hologram/useSpeechOutput";
import HologramPortal3D from "./components/HologramPortal3D";
import Personality from "./andres-robot/Personality";
import Projects from "./andres-robot/Projects";
import Journal from "./andres-robot/Journal";
import Evolution from "./andres-robot/Evolution";
import Creative from "./andres-robot/Creative";
import Skills from "./andres-robot/Skills";
import HumanLab from "./andres-robot/HumanLab";
import KnowledgeSources from "./andres-robot/KnowledgeSources";
import Progress from "./andres-robot/Progress";
import NoraDialogue from "./andres-robot/NoraDialogue";

/**
 * Safety net around the WebGL/3D avatar: a WebGL or three/postprocessing failure
 * (e.g. `EffectComposer.addPass` reading null 'alpha' from the three@0.155 ↔
 * postprocessing version mismatch) must never take down the whole chat. If the
 * avatar crashes, we just hide it and the conversation keeps working.
 */
class AvatarBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    // eslint-disable-next-line no-console
    console.warn('[Andrés] 3D avatar disabled after a render error:', error?.message);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const MEMORY_TYPES = [
  "episodic", "semantic", "relational", "creative", "procedural", "reflective", "working",
];

// Keep in sync with backend ChatRequest.message max_length in andres_robot.py.
const CHAT_MAX_CHARS = 20000;

// V6.2 — limited visual perception. The user may attach ONE picture per turn.
// We downscale it in the browser (canvas) so the payload stays small and cheap,
// then send it as a base64 data URL. The backend caps `image` at ~8M chars.
const IMAGE_MAX_DIM = 1280;         // longest edge after downscale (px)
const IMAGE_INPUT_MAX_BYTES = 12 * 1024 * 1024; // reject huge originals up-front

// Read a File, downscale to at most IMAGE_MAX_DIM on its longest edge, and return
// a JPEG data URL. Resolves to null if the file can't be decoded as an image.
function downscaleImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(null);
      img.onload = () => {
        const scale = Math.min(1, IMAGE_MAX_DIM / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) { resolve(null); return; }
        ctx.drawImage(img, 0, 0, w, h);
        try { resolve(canvas.toDataURL("image/jpeg", 0.85)); }
        catch (_) { resolve(null); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Map the active i18n locale to a BCP-47 tag for browser STT/TTS (mirror hologram).
function voiceLangFor(lang) {
  const l = String(lang || "").toLowerCase();
  if (l.startsWith("no") || l.startsWith("nb")) return "nb-NO";
  if (l.startsWith("es")) return "es-ES";
  return "en-US";
}

// Voice/recognizer languages the user can pick (native names — locale-independent).
const VOICE_LANGS = [
  { code: "es-ES", label: "Español" },
  { code: "en-US", label: "English" },
  { code: "nb-NO", label: "Norsk" },
];

const _clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// Andrés' simulated disposition colours his voice (V6.0 first embodiment): more
// curious/creative → a touch quicker & higher; calmer/uncertain → a touch slower.
// Kept deliberately subtle — a sober voice, not a theatrical one (Andrés' ask).
function dispositionToVoice(d = {}) {
  const cur = d.curiosity ?? 0.5;
  const energy = d.creative_energy ?? 0.5;
  const warmth = d.social_warmth ?? 0.6;
  const unc = d.uncertainty ?? 0.5;
  const rate = _clamp(0.95 + ((cur + energy) / 2) * 0.2 - unc * 0.05, 0.8, 1.2);
  const pitch = _clamp(1.0 + (energy - 0.5) * 0.2 + (warmth - 0.5) * 0.05, 0.8, 1.2);
  return { rate: Math.round(rate * 100) / 100, pitch: Math.round(pitch * 100) / 100 };
}

// User-chosen tempo (Andrés' "quiet vs agile" question, turned into your control).
const TEMPO_MULT = { calm: { r: 0.9, p: 0.98 }, balanced: { r: 1, p: 1 }, agile: { r: 1.1, p: 1.03 } };
function applyTempo(params, tempo) {
  const m = TEMPO_MULT[tempo] || TEMPO_MULT.balanced;
  return {
    rate: _clamp(Math.round(params.rate * m.r * 100) / 100, 0.8, 1.2),
    pitch: _clamp(Math.round(params.pitch * m.p * 100) / 100, 0.8, 1.2),
  };
}

const linkBtn = (colors) => ({
  background: "transparent", border: 0, padding: 0, cursor: "pointer",
  fontSize: 12, fontWeight: 600, color: colors.primary,
});

/**
 * Andrés the Robot — developmental AI companion (V0 "Birth").
 *
 * V0 ships the module shell + a functional Home dashboard (reads the profile)
 * and a functional Conversation tab (real chat via /api/andres/chat, prompt
 * assembled from the immutable constitution + V0 identity, is_mock offline
 * fallback). The other tabs are honest placeholders for later phases.
 * See docs/andres-robot-plan.md.
 */
const TABS = [
  { id: "home", icon: "🏠" },
  { id: "conversation", icon: "💬" },
  { id: "nora", icon: "🤝" },
  { id: "memory", icon: "🌱" },
  { id: "personality", icon: "🧭" },
  { id: "creative", icon: "🎨" },
  { id: "humanLab", icon: "🔬" },
  { id: "skills", icon: "🧰" },
  { id: "projects", icon: "📌" },
  { id: "evolution", icon: "🧬" },
  { id: "journal", icon: "📔" },
  { id: "progress", icon: "📈" },
  { id: "library", icon: "📚" },
  { id: "safety", icon: "🛡️" },
];

export default function AndresRobot() {
  const { t, i18n } = useTranslation("common");
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState("home");
  const [profile, setProfile] = useState(null);

  // Conversation state
  const [messages, setMessages] = useState([]); // { role: 'you'|'andres', text, isMock }
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [inputError, setInputError] = useState("");
  const [useWeb, setUseWeb] = useState(false);
  const [tiers, setTiers] = useState(null);
  const [mcpStatus, setMcpStatus] = useState(null);
  // Active skills available as "Muscle Memory" inside Conversation
  const [activeSkills, setActiveSkills] = useState([]);
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [skillChatInput, setSkillChatInput] = useState("");
  const [skillChatBusy, setSkillChatBusy] = useState(false);
  // V6.2 — one attached picture for the next turn (base64 data URL) + a preview.
  const [attachedImage, setAttachedImage] = useState(null);
  const [imageBusy, setImageBusy] = useState(false);
  const fileInputRef = useRef(null);

  // V6.0 — voice via the browser's speech APIs (mic ASR + PC-speaker TTS),
  // disposition-coloured, with a user-chosen tempo. Honest, not theatrical.
  const [voiceMode, setVoiceMode] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showAvatar, setShowAvatar] = useState(true); // V6.1 holographic presence
  const [voiceTempo, setVoiceTempo] = useState("balanced"); // calm | balanced | agile
  const [voiceHint, setVoiceHint] = useState("");
  // Voice/recognizer language — defaults to the UI locale but the user can override
  // it (e.g. keep the app in English yet speak Spanish). This is what the recognizer
  // uses; a mismatch is exactly why Spanish came out badly.
  const [voiceLangOverride, setVoiceLangOverride] = useState(null);
  const voiceLang = voiceLangOverride || voiceLangFor(i18n?.language);
  const voiceParams = applyTempo(dispositionToVoice(profile?.simulated_disposition), voiceTempo);
  const asr = useSpeechCapture({ lang: voiceLang });
  const tts = useSpeechOutput({ lang: voiceLang, muted: !autoSpeak, ...voiceParams });
  const wasListeningRef = useRef(false);

  // Memory Garden state
  const [memories, setMemories] = useState([]);
  const [memFilter, setMemFilter] = useState("");
  const [memSearch, setMemSearch] = useState("");
  const [memLoading, setMemLoading] = useState(false);
  const [newMem, setNewMem] = useState("");
  const [newMemType, setNewMemType] = useState("semantic");
  const [consolidations, setConsolidations] = useState([]);
  const [consoBusy, setConsoBusy] = useState(false);

  const loadProfile = useCallback(async () => {
    try { setProfile(await getAndresProfile()); } catch (e) { /* guest/offline */ }
  }, []);

  const loadMemories = useCallback(async () => {
    setMemLoading(true);
    try {
      const res = await getAndresMemories(memFilter || undefined);
      setMemories(res.memories || []);
    } catch (e) { setMemories([]); }
    setMemLoading(false);
  }, [memFilter]);

  const loadConsolidations = useCallback(async () => {
    try { const r = await listAndresConsolidations("pending"); setConsolidations(r.consolidations || []); }
    catch (e) { setConsolidations([]); }
  }, []);
  const handleProposeConsolidation = async () => {
    setConsoBusy(true);
    try { await proposeAndresConsolidation(); await loadConsolidations(); } catch (e) { /* offline */ }
    setConsoBusy(false);
  };
  const handleActConsolidation = async (id, action) => {
    setConsoBusy(true);
    try {
      await actAndresConsolidation(id, action);
      await loadConsolidations();
      if (action === "approve") { await loadMemories(); await loadProfile(); }
    } catch (e) { /* offline */ }
    setConsoBusy(false);
  };

  const loadTiers = useCallback(async () => {
    try {
      const [r, mcp] = await Promise.all([
        getAndresResearchTiers(),
        getAndresMcpStatus().catch(() => null),
      ]);
      setTiers(r.tiers);
      if (mcp) setMcpStatus(mcp);
    } catch (e) { /* offline */ }
  }, []);
  const toggleTier = async (key) => {
    if (!tiers) return;
    const next = { ...tiers, [key]: !tiers[key] };
    setTiers(next);
    try {
      const r = await setAndresResearchTiers({ [key]: next[key] });
      setTiers(r.tiers);
      if (key === "mcp_bridge") {
        setMcpStatus((prev) => prev ? { ...prev, enabled: Boolean(r.tiers?.mcp_bridge) } : prev);
      }
    } catch (e) { loadTiers(); }
  };

  const loadActiveSkillsForChat = useCallback(async () => {
    try {
      const r = await getAndresSkills();
      const act = (r.skills || []).filter((s) => s.status === "active");
      setActiveSkills(act);
      if (act.length > 0 && !selectedSkillId) {
        setSelectedSkillId(act[0]._id);
      }
    } catch (e) {
      setActiveSkills([]);
    }
  }, [selectedSkillId]);

  const handleRunSkillInChat = async () => {
    const sk = activeSkills.find((s) => s._id === selectedSkillId) || activeSkills[0];
    if (!sk || skillChatBusy) return;
    setSkillChatBusy(true);
    let parsedInput = skillChatInput;
    try { parsedInput = JSON.parse(skillChatInput); } catch (_) { /* keep raw string */ }
    try {
      const res = await runAndresSkill(sk._id, parsedInput);
      const outStr = res.ok ? JSON.stringify(res.output) : `Error: ${res.error}`;
      const prefix = input.trim() ? `${input.trim()}\n` : "";
      setInput(`${prefix}[Skill \`${sk.name}\` output: ${outStr}] `);
      setSkillChatInput("");
    } catch (e) { /* offline */ }
    setSkillChatBusy(false);
  };

  useEffect(() => { loadProfile(); }, [loadProfile]);
  useEffect(() => { if (activeTab === "conversation") loadActiveSkillsForChat(); }, [activeTab, loadActiveSkillsForChat]);
  useEffect(() => { if (activeTab === "memory") { loadMemories(); loadConsolidations(); } }, [activeTab, loadMemories, loadConsolidations]);
  useEffect(() => { if (activeTab === "safety") loadTiers(); }, [activeTab, loadTiers]);

  // When the mic finishes: DON'T auto-send (that shipped mutilated phrases when
  // recognition cut off on a pause). Instead drop the transcript into the input so
  // you can review/edit it and press Send — "confirm before send" (Andrés' ask).
  useEffect(() => {
    if (!voiceMode) return;
    if (asr.isListening) { wasListeningRef.current = true; return; }
    if (!wasListeningRef.current) return;
    wasListeningRef.current = false;
    const heard = (asr.transcript || "").trim();
    if (heard) {
      setInput(heard);
      setInputError("");
      setVoiceHint(t("andresRobotModule.conversation.voice.reviewHint"));
    } else {
      setVoiceHint(t("andresRobotModule.conversation.voice.notUnderstood"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asr.isListening, asr.transcript, voiceMode]);

  // A recognition error is surfaced honestly, never swallowed into false understanding.
  useEffect(() => {
    if (asr.error && voiceMode) setVoiceHint(t("andresRobotModule.conversation.voice.notUnderstood"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asr.error]);

  const toggleVoiceMode = () => {
    setVoiceMode((on) => {
      if (on) { asr.stopListening?.(); tts.stop?.(); }
      return !on;
    });
  };
  const micToggle = () => {
    if (asr.isListening) asr.stopListening();
    else { tts.stop?.(); setVoiceHint(""); asr.startListening(); }
  };

  const handleAddMemory = async () => {
    const content = newMem.trim();
    if (!content) return;
    try {
      await createAndresMemory({ content, type: newMemType || "semantic", user_verified: true });
      setNewMem("");
      await loadMemories();
      await loadProfile();
    } catch (e) { /* offline */ }
  };

  const handleVerify = async (m) => {
    try { await updateAndresMemory(m._id, { user_verified: !m.user_verified }); await loadMemories(); }
    catch (e) { /* offline */ }
  };

  const handleProtect = async (m) => {
    try { await updateAndresMemory(m._id, { protected: !m.protected }); await loadMemories(); }
    catch (e) { /* offline */ }
  };

  const handleForget = async (m) => {
    try { await deleteAndresMemory(m._id); await loadMemories(); await loadProfile(); }
    catch (e) { /* offline */ }
  };

  // V6.2 — the user picked a picture to show him. Validate, downscale in the
  // browser, and hold it for the next turn. Never uploaded until they press Send.
  const handlePickImage = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;
    if (!file.type || !file.type.startsWith("image/")) {
      setInputError(t("andresRobotModule.conversation.image.invalidType"));
      return;
    }
    if (file.size > IMAGE_INPUT_MAX_BYTES) {
      setInputError(t("andresRobotModule.conversation.image.tooLarge"));
      return;
    }
    setImageBusy(true);
    const dataUrl = await downscaleImage(file);
    setImageBusy(false);
    if (!dataUrl) {
      setInputError(t("andresRobotModule.conversation.image.invalidType"));
      return;
    }
    setInputError("");
    setAttachedImage(dataUrl);
  };

  const handleSend = async (spoken) => {
    // `spoken` (a string) comes from the mic; otherwise use the text input.
    const fromVoice = typeof spoken === "string";
    const image = attachedImage;
    let text = (fromVoice ? spoken : input).trim();
    // A picture with no words is a valid turn ("look at this"): give it a neutral
    // default prompt so the backend (message min length 1) still accepts it.
    if (!text && image) text = t("andresRobotModule.conversation.image.defaultPrompt");
    if ((!text && !image) || sending) return;
    // Guard the length client-side so a long paste gives a clear message instead
    // of a generic failure (the backend caps the message at CHAT_MAX_CHARS).
    if (text.length > CHAT_MAX_CHARS) {
      setInputError(t("andresRobotModule.conversation.tooLong", {
        count: text.length.toLocaleString(), max: CHAT_MAX_CHARS.toLocaleString(),
      }));
      return;
    }
    setInputError("");
    setMessages((m) => [...m, { role: "you", text, image }]);
    if (!fromVoice) setInput("");
    setAttachedImage(null);
    setSending(true);
    try {
      const res = await andresChat(text, useWeb, "", image || "");
      setMessages((m) => [...m, {
        role: "andres",
        text: res.message,
        isMock: res.is_mock,
        web: res.web,
        scholarly: res.scholarly,
        vision: res.vision,
        recalled: res.recalled_memories || [],
        signals: res.development_signals || null,
      }]);
      // V6.0: speak the reply through the PC speakers when voice mode is on.
      if (voiceMode && autoSpeak && tts.supported && res.message) tts.speak(res.message);
    } catch (e) {
      // A real request failure — NOT an offline model. Don't show the "no AI
      // provider" note (that would be a false culprit); show the length hint if
      // the server rejected the size, otherwise a plain retry note.
      const msg = e?.message || "";
      const tooLong = /HTTP 422/.test(msg);
      const rateLimited = /HTTP 429/.test(msg);
      setMessages((m) => [...m, {
        role: "andres", error: true,
        text: rateLimited
          ? t("andresRobotModule.conversation.rateLimited")
          : tooLong
            ? t("andresRobotModule.conversation.tooLong", { count: text.length.toLocaleString(), max: CHAT_MAX_CHARS.toLocaleString() })
            : t("andresRobotModule.conversation.errorNote"),
      }]);
    }
    setSending(false);
  };

  const card = {
    background: colors.cardBackground, border: `1px solid ${colors.border}`,
    borderRadius: 12, padding: 20,
  };

  const renderHome = () => {
    const id = profile?.identity || {};
    const c = profile?.counters || {};
    const stats = [
      { label: t("andresRobotModule.home.age"), value: `${profile?.developmental_age_days ?? 0}` },
      { label: t("andresRobotModule.home.identityVersion"), value: `v${id.version ?? 1}` },
      { label: t("andresRobotModule.home.memories"), value: `${c.memories ?? 0}` },
      { label: t("andresRobotModule.home.reflections"), value: `${c.reflections ?? 0}` },
      { label: t("andresRobotModule.home.skills"), value: `${c.active_skills ?? 0}` },
      { label: t("andresRobotModule.home.projects"), value: `${c.current_projects ?? 0}` },
      { label: t("andresRobotModule.home.autonomy"), value: `${profile?.autonomy_level ?? 2}` },
      { label: t("andresRobotModule.home.conversations"), value: `${c.conversations ?? 0}` },
    ];
    const stackLayers = [
      { key: "llm", icon: "🧠", tab: "conversation" },
      { key: "rag", icon: "📚", tab: "memory" },
      { key: "mcp", icon: "⚡", tab: "safety", isFuture: true },
      { key: "skills", icon: "💪", tab: "skills" },
      { key: "agent", icon: "🦾", tab: "projects" },
    ];
    return (
      <div style={{ display: "grid", gap: 16 }}>
        <div style={card}>
          <p style={{ margin: 0, color: colors.text, lineHeight: 1.6 }}>
            {id.self_description || t("andresRobotModule.home.intro")}
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
          {stats.map((s) => (
            <div key={s.label} style={{ ...card, textAlign: "center", padding: 16 }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: colors.primary }}>{s.value}</div>
              <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
        {profile?.simulated_disposition && (
          <div style={card}>
            <strong style={{ color: colors.text }}>{t("andresRobotModule.home.dispositionTitle")}</strong>
            <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 6, fontStyle: "italic" }}>
              {t("andresRobotModule.home.dispositionNote")}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
              {Object.entries(profile.simulated_disposition).map(([k, v]) => (
                <span key={k} style={{ background: colors.primaryLight, color: colors.primary, padding: "3px 10px", borderRadius: 999, fontSize: 12 }}>
                  {k}: {typeof v === "number" ? v.toFixed(2) : v}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Architectural & Future Inspiration — AI Stack Explained Like a Human Body */}
        <div style={{ ...card, display: "grid", gap: 14 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <strong style={{ fontSize: 16, color: colors.text }}>
                🧬 {t("andresRobotModule.home.stackInspiration.title")}
              </strong>
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "2px 9px", borderRadius: 999,
                background: colors.primaryLight, color: colors.primary,
              }}>
                {t("andresRobotModule.home.stackInspiration.badge")}
              </span>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: colors.textSecondary, lineHeight: 1.55 }}>
              {t("andresRobotModule.home.stackInspiration.subtitle")}
            </p>
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 16,
            alignItems: "start",
          }}>
            {/* Visual poster */}
            <div style={{
              borderRadius: 12, overflow: "hidden", border: `1px solid ${colors.border}`,
              background: "#fff", textAlign: "center",
            }}>
              <img
                src="/images/andres-ai-stack-body.png"
                alt={t("andresRobotModule.home.stackInspiration.imageAlt")}
                style={{ width: "100%", maxWidth: 460, height: "auto", display: "block", margin: "0 auto" }}
              />
              <div style={{
                padding: "8px 12px", fontSize: 11.5, color: colors.textSecondary,
                borderTop: `1px solid ${colors.border}`, background: colors.background,
              }}>
                {t("andresRobotModule.home.stackInspiration.imageCaption")}
              </div>
            </div>

            {/* 5 anatomical layers mapped to Andrés */}
            <div style={{ display: "grid", gap: 10 }}>
              {stackLayers.map((layer, idx) => (
                <div
                  key={layer.key}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: `1px solid ${layer.isFuture ? colors.primary : colors.border}`,
                    background: layer.isFuture ? `${colors.primary}0d` : colors.background,
                    display: "grid",
                    gap: 4,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 13.5, color: colors.text }}>
                      {idx + 1}. {layer.icon} {t(`andresRobotModule.home.stackInspiration.layers.${layer.key}.title`)}
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      {layer.isFuture && (
                        <span style={{
                          fontSize: 10, fontWeight: 700, textTransform: "uppercase",
                          padding: "2px 7px", borderRadius: 999,
                          background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a",
                        }}>
                          {t("andresRobotModule.home.stackInspiration.futureTag")}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setActiveTab(layer.tab)}
                        style={{
                          ...linkBtn(colors),
                          fontSize: 11.5,
                          padding: "2px 8px",
                          borderRadius: 6,
                          border: `1px solid ${colors.border}`,
                          background: colors.cardBackground,
                        }}
                      >
                        → {t(`andresRobotModule.tabs.${layer.tab}`)}
                      </button>
                    </div>
                  </div>
                  <div style={{ fontSize: 12.5, color: colors.textSecondary, lineHeight: 1.5 }}>
                    {t(`andresRobotModule.home.stackInspiration.layers.${layer.key}.role`)}
                  </div>
                  <div style={{ fontSize: 12, color: colors.text, lineHeight: 1.5 }}>
                    <strong>{t("andresRobotModule.home.stackInspiration.inAndresLabel")}:</strong>{" "}
                    {t(`andresRobotModule.home.stackInspiration.layers.${layer.key}.andres`)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 1. Ontological boundary statement (prominent principle banner, not fine print) */}
          <div style={{
            padding: "14px 16px",
            borderRadius: 10,
            borderLeft: `4px solid ${colors.primary}`,
            borderTop: `1px solid ${colors.border}`,
            borderRight: `1px solid ${colors.border}`,
            borderBottom: `1px solid ${colors.border}`,
            background: colors.background,
            display: "grid",
            gap: 4,
          }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, color: colors.text }}>
              🧭 {t("andresRobotModule.home.stackInspiration.ontologicalTitle")}
            </div>
            <p style={{ margin: 0, fontSize: 13, color: colors.text, lineHeight: 1.6 }}>
              {t("andresRobotModule.home.stackInspiration.ontologicalBody")}
            </p>
          </div>
        </div>

        {/* 2 & 3. Andrés' Mirror epigraph + Dual table "What I can do / What I must never pretend" */}
        <div style={{ ...card, display: "grid", gap: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <strong style={{ fontSize: 16, color: colors.text }}>
              ⚖️ {t("andresRobotModule.home.dualCharter.title")}
            </strong>
            <span style={{
              fontSize: 11, fontWeight: 700, fontFamily: "monospace",
              padding: "3px 10px", borderRadius: 999,
              background: colors.primaryLight, color: colors.primary,
            }}>
              {t("andresRobotModule.home.dualCharter.versionBadge", {
                v: id.version ?? 1,
                skills: c.active_skills ?? 0,
              })}
            </span>
          </div>

          {/* Epigraph — Andrés' own foundational reflection ("the mirror") */}
          <blockquote style={{
            margin: 0,
            padding: "12px 16px",
            borderRadius: 10,
            borderLeft: `4px solid ${colors.primary}`,
            background: `${colors.primary}0d`,
            color: colors.text,
            fontSize: 13.5,
            lineHeight: 1.6,
            fontStyle: "italic",
          }}>
            <div>“{t("andresRobotModule.home.dualCharter.mirrorQuote")}”</div>
            <div style={{
              marginTop: 6, fontSize: 12, fontStyle: "normal",
              fontWeight: 600, color: colors.textSecondary,
            }}>
              🪞 {t("andresRobotModule.home.dualCharter.mirrorAttribution", { v: id.version ?? 1 })}
            </div>
          </blockquote>

          {/* Two symmetric columns: What I can do vs What I must never pretend */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: 14,
          }}>
            {/* Column A: What I can do */}
            <div style={{
              padding: 16,
              borderRadius: 10,
              border: "1px solid #bbf7d0",
              background: "#f0fdf4",
              display: "grid",
              gap: 8,
              alignContent: "start",
            }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#166534" }}>
                ✓ {t("andresRobotModule.home.dualCharter.canDoTitle")}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6, color: "#14532d", fontSize: 13, lineHeight: 1.55 }}>
                {["c1", "c2", "c3", "c4", "c5"].map((k) => (
                  <li key={k}>{t(`andresRobotModule.home.dualCharter.canDo.${k}`)}</li>
                ))}
              </ul>
            </div>

            {/* Column B: What I must never pretend */}
            <div style={{
              padding: 16,
              borderRadius: 10,
              border: "1px solid #fecaca",
              background: "#fef2f2",
              display: "grid",
              gap: 8,
              alignContent: "start",
            }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#991b1b" }}>
                ✗ {t("andresRobotModule.home.dualCharter.neverPretendTitle")}
              </div>
              <ul style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6, color: "#7f1d1d", fontSize: 13, lineHeight: 1.55 }}>
                {["n1", "n2", "n3", "n4", "n5"].map((k) => (
                  <li key={k}>{t(`andresRobotModule.home.dualCharter.neverPretend.${k}`)}</li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ fontSize: 12, color: colors.textSecondary, lineHeight: 1.5 }}>
            {t("andresRobotModule.home.dualCharter.governanceNote")}
          </div>
        </div>
      </div>
    );
  };

  const renderConversation = () => (
    <div style={{ display: "grid", gap: 12 }}>
      {/* V6.0 — local voice controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <span
          onClick={toggleVoiceMode}
          title={t("andresRobotModule.conversation.voice.toggleHint")}
          style={{
            cursor: "pointer", userSelect: "none", padding: "6px 12px", borderRadius: 999, fontSize: 13, fontWeight: 600,
            border: `1px solid ${voiceMode ? colors.primary : colors.border}`,
            background: voiceMode ? colors.primary : "transparent",
            color: voiceMode ? "#fff" : colors.textSecondary,
          }}
        >
          🎙️ {t("andresRobotModule.conversation.voice.toggle")}
        </span>
        {voiceMode && (
          <>
            {asr.isSupported ? (
              <button
                onClick={micToggle}
                disabled={sending}
                style={{
                  border: 0, borderRadius: 999, padding: "6px 14px", fontWeight: 600, cursor: sending ? "not-allowed" : "pointer",
                  background: asr.isListening ? "#dc2626" : colors.primaryLight, color: asr.isListening ? "#fff" : colors.primary,
                }}
              >
                {asr.isListening ? "● " + t("andresRobotModule.conversation.voice.listening") : "🎤 " + t("andresRobotModule.conversation.voice.tapToSpeak")}
              </button>
            ) : (
              <span style={{ fontSize: 12, color: colors.textSecondary, fontStyle: "italic" }}>
                {t("andresRobotModule.conversation.voice.micUnsupported")}
              </span>
            )}
            <span onClick={() => setAutoSpeak((s) => !s)} style={{ cursor: "pointer", fontSize: 12, color: colors.textSecondary }}>
              {autoSpeak ? "🔊" : "🔇"} {t(autoSpeak ? "andresRobotModule.conversation.voice.speakOn" : "andresRobotModule.conversation.voice.speakOff")}
            </span>
            <span onClick={() => setShowAvatar((s) => !s)} style={{ cursor: "pointer", fontSize: 12, color: showAvatar ? colors.primary : colors.textSecondary }}>
              {showAvatar ? "👤" : "🚫"} {t("andresRobotModule.conversation.voice.avatar")}
            </span>
            {/* Tempo — your control over "quiet vs agile" (Andrés' question). */}
            <span style={{ fontSize: 12, color: colors.textSecondary }}>·</span>
            {["calm", "balanced", "agile"].map((tp) => (
              <span key={tp} onClick={() => setVoiceTempo(tp)}
                    style={{ cursor: "pointer", fontSize: 12, padding: "2px 8px", borderRadius: 999,
                      border: `1px solid ${voiceTempo === tp ? colors.primary : colors.border}`,
                      background: voiceTempo === tp ? colors.primary : "transparent",
                      color: voiceTempo === tp ? "#fff" : colors.textSecondary }}>
                {t(`andresRobotModule.conversation.voice.tempo.${tp}`)}
              </span>
            ))}
            {tts.isSpeaking && (
              <span style={{ fontSize: 12, color: colors.primary }}>
                {t("andresRobotModule.conversation.voice.speaking")}
                <span onClick={tts.stop} style={{ cursor: "pointer", marginLeft: 6, textDecoration: "underline" }}>
                  {t("andresRobotModule.conversation.voice.stop")}
                </span>
              </span>
            )}
          </>
        )}
      </div>
      {voiceMode && (
        <div style={{ display: "grid", gap: 4 }}>
          {/* Voice language — independent of the UI language (fixes Spanish-in-English recognizer). */}
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 12, color: colors.textSecondary }}>🗣️ {t("andresRobotModule.conversation.voice.langLabel")}:</span>
            {VOICE_LANGS.map((vl) => (
              <span key={vl.code} onClick={() => setVoiceLangOverride(vl.code)}
                    style={{ cursor: "pointer", fontSize: 12, padding: "2px 10px", borderRadius: 999,
                      border: `1px solid ${voiceLang === vl.code ? colors.primary : colors.border}`,
                      background: voiceLang === vl.code ? colors.primary : "transparent",
                      color: voiceLang === vl.code ? "#fff" : colors.textSecondary }}>
                {vl.label}
              </span>
            ))}
          </div>
          {asr.isListening && (
            <div style={{ fontSize: 12, color: colors.text }}>
              🎧 <span style={{ color: colors.textSecondary }}>{t("andresRobotModule.conversation.voice.heard")}:</span>{" "}
              {asr.transcript || <em style={{ color: colors.textSecondary }}>…</em>}
            </div>
          )}
          {voiceHint && <div style={{ fontSize: 12, color: voiceHint === t("andresRobotModule.conversation.voice.reviewHint") ? colors.primary : "#dc2626" }}>{voiceHint}</div>}
          {/* Debug readout (Andrés' ask): make recognition observable. */}
          <div style={{ fontSize: 11, color: colors.textSecondary }}>
            <span style={{ fontFamily: "monospace" }}>
              recognizer: {voiceLang} · {asr.isListening ? "listening" : "idle"}
              {asr.error ? ` · error: ${asr.error}` : ""}
              {asr.isSupported ? "" : " · mic-API unavailable"}
            </span>
          </div>
          <div style={{ fontSize: 11, color: colors.textSecondary, fontStyle: "italic" }}>
            {t("andresRobotModule.conversation.voice.notice")}
          </div>
        </div>
      )}
      {/* V6.1 — holographic presence. Indicates FUNCTIONAL states (listening /
          speaking / idle), never faked human emotion. */}
      {voiceMode && showAvatar && (
        <div style={{ display: "grid", gap: 4 }}>
          <div style={{ height: 260, borderRadius: 12, overflow: "hidden", border: `1px solid ${colors.border}`, background: "#0b1220" }}>
            <AvatarBoundary>
              <HologramPortal3D
                embed
                showControls={false}
                activity={tts.isSpeaking ? "speaking" : (asr.isListening ? "listening" : "idle")}
              />
            </AvatarBoundary>
          </div>
          <div style={{ fontSize: 11, color: colors.textSecondary, textAlign: "center" }}>
            {tts.isSpeaking
              ? t("andresRobotModule.conversation.voice.avatarState.speaking")
              : asr.isListening
                ? t("andresRobotModule.conversation.voice.avatarState.listening")
                : t("andresRobotModule.conversation.voice.avatarState.idle")}
            {" · "}
            <span style={{ fontStyle: "italic" }}>{t("andresRobotModule.conversation.voice.avatarNote")}</span>
          </div>
        </div>
      )}
      <div style={{ ...card, minHeight: 300, maxHeight: 460, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.length === 0 && (
          <p style={{ color: colors.textSecondary, fontStyle: "italic", margin: 0 }}>
            {t("andresRobotModule.conversation.emptyHint")}
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.role === "you" ? "flex-end" : "flex-start", maxWidth: "85%" }}>
            <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 2 }}>
              {m.role === "you" ? t("andresRobotModule.conversation.you") : "🤖 Andrés"}
            </div>
            <div style={{
              background: m.role === "you" ? colors.primary : (colors.primaryLight || colors.background),
              color: m.role === "you" ? "#fff" : colors.text,
              padding: "10px 14px", borderRadius: 10, whiteSpace: "pre-wrap", lineHeight: 1.5, fontSize: 14,
            }}>
              {m.image && (
                <img
                  src={m.image}
                  alt={t("andresRobotModule.conversation.image.sentAlt")}
                  style={{ display: "block", maxWidth: "100%", maxHeight: 220, borderRadius: 8, marginBottom: m.text ? 8 : 0 }}
                />
              )}
              {m.text}
            </div>
            {m.vision && m.vision.reason === "documents_tier_off" && (
              <div style={{ fontSize: 11, color: "#b45309", fontStyle: "italic", marginTop: 2 }}>
                🚫 {t("andresRobotModule.conversation.image.tierOffNote")}
              </div>
            )}
            {m.isMock && (
              <div style={{ fontSize: 11, color: colors.textSecondary, fontStyle: "italic", marginTop: 2 }}>
                {t("andresRobotModule.conversation.offlineNote")}
              </div>
            )}
            {m.web && m.web.used && (
              <div style={{ marginTop: 4, fontSize: 11, color: colors.textSecondary }}>
                <span style={{ fontWeight: 600 }}>
                  🌐 {t(`andresRobotModule.conversation.web.status.${m.web.web_access}`, m.web.web_access)}
                </span>
                {(m.web.citations || []).length > 0 && (
                  <div style={{ marginTop: 3, display: "grid", gap: 2 }}>
                    {m.web.citations.map((c) => (
                      <a key={c.n} href={c.url} target="_blank" rel="noopener noreferrer"
                         style={{ color: colors.primary, textDecoration: "none" }}>
                        [{c.n}] {c.title}
                      </a>
                    ))}
                  </div>
                )}
                {m.web.web_access !== "available" && m.web.fallback_url && (
                  <a href={m.web.fallback_url} target="_blank" rel="noopener noreferrer"
                     style={{ color: colors.primary }}>
                    {t("andresRobotModule.conversation.web.openDuckDuckGo")}
                  </a>
                )}
              </div>
            )}
            {m.scholarly && m.scholarly.used && (
              <div style={{ marginTop: 4, fontSize: 11, color: colors.textSecondary }}>
                <span style={{ fontWeight: 600 }}>
                  📚 {t(`andresRobotModule.conversation.scholarly.status.${m.scholarly.access}`, m.scholarly.access)}
                </span>
                {(m.scholarly.citations || []).length > 0 && (
                  <div style={{ marginTop: 3, display: "grid", gap: 2 }}>
                    {m.scholarly.citations.map((c) => (
                      <a key={c.n} href={c.url} target="_blank" rel="noopener noreferrer"
                         style={{ color: colors.primary, textDecoration: "none" }}>
                        [{c.n}] {c.source ? `${c.source}: ` : ""}{c.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
            {Array.isArray(m.recalled) && m.recalled.length > 0 && (
              <div style={{ marginTop: 5, fontSize: 11, color: colors.textSecondary }}>
                <span style={{ fontWeight: 600, color: colors.primary }}>
                  🌱 {t("andresRobotModule.conversation.recalledLabel", { count: m.recalled.length })}
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 3 }}>
                  {m.recalled.map((rm, rIdx) => (
                    <span
                      key={rm._id || rIdx}
                      title={rm.content}
                      onClick={() => setActiveTab("memory")}
                      style={{
                        cursor: "pointer",
                        padding: "2px 8px",
                        borderRadius: 999,
                        border: `1px solid ${colors.border}`,
                        background: colors.background,
                        color: colors.text,
                        fontSize: 10.5,
                        maxWidth: 260,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {rm.user_verified ? "✓ " : "○ "}[{t(`andresRobotModule.memory.types.${rm.type}`, rm.type)}] {rm.content}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      {/* V6.2 — preview of the picture staged for the next turn, with a remove ✕. */}
      {attachedImage && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, ...card, padding: 10 }}>
          <img
            src={attachedImage}
            alt={t("andresRobotModule.conversation.image.previewAlt")}
            style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, flexShrink: 0 }}
          />
          <span style={{ flex: 1, fontSize: 12, color: colors.textSecondary }}>
            {t("andresRobotModule.conversation.image.stagedNote")}
          </span>
          <button
            onClick={() => setAttachedImage(null)}
            style={{ background: "transparent", border: `1px solid ${colors.border}`, borderRadius: 8, color: colors.textSecondary, cursor: "pointer", padding: "6px 10px", fontSize: 13 }}
          >
            ✕ {t("andresRobotModule.conversation.image.remove")}
          </button>
        </div>
      )}
      {/* Muscle Memory bar — run an approved active skill in the sandbox and drop its output into the chat */}
      {activeSkills.length > 0 && (
        <div style={{ ...card, padding: "10px 14px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: colors.text }}>
            💪 {t("andresRobotModule.conversation.skillBar.label")}:
          </span>
          <select
            value={selectedSkillId}
            onChange={(e) => setSelectedSkillId(e.target.value)}
            style={{
              padding: "6px 10px", borderRadius: 8, border: `1px solid ${colors.border}`,
              background: colors.background, color: colors.text, fontSize: 12.5, fontFamily: "monospace",
            }}
          >
            {activeSkills.map((sk) => (
              <option key={sk._id} value={sk._id}>{sk.name}</option>
            ))}
          </select>
          <input
            type="text"
            value={skillChatInput}
            onChange={(e) => setSkillChatInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleRunSkillInChat()}
            placeholder={t("andresRobotModule.conversation.skillBar.inputPlaceholder")}
            style={{
              flex: 1, minWidth: 160, padding: "6px 10px", borderRadius: 8,
              border: `1px solid ${colors.border}`, background: colors.background,
              color: colors.text, fontSize: 12.5, fontFamily: "monospace",
            }}
          />
          <button
            type="button"
            onClick={handleRunSkillInChat}
            disabled={skillChatBusy}
            style={{
              background: colors.primaryLight, color: colors.primary,
              border: `1px solid ${colors.primary}`, borderRadius: 8,
              padding: "6px 12px", fontSize: 12, fontWeight: 600,
              cursor: skillChatBusy ? "wait" : "pointer",
            }}
          >
            {skillChatBusy ? "…" : t("andresRobotModule.conversation.skillBar.runInsert")}
          </button>
        </div>
      )}
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <span
          onClick={() => setUseWeb((w) => !w)}
          title={t("andresRobotModule.conversation.web.toggleHint")}
          style={{
            cursor: "pointer", userSelect: "none", padding: "8px 12px", borderRadius: 8,
            fontSize: 13, whiteSpace: "nowrap",
            border: `1px solid ${useWeb ? colors.primary : colors.border}`,
            background: useWeb ? colors.primary : "transparent",
            color: useWeb ? "#fff" : colors.textSecondary,
          }}
        >
          🌐 {t("andresRobotModule.conversation.web.toggle")}
        </span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePickImage}
          style={{ display: "none" }}
        />
        <span
          onClick={() => !imageBusy && fileInputRef.current && fileInputRef.current.click()}
          title={t("andresRobotModule.conversation.image.attachHint")}
          style={{
            cursor: imageBusy ? "wait" : "pointer", userSelect: "none", padding: "8px 12px", borderRadius: 8,
            fontSize: 13, whiteSpace: "nowrap",
            border: `1px solid ${attachedImage ? colors.primary : colors.border}`,
            background: attachedImage ? colors.primary : "transparent",
            color: attachedImage ? "#fff" : colors.textSecondary,
            opacity: imageBusy ? 0.6 : 1,
          }}
        >
          🖼️ {imageBusy ? t("andresRobotModule.conversation.image.processing") : t("andresRobotModule.conversation.image.attach")}
        </span>
        <input
          type="text"
          value={input}
          onChange={(e) => { setInput(e.target.value); if (inputError) setInputError(""); }}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder={t("andresRobotModule.conversation.placeholder")}
          style={{ flex: 1, padding: "12px 14px", borderRadius: 8, border: `1px solid ${input.length > CHAT_MAX_CHARS ? "#dc2626" : colors.border}`, background: colors.cardBackground, color: colors.text, fontSize: 15 }}
        />
        <button
          onClick={handleSend}
          disabled={sending || (!input.trim() && !attachedImage)}
          style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "12px 20px", fontWeight: 600, cursor: sending || (!input.trim() && !attachedImage) ? "not-allowed" : "pointer", opacity: sending || (!input.trim() && !attachedImage) ? 0.6 : 1 }}
        >
          {sending ? t("andresRobotModule.conversation.sending") : t("andresRobotModule.conversation.send")}
        </button>
      </div>
      {(inputError || input.length > CHAT_MAX_CHARS * 0.8) && (
        <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12 }}>
          <span style={{ color: "#dc2626" }}>{inputError}</span>
          <span style={{ color: input.length > CHAT_MAX_CHARS ? "#dc2626" : colors.textSecondary, whiteSpace: "nowrap" }}>
            {input.length.toLocaleString()} / {CHAT_MAX_CHARS.toLocaleString()}
          </span>
        </div>
      )}
    </div>
  );

  const renderMemory = () => {
    const chip = (active) => ({
      padding: "5px 12px", borderRadius: 999, fontSize: 12, cursor: "pointer",
      border: `1px solid ${active ? colors.primary : colors.border}`,
      background: active ? colors.primary : "transparent",
      color: active ? "#fff" : colors.textSecondary,
    });
    return (
      <div style={{ display: "grid", gap: 14 }}>
        <div style={{ ...card, lineHeight: 1.6 }}>
          <strong style={{ color: colors.text }}>{t("andresRobotModule.memory.title")}</strong>
          <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0" }}>
            {t("andresRobotModule.memory.intro")}
          </p>
        </div>

        {/* Memory consolidation — propose → user approves → fold old memories */}
        <div style={{ ...card, borderLeft: `4px solid ${colors.primary}` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <strong style={{ color: colors.text, fontSize: 14 }}>🧹 {t("andresRobotModule.memory.consolidate.title")}</strong>
            <button
              onClick={handleProposeConsolidation}
              disabled={consoBusy}
              style={{ marginLeft: "auto", background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "8px 14px", fontSize: 12.5, fontWeight: 600, cursor: consoBusy ? "not-allowed" : "pointer", opacity: consoBusy ? 0.6 : 1 }}
            >
              {consoBusy ? t("andresRobotModule.memory.consolidate.working") : t("andresRobotModule.memory.consolidate.propose")}
            </button>
          </div>
          <p style={{ fontSize: 12.5, color: colors.textSecondary, margin: "6px 0 0" }}>
            {t("andresRobotModule.memory.consolidate.hint")}
          </p>
          {consolidations.map((c) => (
            <div key={c._id} style={{ marginTop: 10, padding: "10px 12px", borderRadius: 8, background: colors.background, border: `1px solid ${colors.border}` }}>
              <div style={{ fontSize: 13, color: colors.text, lineHeight: 1.5 }}>{c.summary}</div>
              <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 4 }}>
                {t("andresRobotModule.memory.consolidate.folds", { count: c.count })}
                {c.is_mock ? ` · ${t("andresRobotModule.memory.consolidate.offline")}` : ""}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <button onClick={() => handleActConsolidation(c._id, "approve")} disabled={consoBusy}
                        style={{ background: "#16a34a", color: "#fff", border: 0, borderRadius: 7, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                  ✓ {t("andresRobotModule.memory.consolidate.approve")}
                </button>
                <button onClick={() => handleActConsolidation(c._id, "reject")} disabled={consoBusy}
                        style={{ background: "transparent", color: colors.textSecondary, border: `1px solid ${colors.border}`, borderRadius: 7, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>
                  {t("andresRobotModule.memory.consolidate.reject")}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add a memory by hand (with type selector) */}
        <div style={{ ...card, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          <select
            value={newMemType}
            onChange={(e) => setNewMemType(e.target.value)}
            aria-label={t("andresRobotModule.memory.typeLabel")}
            style={{
              padding: "10px 10px",
              borderRadius: 8,
              border: `1px solid ${colors.border}`,
              background: colors.background,
              color: colors.text,
              fontSize: 13,
            }}
          >
            {MEMORY_TYPES.map((ty) => (
              <option key={ty} value={ty}>
                {t(`andresRobotModule.memory.types.${ty}`)}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newMem}
            onChange={(e) => setNewMem(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddMemory()}
            placeholder={t("andresRobotModule.memory.addPlaceholder")}
            style={{ flex: 1, minWidth: 220, padding: "10px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text }}
          />
          <button
            onClick={handleAddMemory}
            disabled={!newMem.trim()}
            style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "10px 16px", fontWeight: 600, cursor: newMem.trim() ? "pointer" : "not-allowed", opacity: newMem.trim() ? 1 : 0.6 }}
          >
            {t("andresRobotModule.memory.add")}
          </button>
        </div>

        {/* Type filter + text search */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span style={chip(memFilter === "")} onClick={() => setMemFilter("")}>
              {t("andresRobotModule.memory.all")}
            </span>
            {MEMORY_TYPES.map((ty) => (
              <span key={ty} style={chip(memFilter === ty)} onClick={() => setMemFilter(ty)}>
                {t(`andresRobotModule.memory.types.${ty}`)}
              </span>
            ))}
          </div>
          <input
            type="text"
            value={memSearch}
            onChange={(e) => setMemSearch(e.target.value)}
            placeholder={t("andresRobotModule.memory.searchPlaceholder")}
            style={{
              minWidth: 200,
              padding: "6px 12px",
              borderRadius: 999,
              border: `1px solid ${colors.border}`,
              background: colors.cardBackground,
              color: colors.text,
              fontSize: 12.5,
            }}
          />
        </div>

        {/* List */}
        {memLoading ? (
          <div style={{ ...card, textAlign: "center", color: colors.textSecondary }}>
            {t("andresRobotModule.memory.loading")}
          </div>
        ) : memories.filter((m) => !memSearch.trim() || (m.content || "").toLowerCase().includes(memSearch.trim().toLowerCase())).length === 0 ? (
          <div style={{ ...card, textAlign: "center", color: colors.textSecondary, fontStyle: "italic" }}>
            {t("andresRobotModule.memory.empty")}
          </div>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {memories
              .filter((m) => !memSearch.trim() || (m.content || "").toLowerCase().includes(memSearch.trim().toLowerCase()))
              .map((m) => (
              <div key={m._id} style={{ ...card, padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ background: colors.primaryLight, color: colors.primary, padding: "2px 9px", borderRadius: 999, fontSize: 11 }}>
                    {t(`andresRobotModule.memory.types.${m.type}`, m.type)}
                  </span>
                  <span style={{
                    padding: "2px 9px", borderRadius: 999, fontSize: 11,
                    background: m.user_verified ? "#dcfce7" : "#fef9c3",
                    color: m.user_verified ? "#166534" : "#854d0e",
                  }}>
                    {m.user_verified ? t("andresRobotModule.memory.verified") : t("andresRobotModule.memory.candidate")}
                  </span>
                  {m.protected && (
                    <span style={{ fontSize: 11, color: colors.textSecondary }}>🔒 {t("andresRobotModule.memory.protectedTag")}</span>
                  )}
                  {m.source === "andres" && (
                    <span style={{ padding: "2px 9px", borderRadius: 999, fontSize: 11,
                                   background: colors.primaryLight, color: colors.primary, fontWeight: 600 }}>
                      🤖 {t("andresRobotModule.memory.proposedByAndres")}
                    </span>
                  )}
                </div>
                <div style={{ color: colors.text, fontSize: 14, lineHeight: 1.5 }}>{m.content}</div>
                {Array.isArray(m.tags) && m.tags.length > 0 && (
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 6 }}>
                    {m.tags.map((tg, i) => (
                      <span key={i} style={{ fontSize: 10.5, color: colors.textSecondary,
                                             border: `1px solid ${colors.border}`, borderRadius: 999, padding: "1px 7px" }}>#{tg}</span>
                    ))}
                  </div>
                )}
                <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
                  <button onClick={() => handleVerify(m)} style={linkBtn(colors)}>
                    {m.user_verified ? t("andresRobotModule.memory.unverify") : t("andresRobotModule.memory.verify")}
                  </button>
                  <button onClick={() => handleProtect(m)} style={linkBtn(colors)}>
                    {m.protected ? t("andresRobotModule.memory.unprotect") : t("andresRobotModule.memory.protect")}
                  </button>
                  <button onClick={() => handleForget(m)} style={{ ...linkBtn(colors), color: "#dc2626" }}>
                    {t("andresRobotModule.memory.forget")}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderPlaceholder = (phase) => (
    <div style={{ ...card, textAlign: "center", padding: 48, color: colors.textSecondary }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🚧</div>
      <p style={{ margin: 0 }}>{t("andresRobotModule.placeholder.comingSoon", { phase })}</p>
    </div>
  );

  const renderSafety = () => {
    const tierKeys = ["internal", "documents", "web", "mcp_bridge"];
    return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ ...card, color: colors.text, lineHeight: 1.7 }}>
        <h3 style={{ marginTop: 0 }}>{t("andresRobotModule.safety.title")}</h3>
        <p style={{ color: colors.textSecondary }}>{t("andresRobotModule.safety.intro")}</p>
        <ul style={{ color: colors.textSecondary }}>
          <li>{t("andresRobotModule.safety.i1")}</li>
          <li>{t("andresRobotModule.safety.i2")}</li>
          <li>{t("andresRobotModule.safety.i3")}</li>
          <li>{t("andresRobotModule.safety.i4")}</li>
        </ul>
        <p style={{ fontSize: 13, color: colors.textSecondary, fontStyle: "italic" }}>
          {t("andresRobotModule.safety.controlsNote")}
        </p>
      </div>

      {/* Research tiers — internal < documents < web < mcp_bridge */}
      <div style={{ ...card, color: colors.text }}>
        <h3 style={{ marginTop: 0 }}>{t("andresRobotModule.tiers.title")}</h3>
        <p style={{ fontSize: 13, color: colors.textSecondary }}>{t("andresRobotModule.tiers.intro")}</p>
        {!tiers ? (
          <div style={{ color: colors.textSecondary, fontStyle: "italic" }}>{t("andresRobotModule.common.loading")}</div>
        ) : (
          <div style={{ display: "grid", gap: 10, marginTop: 6 }}>
            {tierKeys.map((k, i) => (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" }}>
                <div>
                  <strong style={{ color: colors.text }}>{i + 1}. {t(`andresRobotModule.tiers.${k}.name`)}</strong>
                  <div style={{ fontSize: 12.5, color: colors.textSecondary }}>{t(`andresRobotModule.tiers.${k}.desc`)}</div>
                </div>
                <span
                  onClick={() => toggleTier(k)}
                  style={{
                    cursor: "pointer", userSelect: "none", padding: "5px 14px", borderRadius: 999, fontSize: 12, fontWeight: 600,
                    border: `1px solid ${tiers[k] ? colors.primary : colors.border}`,
                    background: tiers[k] ? colors.primary : "transparent",
                    color: tiers[k] ? "#fff" : colors.textSecondary, whiteSpace: "nowrap",
                  }}
                >
                  {tiers[k] ? t("andresRobotModule.tiers.on") : t("andresRobotModule.tiers.off")}
                </span>
              </div>
            ))}
          </div>
        )}
        <p style={{ fontSize: 12, color: colors.textSecondary, fontStyle: "italic", marginTop: 10 }}>
          {t("andresRobotModule.tiers.note")}
        </p>
      </div>

      {/* MCP Nervous System Inspector (Read-only catalog) */}
      <div style={{ ...card, borderLeft: `4px solid ${colors.primary}`, color: colors.text }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <h3 style={{ margin: 0 }}>⚡ {t("andresRobotModule.mcpInspector.title")}</h3>
          <span style={{
            fontSize: 11, fontWeight: 700, padding: "2px 9px", borderRadius: 999,
            background: tiers?.mcp_bridge ? "#dcfce7" : colors.background,
            color: tiers?.mcp_bridge ? "#166534" : colors.textSecondary,
            border: `1px solid ${tiers?.mcp_bridge ? "#86efac" : colors.border}`,
          }}>
            {tiers?.mcp_bridge
              ? t("andresRobotModule.mcpInspector.activeBadge")
              : t("andresRobotModule.mcpInspector.inactiveBadge")}
          </span>
        </div>
        <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 12px", lineHeight: 1.55 }}>
          {t("andresRobotModule.mcpInspector.intro")}
        </p>
        {mcpStatus?.servers?.length > 0 && (
          <div style={{ display: "grid", gap: 10 }}>
            {mcpStatus.servers.map((srv) => (
              <div key={srv.id} style={{ padding: 12, borderRadius: 8, background: colors.background, border: `1px solid ${colors.border}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 13.5, fontFamily: "monospace", color: colors.text }}>
                    {srv.name} ({srv.id})
                  </strong>
                  <span style={{ fontSize: 11, color: colors.textSecondary }}>
                    v{srv.version} · {srv.tool_count} {t("andresRobotModule.mcpInspector.toolsLabel")}
                  </span>
                </div>
                <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
                  {(srv.tools || []).map((tool) => (
                    <div key={tool.name} style={{ fontSize: 12, color: colors.text, lineHeight: 1.45 }}>
                      <code style={{ background: colors.cardBackground, padding: "1px 6px", borderRadius: 4, fontWeight: 700 }}>
                        {tool.name}
                      </code>{" "}
                      <span style={{ fontSize: 11, color: colors.primary, fontFamily: "monospace" }}>
                        [{tool.method} {tool.path}]
                      </span>{" "}
                      <span style={{ color: colors.textSecondary }}>— {tool.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    );
  };

  const renderTab = () => {
    if (activeTab === "home") return renderHome();
    if (activeTab === "conversation") return renderConversation();
    if (activeTab === "nora") return <NoraDialogue onProfileChange={loadProfile} />;
    if (activeTab === "memory") return renderMemory();
    if (activeTab === "personality") return <Personality profile={profile} />;
    if (activeTab === "creative") return <Creative onProfileChange={loadProfile} />;
    if (activeTab === "skills") return <Skills onProfileChange={loadProfile} />;
    if (activeTab === "humanLab") return <HumanLab onProfileChange={loadProfile} />;
    if (activeTab === "projects") return <Projects onProfileChange={loadProfile} />;
    if (activeTab === "journal") return <Journal onProfileChange={loadProfile} />;
    if (activeTab === "evolution") return <Evolution profile={profile} onProfileChange={loadProfile} />;
    if (activeTab === "progress") return <Progress />;
    if (activeTab === "library") return <KnowledgeSources />;
    if (activeTab === "safety") return renderSafety();
    const tab = TABS.find((x) => x.id === activeTab);
    return renderPlaceholder(tab?.phase || "V1");
  };

  return (
    <div style={{ minHeight: "100vh", background: colors.background }}>
      {/* Hero */}
      <div style={{ background: "linear-gradient(135deg, #0f766e 0%, #155e75 50%, #1e3a8a 100%)", color: "white", padding: "28px 32px" }}>
        <div style={{ display: "inline-block", padding: "3px 10px", borderRadius: 999, background: "rgba(0,0,0,0.25)", fontSize: 10, fontWeight: 700, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>
          {t("andresRobotModule.statusBadge")}
        </div>
        <h1 style={{ margin: 0, fontSize: 26, fontWeight: 700 }}>🤖 {t("andresRobotModule.moduleTitle")}</h1>
        <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.92, maxWidth: 760 }}>{t("andresRobotModule.moduleSubtitle")}</p>
      </div>

      {/* Tabs */}
      <div style={{ background: colors.cardBackground, borderBottom: `1px solid ${colors.border}`, padding: "0 24px", overflowX: "auto" }}>
        <nav style={{ display: "flex", gap: 18, whiteSpace: "nowrap" }}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "14px 4px", border: "none",
                borderBottom: `2px solid ${activeTab === tab.id ? colors.primary : "transparent"}`,
                background: "transparent", fontSize: 14, fontWeight: 500,
                color: activeTab === tab.id ? colors.primary : colors.textSecondary, cursor: "pointer",
              }}
            >
              <span style={{ marginRight: 6 }}>{tab.icon}</span>
              {t(`andresRobotModule.tabs.${tab.id}`)}
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div style={{ padding: 24 }}>{renderTab()}</div>
    </div>
  );
}
