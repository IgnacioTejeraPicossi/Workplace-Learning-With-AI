import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import {
  getNoraInfo, listNoraDialogues, createNoraDialogue, getNoraDialogue,
  draftNoraTurn, sendNoraTurn, sendNoraReply, rememberNoraDialogue, closeNoraDialogue,
} from "../api";

/**
 * Andrés ↔ Nora — supervised inter-AI dialogue.
 *
 * Honest design: Nora (Nuance Labs) is a real-time voice/video avatar whose API is
 * gated behind a sign-up, so Andrés cannot talk to her autonomously. Instead Andrés
 * DRAFTS each message, the user approves/edits and relays it to Nora, and pastes
 * Nora's reply back (relay mode). A clearly-labelled SIMULATED Nora (local model
 * role-play) lets the loop run end-to-end without the real relay. Every turn is
 * stored so the exchange becomes part of Andrés' experience. No credentials here.
 */
export default function NoraDialogue({ onProfileChange }) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const tr = (k, d) => t(`andresRobotModule.nora.${k}`, d);

  const [info, setInfo] = useState(null);
  const [dialogues, setDialogues] = useState([]);
  const [active, setActive] = useState(null);     // full dialogue with turns
  const [newMode, setNewMode] = useState("relay");
  const [newTitle, setNewTitle] = useState("");
  const [instruction, setInstruction] = useState("");
  const [draft, setDraft] = useState(null);        // { text, is_mock } pending approval
  const [noraInput, setNoraInput] = useState("");
  const [busy, setBusy] = useState("");            // which action is running
  const [err, setErr] = useState("");

  const card = { background: colors.cardBackground, border: `1px solid ${colors.border}`, borderRadius: 12, padding: 18 };
  const btn = (bg, fg) => ({ background: bg, color: fg, border: 0, borderRadius: 8, padding: "9px 16px", fontWeight: 600, cursor: "pointer" });

  const loadList = useCallback(async () => {
    try { const r = await listNoraDialogues(); setDialogues(r.dialogues || []); } catch { setDialogues([]); }
  }, []);

  useEffect(() => {
    getNoraInfo().then(setInfo).catch(() => setInfo(null));
    loadList();
  }, [loadList]);

  const openDialogue = async (id) => {
    setErr(""); setDraft(null); setNoraInput("");
    try { setActive(await getNoraDialogue(id)); } catch (e) { setErr(String(e.message || e)); }
  };

  const handleCreate = async () => {
    setBusy("create"); setErr("");
    try {
      const d = await createNoraDialogue(newTitle.trim(), newMode);
      setNewTitle(""); setDraft(null); setNoraInput("");
      setActive(d); await loadList();
    } catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const handleDraft = async () => {
    if (!active) return;
    setBusy("draft"); setErr("");
    try {
      const r = await draftNoraTurn(active.dialogue_id, instruction.trim());
      setDraft({ text: r.draft, is_mock: r.is_mock });
    } catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const handleSend = async () => {
    if (!active || !draft || !draft.text.trim()) return;
    setBusy("send"); setErr("");
    try {
      const updated = await sendNoraTurn(active.dialogue_id, draft.text.trim(), true);
      setActive(updated); setDraft(null); setInstruction(""); await loadList();
    } catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const handleNoraReply = async () => {
    if (!active || !noraInput.trim()) return;
    setBusy("nora"); setErr("");
    try {
      const updated = await sendNoraReply(active.dialogue_id, noraInput.trim());
      setActive(updated); setNoraInput("");
    } catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const handleRemember = async () => {
    if (!active) return;
    const text = window.prompt(tr("rememberPrompt", "Summarise what Andrés learned from this exchange (one or two sentences):"));
    if (!text || !text.trim()) return;
    setBusy("remember"); setErr("");
    try { await rememberNoraDialogue(active.dialogue_id, text.trim()); if (onProfileChange) onProfileChange(); }
    catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const handleClose = async () => {
    if (!active) return;
    setBusy("close"); setErr("");
    try { const updated = await closeNoraDialogue(active.dialogue_id); setActive(updated); await loadList(); }
    catch (e) { setErr(String(e.message || e)); }
    setBusy("");
  };

  const lastSpeaker = active && active.turns && active.turns.length
    ? active.turns[active.turns.length - 1].speaker : null;
  const isOpen = active && active.status === "open";
  const isRelay = active && active.mode === "relay";
  // In relay mode, after Andrés' turn the user relays it and pastes Nora's reply.
  const awaitingNora = isOpen && isRelay && lastSpeaker === "andres";

  return (
    <div style={{ display: "grid", gap: 14 }}>
      {/* Honest banner */}
      <div style={{ ...card, borderLeft: `4px solid ${colors.primary}` }}>
        <strong style={{ color: colors.text }}>🤝 {tr("title", "You ↔ Nora — guided relay")}</strong>
        <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.55 }}>
          {tr("intro", "Nora (Nuance Labs) is a real-time voice/video AI. In this relay mode you talk to the real Nora in your browser: an on-board assistant drafts each message for you to approve, edit and relay, then you paste her reply back. Every turn is supervised by you; the app never sends anything to Nora on its own. (For a direct in-app conversation, use the Live avatar tab.)")}
        </p>
        {info && info.nora_url && (
          <a href={info.nora_url} target="_blank" rel="noopener noreferrer"
             style={{ display: "inline-block", marginTop: 10, ...btn(colors.primaryLight, colors.primary), textDecoration: "none" }}>
            ↗ {tr("openNora", "Open Nora (nuancelabs.ai)")}
          </a>
        )}
      </div>

      {/* New dialogue */}
      <div style={{ ...card, display: "grid", gap: 10 }}>
        <strong style={{ color: colors.text }}>{tr("newTitle", "Start a new dialogue")}</strong>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {["relay", "simulated"].map((m) => (
            <span key={m} onClick={() => setNewMode(m)} style={{
              cursor: "pointer", padding: "6px 12px", borderRadius: 999, fontSize: 12.5, fontWeight: 600,
              border: `1px solid ${newMode === m ? colors.primary : colors.border}`,
              background: newMode === m ? colors.primary : "transparent",
              color: newMode === m ? "#fff" : colors.textSecondary,
            }}>
              {m === "relay" ? `🔁 ${tr("modeRelay", "Relay (real Nora, via you)")}` : `🧪 ${tr("modeSim", "Simulated Nora")}`}
            </span>
          ))}
          <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                 placeholder={tr("titlePlaceholder", "Title (optional)")}
                 style={{ flex: 1, minWidth: 180, padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text }} />
          <button onClick={handleCreate} disabled={busy === "create"} style={btn(colors.primary, "#fff")}>
            {busy === "create" ? "…" : tr("create", "Create")}
          </button>
        </div>
        <div style={{ fontSize: 12, color: colors.textSecondary, fontStyle: "italic" }}>
          {newMode === "simulated"
            ? tr("simNote", "Simulated mode: a clearly-labelled stand-in (local model role-playing Nora) replies automatically — for trying the loop without the real relay.")
            : tr("relayNote", "Relay mode: you carry the message to the real Nora and paste her reply back. The on-board assistant drafts it for you. Nothing is sent to Nora by the app.")}
        </div>
      </div>

      {err && <div style={{ color: "#dc2626", fontWeight: 600 }}>⛔ {err}</div>}

      {/* Active dialogue */}
      {active && (
        <div style={{ ...card, display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div>
              <strong style={{ color: colors.text }}>{active.title || tr("untitled", "Untitled dialogue")}</strong>
              <span style={{ marginLeft: 8, padding: "2px 9px", borderRadius: 999, fontSize: 11, fontWeight: 700,
                background: active.mode === "simulated" ? "#fef3c7" : colors.primaryLight,
                color: active.mode === "simulated" ? "#92400e" : colors.primary }}>
                {active.mode === "simulated" ? tr("simTag", "SIMULATED") : tr("relayTag", "RELAY")}
              </span>
              {active.status === "closed" && (
                <span style={{ marginLeft: 6, fontSize: 11, color: colors.textSecondary }}>· {tr("closed", "closed")}</span>
              )}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={handleRemember} disabled={busy === "remember"} style={{ ...btn(colors.primaryLight, colors.primary), fontSize: 12.5, padding: "7px 12px" }}>
                🌱 {tr("remember", "Remember this")}
              </button>
              {isOpen && (
                <button onClick={handleClose} disabled={busy === "close"} style={{ ...btn("transparent", colors.textSecondary), border: `1px solid ${colors.border}`, fontSize: 12.5, padding: "7px 12px" }}>
                  {tr("closeBtn", "Close")}
                </button>
              )}
            </div>
          </div>

          {/* Turns */}
          <div style={{ display: "grid", gap: 10, maxHeight: 420, overflowY: "auto" }}>
            {(!active.turns || active.turns.length === 0) && (
              <p style={{ color: colors.textSecondary, fontStyle: "italic", margin: 0 }}>
                {tr("emptyTurns", "No turns yet. Let Andrés draft his opening message to Nora.")}
              </p>
            )}
            {(active.turns || []).map((turn) => {
              const mine = turn.speaker === "andres";
              return (
                <div key={turn.idx} style={{ alignSelf: mine ? "flex-start" : "flex-end", maxWidth: "88%" }}>
                  <div style={{ fontSize: 11, color: colors.textSecondary, marginBottom: 2 }}>
                    {mine ? "🤖 Andrés" : "💬 Nora"}
                    {turn.simulated && <em style={{ marginLeft: 6 }}>({tr("simulatedLabel", "simulated")})</em>}
                    {turn.edited && <span style={{ marginLeft: 6 }}>· {tr("editedLabel", "edited by you")}</span>}
                  </div>
                  <div style={{
                    background: mine ? colors.primaryLight : (active.mode === "simulated" ? "#fffbeb" : colors.background),
                    color: colors.text, padding: "10px 14px", borderRadius: 10, whiteSpace: "pre-wrap", lineHeight: 1.5, fontSize: 14,
                    border: `1px solid ${colors.border}`,
                  }}>
                    {turn.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controls */}
          {isOpen && !awaitingNora && !draft && (
            <div style={{ display: "grid", gap: 8 }}>
              <input type="text" value={instruction} onChange={(e) => setInstruction(e.target.value)}
                     placeholder={tr("instructionPlaceholder", "Optional: steer Andrés' next message (e.g. 'ask her about memory')")}
                     style={{ padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.background, color: colors.text }} />
              <button onClick={handleDraft} disabled={busy === "draft"} style={btn(colors.primary, "#fff")}>
                {busy === "draft" ? tr("drafting", "Andrés is drafting…") : `✍️ ${tr("draftBtn", "Let Andrés draft his next message")}`}
              </button>
            </div>
          )}

          {/* Pending draft — approve / edit / send */}
          {isOpen && draft && (
            <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 10, border: `1px dashed ${colors.primary}`, background: colors.background }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: colors.primary }}>
                ✍️ {tr("draftReady", "Andrés' draft — review, edit, then send")}
                {draft.is_mock && <em style={{ fontWeight: 400, color: colors.textSecondary }}> · {tr("offline", "offline fallback")}</em>}
              </div>
              <textarea value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} rows={4}
                        style={{ padding: "10px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.cardBackground, color: colors.text, fontSize: 14, lineHeight: 1.5, resize: "vertical" }} />
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <button onClick={handleSend} disabled={busy === "send"} style={btn(colors.primary, "#fff")}>
                  {busy === "send" ? "…" : (isRelay ? `✅ ${tr("approveRelay", "Approve (I'll relay it to Nora)")}` : `✅ ${tr("approveSim", "Approve & send to simulated Nora")}`)}
                </button>
                <button onClick={() => { setDraft(null); handleDraft(); }} disabled={busy === "draft"} style={{ ...btn("transparent", colors.textSecondary), border: `1px solid ${colors.border}` }}>
                  🔄 {tr("redraft", "Re-draft")}
                </button>
                <button onClick={() => setDraft(null)} style={{ ...btn("transparent", colors.textSecondary), border: `1px solid ${colors.border}` }}>
                  {tr("discard", "Discard")}
                </button>
              </div>
            </div>
          )}

          {/* Relay: paste Nora's real reply */}
          {awaitingNora && (
            <div style={{ display: "grid", gap: 8, padding: 12, borderRadius: 10, border: `1px solid ${colors.border}`, background: colors.background }}>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: colors.text }}>
                💬 {tr("pasteTitle", "Relay this to Nora, then paste her reply here")}
              </div>
              <textarea value={noraInput} onChange={(e) => setNoraInput(e.target.value)} rows={3}
                        placeholder={tr("pastePlaceholder", "Paste Nora's reply…")}
                        style={{ padding: "10px 12px", borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.cardBackground, color: colors.text, fontSize: 14, lineHeight: 1.5, resize: "vertical" }} />
              <button onClick={handleNoraReply} disabled={busy === "nora" || !noraInput.trim()} style={btn(colors.primary, "#fff")}>
                {busy === "nora" ? "…" : `➕ ${tr("addNora", "Add Nora's reply")}`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* History */}
      <div style={{ ...card }}>
        <strong style={{ color: colors.text }}>{tr("historyTitle", "Your dialogues")}</strong>
        {dialogues.length === 0 && <p style={{ color: colors.textSecondary, fontStyle: "italic", margin: "6px 0 0" }}>{tr("historyEmpty", "No dialogues yet.")}</p>}
        <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
          {dialogues.map((d) => (
            <div key={d.dialogue_id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "8px 0", borderTop: `1px solid ${colors.border}` }}>
              <div style={{ fontSize: 13, color: colors.text }}>
                {d.title || tr("untitled", "Untitled dialogue")}
                <span style={{ marginLeft: 8, fontSize: 11, color: colors.textSecondary }}>
                  {d.mode === "simulated" ? tr("simTag", "SIMULATED") : tr("relayTag", "RELAY")} · {d.turn_count} {tr("turns", "turns")} · {d.status}
                </span>
              </div>
              <button onClick={() => openDialogue(d.dialogue_id)} style={{ ...btn(colors.primaryLight, colors.primary), fontSize: 12.5, padding: "6px 12px" }}>
                {tr("open", "Open")}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
