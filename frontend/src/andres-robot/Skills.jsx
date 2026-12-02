import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useTheme } from "../ThemeContext";
import {
  draftAndresSkill, proposeAndresSkill, getAndresSkills, getAndresSkillMetrics,
  approveAndresSkill, rejectAndresSkill, runAndresSkill, deleteAndresSkill,
  getAndresConnectedSkills, consultAndresConnectedSkill,
} from "../api";

const toSkillLang = (lng) => (lng === "es" ? "es" : lng === "no" ? "no" : "en");
// Evidence-level colors for the Enonic Red Cross expert's tagged answers.
const EVIDENCE_COLORS = {
  // Enonic Red Cross expert levels
  "platform-doc": "#1d4ed8", "project-fact": "#047857", "project-observation": "#b45309",
  "test-recipe": "#6d28d9", "guidance": "#475569", "unsupported": "#b91c1c",
  // AGI Progress Hub expert levels
  "workshop-verdict": "#be185d", principle: "#1d4ed8", tracker: "#047857",
  scenario: "#b45309", benefit: "#6d28d9",
  // Map of Knowledge expert levels
  "module-fact": "#1d4ed8", metric: "#047857", cluster: "#6d28d9",
  recommendation: "#b45309", navigation: "#0e7490",
  // evidence_status
  supported: "#047857", partial: "#b45309", insufficient: "#b91c1c",
};

/**
 * Andrés — Skills tab (V4). A bounded, auditable skill library.
 *
 * Per Andrés' own V4 ask: strict sandbox, comprehensible metrics, proposal
 * traceability, human approval. Every skill is a pure `def skill(x)` that must
 * pass a static safety check before it can be stored as runnable, and must be
 * user-approved before it counts as active. Skills run only in the sandbox.
 */
const STATUS_COLORS = {
  active: "#16a34a", pending: "#d97706", blocked: "#dc2626", rejected: "#6b7280",
};

export default function Skills({ onProfileChange }) {
  const { t, i18n } = useTranslation("common");
  const { colors } = useTheme();
  const [skills, setSkills] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [connected, setConnected] = useState([]);
  const [consultQ, setConsultQ] = useState({});      // skillId -> question
  const [consultRes, setConsultRes] = useState({});  // skillId -> { answer, attribution }
  const [consultBusy, setConsultBusy] = useState({}); // skillId -> bool
  const [task, setTask] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [code, setCode] = useState("");
  const [autoRepaired, setAutoRepaired] = useState(false);
  const [busy, setBusy] = useState(false);
  const [runInputs, setRunInputs] = useState({});   // skillId -> raw JSON string
  const [runResults, setRunResults] = useState({});  // skillId -> result

  const STARTER_TEMPLATES = [
    {
      key: "wordCount",
      name: "word_frequency_summary",
      desc: "Count total words, unique words, and top 5 longest words in a string.",
      code:
        "def skill(x):\n" +
        "    words = [w.strip('.,!?;:()[]\"\\'') for w in str(x or '').split()]\n" +
        "    words = [w.lower() for w in words if w]\n" +
        "    longest = sorted(set(words), key=lambda w: (-len(w), w))[:5]\n" +
        "    return {'total_words': len(words), 'unique_words': len(set(words)), 'longest': longest}\n",
    },
    {
      key: "numStats",
      name: "numeric_stats_summary",
      desc: "Compute count, sum, min, max, and mean for a list of numbers.",
      code:
        "def skill(x):\n" +
        "    nums = [float(v) for v in (x if isinstance(x, list) else [x]) if isinstance(v, (int, float))]\n" +
        "    if not nums:\n" +
        "        return {'count': 0}\n" +
        "    return {'count': len(nums), 'sum': round(sum(nums), 4), 'min': min(nums), 'max': max(nums), 'mean': round(sum(nums) / len(nums), 4)}\n",
    },
    {
      key: "checklist",
      name: "markdown_checklist",
      desc: "Turn a list of strings (or newline-separated text) into a Markdown checklist.",
      code:
        "def skill(x):\n" +
        "    items = x if isinstance(x, list) else str(x or '').splitlines()\n" +
        "    clean = [str(i).strip() for i in items if str(i).strip()]\n" +
        "    return '\\n'.join('- [ ] ' + i for i in clean)\n",
    },
  ];

  const applyTemplate = (tpl) => {
    setAutoRepaired(false);
    setName(tpl.name);
    setDescription(tpl.desc);
    setCode(tpl.code);
  };

  const load = useCallback(async () => {
    try {
      const [s, m, c] = await Promise.all([
        getAndresSkills().catch(() => ({ skills: [] })),
        getAndresSkillMetrics().catch(() => null),
        getAndresConnectedSkills().catch(() => ({ skills: [] })),
      ]);
      setSkills(s.skills || []);
      setMetrics(m);
      setConnected(c.skills || []);
    } catch (e) { /* offline */ }
  }, []);

  useEffect(() => { load(); }, [load]);

  const consult = async (skillId) => {
    const q = (consultQ[skillId] || "").trim();
    if (!q) return;
    setConsultBusy((b) => ({ ...b, [skillId]: true }));
    try {
      const res = await consultAndresConnectedSkill(skillId, q, toSkillLang(i18n.language));
      setConsultRes((r) => ({ ...r, [skillId]: res }));
    } catch (e) {
      setConsultRes((r) => ({ ...r, [skillId]: { error: e?.message || "error" } }));
    }
    setConsultBusy((b) => ({ ...b, [skillId]: false }));
  };

  const draft = async () => {
    if (!task.trim()) return;
    setBusy(true);
    setAutoRepaired(false);
    try {
      const d = await draftAndresSkill(task.trim());
      setName(d.name || "skill");
      setDescription(d.description || "");
      setCode(d.code || "");
      setAutoRepaired(Boolean(d.auto_repaired));
    } catch (e) { /* offline */ }
    setBusy(false);
  };

  const propose = async () => {
    if (!code.trim()) return;
    setBusy(true);
    setAutoRepaired(false);
    try {
      await proposeAndresSkill({ name: name.trim() || "skill", description: description.trim(), code });
      setName(""); setDescription(""); setCode(""); setTask("");
      await load();
    } catch (e) { /* offline */ }
    setBusy(false);
  };

  const act = async (fn, s) => {
    try { await fn(s._id); await load(); onProfileChange && onProfileChange(); }
    catch (e) { /* offline */ }
  };

  const run = async (s) => {
    let input = runInputs[s._id];
    try { input = JSON.parse(input); } catch (e) { /* pass raw string */ }
    try {
      const res = await runAndresSkill(s._id, input);
      setRunResults((r) => ({ ...r, [s._id]: res }));
      await load();
    } catch (e) {
      setRunResults((r) => ({ ...r, [s._id]: { ok: false, error: e?.message || "error" } }));
    }
  };

  const card = {
    background: colors.cardBackground, border: `1px solid ${colors.border}`,
    borderRadius: 12, padding: 20,
  };
  const input = {
    padding: "9px 12px", borderRadius: 8, border: `1px solid ${colors.border}`,
    background: colors.background, color: colors.text, width: "100%", boxSizing: "border-box",
  };
  const mono = { fontFamily: "monospace", fontSize: 13 };

  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ ...card, lineHeight: 1.6 }}>
        <strong style={{ color: colors.text }}>{t("andresRobotModule.skills.title")}</strong>
        <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0" }}>
          {t("andresRobotModule.skills.intro")}
        </p>
      </div>

      {/* Connected skills — specialized expert agents Andrés can consult */}
      {connected.length > 0 && (
        <div style={{ ...card, display: "grid", gap: 12, borderLeft: `3px solid ${colors.primary}` }}>
          <div>
            <strong style={{ color: colors.text }}>🔗 {t("andresRobotModule.skills.connected.title")}</strong>
            <p style={{ fontSize: 13, color: colors.textSecondary, margin: "6px 0 0", lineHeight: 1.6 }}>
              {t("andresRobotModule.skills.connected.intro")}
            </p>
          </div>
          {connected.map((s) => {
            const res = consultRes[s.id];
            const ans = res && res.answer;
            const health = s.health || {};
            return (
              <div key={s.id} style={{ ...card, padding: 16, background: colors.background }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ color: colors.text }}>{s.icon} {s.name}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: health.available ? "#16a34a" : "#dc2626" }}>
                    {health.available
                      ? t("andresRobotModule.skills.connected.available")
                      : t("andresRobotModule.skills.connected.unavailable")}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: colors.textSecondary, margin: "4px 0" }}>{s.domain}</div>
                <p style={{ fontSize: 13, color: colors.text, margin: "0 0 8px", lineHeight: 1.6 }}>{s.description}</p>

                {/* consult box */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  <input style={{ ...input, flex: 1, minWidth: 180 }}
                         value={consultQ[s.id] ?? ""}
                         onChange={(e) => setConsultQ((q) => ({ ...q, [s.id]: e.target.value }))}
                         onKeyDown={(e) => { if (e.key === "Enter") consult(s.id); }}
                         placeholder={t("andresRobotModule.skills.connected.askPlaceholder")} />
                  <button onClick={() => consult(s.id)} disabled={consultBusy[s.id] || !(consultQ[s.id] || "").trim()}
                          style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "9px 16px", fontWeight: 600,
                                   cursor: consultBusy[s.id] ? "not-allowed" : "pointer", opacity: consultBusy[s.id] || !(consultQ[s.id] || "").trim() ? 0.6 : 1 }}>
                    {consultBusy[s.id] ? "…" : t("andresRobotModule.skills.connected.consult")}
                  </button>
                </div>

                {/* result — the expert's cited, evidence-tagged answer, attributed */}
                {res && res.error && (
                  <div style={{ marginTop: 10, color: "#dc2626", fontSize: 13 }}>✗ {res.error}</div>
                )}
                {ans && (
                  <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
                    <div style={{ fontSize: 11.5, fontStyle: "italic", color: colors.textSecondary,
                                  padding: "6px 10px", borderRadius: 8, background: colors.cardBackground, border: `1px dashed ${colors.border}` }}>
                      ↪ {res.attribution}
                    </div>
                    {ans.is_mock && (
                      <div style={{ fontSize: 11.5, color: "#92400e", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "6px 10px" }}>
                        {t("andresRobotModule.skills.connected.mockNote")}
                      </div>
                    )}
                    <p style={{ margin: 0, color: colors.text, lineHeight: 1.6, fontSize: 14 }}>{ans.short_answer}</p>
                    {Array.isArray(ans.sections) && ans.sections.map((sec, i) => (
                      <div key={i} style={{ border: `1px solid ${colors.border}`, borderRadius: 8, padding: 10, background: colors.cardBackground }}>
                        <span style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.3,
                                       color: EVIDENCE_COLORS[sec.level] || colors.textSecondary }}>{sec.level}</span>
                        <p style={{ margin: "6px 0 0", fontSize: 13, color: colors.text, lineHeight: 1.55 }}>{sec.text}</p>
                        {Array.isArray(sec.sources) && sec.sources.length > 0 && (
                          <div style={{ marginTop: 6, fontSize: 11.5, color: colors.textSecondary }}>
                            {t("andresRobotModule.skills.connected.sources")}: {sec.sources.join(" · ")}
                          </div>
                        )}
                      </div>
                    ))}
                    {ans.evidence_status && (
                      <div style={{ fontSize: 12, color: colors.textSecondary }}>
                        {t("andresRobotModule.skills.connected.evidence")}:{" "}
                        <span style={{ fontWeight: 700, color: EVIDENCE_COLORS[ans.evidence_status] || colors.text }}>{ans.evidence_status}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Metrics */}
      {metrics && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 10 }}>
          {[
            ["active", metrics.active], ["pending", metrics.pending],
            ["blocked", metrics.blocked], ["runs", metrics.runs],
          ].map(([k, v]) => (
            <div key={k} style={{ ...card, textAlign: "center", padding: 12 }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: colors.primary }}>{v ?? 0}</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>{t(`andresRobotModule.skills.metrics.${k}`)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Draft + propose */}
      <div style={{ ...card, display: "grid", gap: 8 }}>
        <strong style={{ color: colors.text }}>{t("andresRobotModule.skills.proposeTitle")}</strong>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input style={{ ...input, flex: 1, minWidth: 180 }} value={task} onChange={(e) => setTask(e.target.value)}
                 placeholder={t("andresRobotModule.skills.taskPlaceholder")} />
          <button onClick={draft} disabled={busy || !task.trim()}
                  style={{ background: "transparent", border: `1px solid ${colors.primary}`, color: colors.primary, borderRadius: 8, padding: "9px 16px", fontWeight: 600, cursor: busy || !task.trim() ? "not-allowed" : "pointer", opacity: busy || !task.trim() ? 0.6 : 1 }}>
            {busy ? "…" : t("andresRobotModule.skills.draft")}
          </button>
        </div>
        {/* Starter templates */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11.5, color: colors.textSecondary }}>
            💪 {t("andresRobotModule.skills.templatesLabel")}:
          </span>
          {STARTER_TEMPLATES.map((tpl) => (
            <button
              key={tpl.key}
              type="button"
              onClick={() => applyTemplate(tpl)}
              style={{
                background: colors.background,
                border: `1px solid ${colors.border}`,
                color: colors.text,
                borderRadius: 999,
                padding: "3px 10px",
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              {t(`andresRobotModule.skills.templates.${tpl.key}`, tpl.name)}
            </button>
          ))}
        </div>
        {autoRepaired && (
          <div style={{
            padding: "6px 10px", borderRadius: 8, background: "#eff6ff",
            border: "1px solid #bfdbfe", color: "#1e40af", fontSize: 12,
          }}>
            🔧 {t("andresRobotModule.skills.autoRepairedNote")}
          </div>
        )}
        <input style={input} value={name} onChange={(e) => setName(e.target.value)}
               placeholder={t("andresRobotModule.skills.namePlaceholder")} />
        <input style={input} value={description} onChange={(e) => setDescription(e.target.value)}
               placeholder={t("andresRobotModule.skills.descPlaceholder")} />
        <textarea style={{ ...input, ...mono, minHeight: 120, resize: "vertical" }} value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder={"def skill(x):\n    return x"} />
        <div style={{ fontSize: 11, color: colors.textSecondary }}>{t("andresRobotModule.skills.safetyNote")}</div>
        <div>
          <button onClick={propose} disabled={busy || !code.trim()}
                  style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "10px 18px", fontWeight: 600, cursor: busy || !code.trim() ? "not-allowed" : "pointer", opacity: busy || !code.trim() ? 0.6 : 1 }}>
            {t("andresRobotModule.skills.propose")}
          </button>
        </div>
      </div>

      {/* Skill list */}
      {skills.length === 0 ? (
        <div style={{ ...card, textAlign: "center", color: colors.textSecondary, fontStyle: "italic" }}>
          {t("andresRobotModule.skills.empty")}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {skills.map((s) => {
            const runnable = s.status === "pending" || s.status === "active";
            const res = runResults[s._id];
            return (
              <div key={s._id} style={{ ...card, padding: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <strong style={{ color: colors.text, ...mono }}>{s.name}</strong>
                  <span style={{ fontSize: 11, fontWeight: 700, color: STATUS_COLORS[s.status] || colors.textSecondary }}>
                    {t(`andresRobotModule.skills.status.${s.status}`, s.status)}
                  </span>
                </div>
                {s.description && <p style={{ color: colors.textSecondary, fontSize: 13, margin: "4px 0 8px" }}>{s.description}</p>}
                <pre style={{ ...mono, background: colors.background, border: `1px solid ${colors.border}`, borderRadius: 8, padding: 12, overflowX: "auto", color: colors.text, margin: 0 }}>{s.code}</pre>

                {/* safety verdict */}
                {s.safety && !s.safety.ok && (
                  <div style={{ marginTop: 8, padding: 10, borderRadius: 8, background: "#fef2f2", border: "1px dashed #dc2626" }}>
                    <strong style={{ fontSize: 12, color: "#991b1b" }}>🛡️ {t("andresRobotModule.skills.blockedTitle")}</strong>
                    <ul style={{ margin: "4px 0 0", paddingLeft: 18, color: "#991b1b", fontSize: 12 }}>
                      {s.safety.reasons.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}

                {/* run box */}
                {runnable && (
                  <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <input style={{ ...input, ...mono, flex: 1, minWidth: 160 }}
                           value={runInputs[s._id] ?? ""}
                           onChange={(e) => setRunInputs((r) => ({ ...r, [s._id]: e.target.value }))}
                           placeholder={t("andresRobotModule.skills.inputPlaceholder")} />
                    <button onClick={() => run(s)}
                            style={{ background: colors.primary, color: "#fff", border: 0, borderRadius: 8, padding: "8px 16px", fontWeight: 600, cursor: "pointer" }}>
                      {t("andresRobotModule.skills.run")}
                    </button>
                  </div>
                )}
                {res && (
                  <div style={{ marginTop: 8, ...mono, fontSize: 12, color: res.ok ? colors.text : "#dc2626" }}>
                    {res.ok
                      ? `→ ${JSON.stringify(res.output)}  (${res.duration_ms}ms)`
                      : `✗ ${res.error}`}
                  </div>
                )}

                {/* actions */}
                <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                  {s.status === "pending" && (
                    <>
                      <button onClick={() => act(approveAndresSkill, s)}
                              style={{ background: "#16a34a", color: "#fff", border: 0, borderRadius: 8, padding: "6px 14px", fontWeight: 600, cursor: "pointer" }}>
                        {t("andresRobotModule.skills.approve")}
                      </button>
                      <button onClick={() => act(rejectAndresSkill, s)}
                              style={{ background: "transparent", color: colors.textSecondary, border: `1px solid ${colors.border}`, borderRadius: 8, padding: "6px 14px", cursor: "pointer" }}>
                        {t("andresRobotModule.skills.reject")}
                      </button>
                    </>
                  )}
                  <button onClick={() => act(deleteAndresSkill, s)}
                          style={{ background: "transparent", border: 0, color: "#dc2626", fontSize: 12, fontWeight: 600, cursor: "pointer", marginLeft: "auto" }}>
                    {t("andresRobotModule.skills.delete")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
