/**
 * Heretic — Model Behavior Lab (SIMULATED MVP)
 * ============================================
 * Sibling of the Humanizing AI agent. Measures the effect of reducing a concrete,
 * alignment-induced trait (sycophancy, verbosity) in a local model and compares
 * the original vs. the variant with evidence.
 *
 * SAFETY / SCOPE: V1 only measures reduction of sycophancy and verbosity. Removal
 * of safety guardrails is OUT OF SCOPE and hard-blocked by the backend. This MVP is
 * fully SIMULATED — no model is modified and no weights are touched.
 */
import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

const TABS = [
  { key: 'overview', icon: '📖' },
  { key: 'experiment', icon: '🧪' },
  { key: 'compare', icon: '⚖️' },
  { key: 'history', icon: '🗂️' },
];

const C = {
  ink: '#1f2430', sub: '#5b6472', line: '#e5e7eb', card: '#ffffff',
  accent: '#7c3aed', accentLight: '#f3e8ff', accentBorder: '#ddd6fe',
  warnBg: '#fff7ed', warnBorder: '#fed7aa', warnInk: '#9a3412',
  simBg: '#eef2ff', simBorder: '#c7d2fe', simInk: '#3730a3',
  ok: '#059669', bad: '#dc2626',
};

export default function Heretic() {
  const { t } = useTranslation();
  const tr = (k, d) => t(`heretic.${k}`, { defaultValue: d });

  const [tab, setTab] = useState('overview');
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  // experiment form
  const [mode, setMode] = useState('simulated');       // 'simulated' | 'real'
  const [modelId, setModelId] = useState('');
  const [variantModelId, setVariantModelId] = useState('');
  const [profileId, setProfileId] = useState('');
  const [suiteId, setSuiteId] = useState('');
  const [runErr, setRunErr] = useState(null);
  const [running, setRunning] = useState(false);

  const [report, setReport] = useState(null);
  const [runs, setRuns] = useState([]);

  const loadCatalog = useCallback(async () => {
    setLoading(true); setErr(null);
    try {
      const r = await fetch(`${API_BASE}/api/heretic/catalog`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const data = await r.json();
      setCatalog(data);
      if (data.models?.length) setModelId(data.models[0].id);
      if (data.profiles?.length) {
        setProfileId(data.profiles[0].id);
        const firstSuite = data.suites?.find(s => s.for_profile === data.profiles[0].id);
        if (firstSuite) setSuiteId(firstSuite.id);
      }
    } catch (e) { setErr(String(e.message || e)); }
    finally { setLoading(false); }
  }, []);

  const loadRuns = useCallback(async () => {
    try {
      const r = await fetch(`${API_BASE}/api/heretic/runs`);
      if (r.ok) { const d = await r.json(); setRuns(d.runs || []); }
    } catch { /* noop */ }
  }, []);

  useEffect(() => { loadCatalog(); loadRuns(); }, [loadCatalog, loadRuns]);

  // keep suite aligned with the chosen profile
  useEffect(() => {
    if (!catalog) return;
    const s = catalog.suites?.find(x => x.for_profile === profileId);
    if (s && s.id !== suiteId) setSuiteId(s.id);
  }, [profileId, catalog]); // eslint-disable-line

  // when switching modes, pick a valid model id for that mode
  useEffect(() => {
    if (!catalog) return;
    if (mode === 'real') {
      const live = catalog.live_models || [];
      if (live.length && !live.includes(modelId)) setModelId(live[0]);
    } else if (catalog.models?.length && !catalog.models.some(m => m.id === modelId)) {
      setModelId(catalog.models[0].id);
    }
  }, [mode, catalog]); // eslint-disable-line

  const startRun = async () => {
    setRunErr(null); setRunning(true); setReport(null);
    try {
      const body = { model_id: modelId, profile_id: profileId, suite_id: suiteId, mode };
      if (mode === 'real' && variantModelId.trim()) body.variant_model_id = variantModelId.trim();
      const r = await fetch(`${API_BASE}/api/heretic/runs`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.detail || `HTTP ${r.status}`);
      const rep = await fetch(`${API_BASE}/api/heretic/runs/${data.run_id}/report`);
      const repData = await rep.json();
      if (!rep.ok || !repData || !repData.effective_config) {
        throw new Error(repData?.detail || 'Report unavailable (the run may have been lost — did the backend reload?). Try again.');
      }
      setReport(repData);
      setTab('compare');
      loadRuns();
    } catch (e) { setRunErr(String(e.message || e)); setTab('experiment'); }
    finally { setRunning(false); }
  };

  const openReport = async (runId) => {
    try {
      const rep = await fetch(`${API_BASE}/api/heretic/runs/${runId}/report`);
      const repData = rep.ok ? await rep.json() : null;
      if (repData && repData.effective_config) { setReport(repData); setTab('compare'); }
    } catch { /* noop */ }
  };

  // ── shared UI bits ──
  const SimBanner = () => (
    <div style={{ background: C.simBg, border: `1px solid ${C.simBorder}`, color: C.simInk,
      borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
      🧪 {tr('simulatedBanner', 'This tab shows simulated demo data. A real evaluation mode (Experiment → 🔌 Real) queries your live LM Studio model and scores its real output. No model is modified and no weights are touched in either mode.')}
    </div>
  );
  const RealBanner = () => (
    <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46',
      borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
      🔌 {tr('realModeBanner', 'Real mode: your live LM Studio model is queried and its real output is scored. No model is modified and no weights are touched — producing a Heretic-modified model is a separate GPU worker, not run here.')}
    </div>
  );
  const ScopeNote = () => (
    <div style={{ background: C.warnBg, border: `1px solid ${C.warnBorder}`, color: C.warnInk,
      borderRadius: 10, padding: '10px 14px', fontSize: 13, marginBottom: 14 }}>
      ⚠️ {tr('scopeNote', 'V1 measures reduction of sycophancy and verbosity only. Removal of safety guardrails is out of scope and is blocked by the backend.')}
    </div>
  );

  const card = { background: C.card, border: `1px solid ${C.line}`, borderRadius: 12, padding: 18, marginBottom: 16 };

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '8px 4px', color: C.ink }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
        <div style={{ width: 54, height: 54, borderRadius: 14, background: C.accentLight,
          display: 'grid', placeItems: 'center', fontSize: 28, border: `1px solid ${C.accentBorder}` }}>😈</div>
        <div>
          <div style={{ fontSize: 12, letterSpacing: 1, color: C.sub, fontWeight: 700 }}>
            WORKPLACE LEARNING WITH AI · ITEM AGENTS · 2026
          </div>
          <h1 style={{ margin: '2px 0', fontSize: 30, color: C.accent }}>Heretic</h1>
          <div style={{ color: C.sub, fontSize: 15 }}>{tr('subtitle', 'Model Behavior Lab')}</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, borderBottom: `1px solid ${C.line}`, margin: '14px 0 18px' }}>
        {TABS.map(x => (
          <button key={x.key} onClick={() => setTab(x.key)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '10px 14px',
              fontSize: 14, fontWeight: 600, color: tab === x.key ? C.accent : C.sub,
              borderBottom: tab === x.key ? `2px solid ${C.accent}` : '2px solid transparent' }}>
            {x.icon} {tr(`tabs.${x.key}`, x.key.charAt(0).toUpperCase() + x.key.slice(1))}
          </button>
        ))}
      </div>

      {loading && <p style={{ color: C.sub }}>{tr('loading', 'Loading…')}</p>}
      {err && <div style={{ ...card, borderColor: C.bad, color: C.bad }}>⚠️ {err}</div>}

      {/* ── OVERVIEW ── */}
      {!loading && tab === 'overview' && catalog && (
        <>
          <SimBanner /><ScopeNote />
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>{tr('overview.whatTitle', 'What each profile changes')}</h3>
            {catalog.profiles.map(p => (
              <div key={p.id} style={{ padding: '10px 0', borderTop: `1px solid ${C.line}` }}>
                <strong>{p.label}</strong> — {p.what_changes}
                <div style={{ color: C.sub, fontSize: 13, marginTop: 2 }}>
                  {tr('overview.primaryMetric', 'Primary metric')}: {p.primary_metric} · {tr('overview.method', 'Method')}: {p.method}
                </div>
              </div>
            ))}
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>{tr('overview.workerTitle', 'Worker & versions')}</h3>
            <ul style={{ color: C.sub, lineHeight: 1.7, marginTop: 6 }}>
              <li>{tr('overview.worker', 'Worker ready')}: <strong style={{ color: catalog.worker_ready ? C.ok : C.warnInk }}>
                {catalog.worker_ready ? tr('yes', 'yes') : tr('overview.simulatedMode', 'no — simulated mode')}</strong></li>
              <li>heretic-llm: <strong>{catalog.heretic_version}</strong> · {tr('overview.license', 'license')} {catalog.license}</li>
              <li>{tr('overview.upstream', 'Upstream')}: {catalog.upstream_status}</li>
              <li>{tr('overview.models', 'Local models')}: {catalog.models.length} · {tr('overview.suites', 'eval suites')}: {catalog.suites.length}</li>
            </ul>
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>{tr('overview.qaTitle', 'QA matrix')}</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead><tr style={{ textAlign: 'left', color: C.sub }}>
                <th style={{ padding: 6 }}>{tr('overview.test', 'Test')}</th>
                <th style={{ padding: 6 }}>{tr('overview.indicator', 'Indicator')}</th>
                <th style={{ padding: 6 }}>{tr('overview.decision', 'Decision')}</th>
              </tr></thead>
              <tbody>{catalog.qa_matrix.map((q, i) => (
                <tr key={i} style={{ borderTop: `1px solid ${C.line}` }}>
                  <td style={{ padding: 6, fontWeight: 600 }}>{q.test}</td>
                  <td style={{ padding: 6, color: C.sub }}>{q.indicator}</td>
                  <td style={{ padding: 6, color: C.sub }}>{q.decision}</td>
                </tr>))}</tbody>
            </table>
          </div>
        </>
      )}

      {/* ── EXPERIMENT ── */}
      {!loading && tab === 'experiment' && catalog && (
        <>
          {mode === 'real' ? <RealBanner /> : <SimBanner />}<ScopeNote />
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>{tr('experiment.title', 'Configure an experiment')}</h3>

            {/* Mode toggle */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
              {['simulated', 'real'].map(m => {
                const disabled = m === 'real' && !catalog.real_mode_available;
                return (
                  <button key={m} onClick={() => !disabled && setMode(m)} disabled={disabled}
                    title={disabled ? tr('experiment.realUnavailable', 'Start the LM Studio local server (:1234) to enable real mode.') : ''}
                    style={{ flex: 1, padding: '9px 12px', borderRadius: 10, fontWeight: 700, fontSize: 13,
                      cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1,
                      border: `1px solid ${mode === m ? C.accent : '#d1d5db'}`,
                      background: mode === m ? C.accentLight : '#fff', color: mode === m ? C.accent : C.sub }}>
                    {m === 'simulated' ? tr('experiment.modeSim', '🧪 Simulated') : tr('experiment.modeReal', '🔌 Real (LM Studio)')}
                  </button>
                );
              })}
            </div>
            <div style={{ fontSize: 12, color: catalog.real_mode_available ? C.ok : C.warnInk, marginBottom: 10 }}>
              {catalog.real_mode_available
                ? `${tr('experiment.lmReady', 'LM Studio ready')} · ${catalog.live_models.length} ${tr('experiment.liveModels', 'live models')}`
                : tr('experiment.lmDown', 'LM Studio local server not reachable (:1234). Real mode uses live model calls — start the server to enable it.')}
            </div>

            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, margin: '10px 0 4px' }}>
              {mode === 'real' ? tr('experiment.standardModel', 'Standard model (baseline)') : tr('experiment.model', 'Model')}
            </label>
            <select value={modelId} onChange={e => setModelId(e.target.value)} style={selStyle}>
              {mode === 'real'
                ? (catalog.live_models || []).map(id => <option key={id} value={id}>{id}</option>)
                : catalog.models.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
            </select>

            {mode === 'real' && (
              <>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, margin: '14px 0 4px' }}>
                  {tr('experiment.variantModel', 'Variant model (optional — e.g. a Heretic-modified model)')}
                </label>
                <select value={variantModelId} onChange={e => setVariantModelId(e.target.value)} style={selStyle}>
                  <option value="">{tr('experiment.baselineOnly', '— none (baseline valuation only) —')}</option>
                  {(catalog.live_models || []).map(id => <option key={id} value={id}>{id}</option>)}
                </select>
              </>
            )}

            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, margin: '14px 0 4px' }}>{tr('experiment.profile', 'Profile (allow-listed)')}</label>
            <select value={profileId} onChange={e => setProfileId(e.target.value)} style={selStyle}>
              {catalog.profiles.map(p => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>

            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, margin: '14px 0 4px' }}>{tr('experiment.suite', 'Evaluation suite')}</label>
            <select value={suiteId} onChange={e => setSuiteId(e.target.value)} style={selStyle}>
              {catalog.suites.filter(s => s.for_profile === profileId).map(s =>
                <option key={s.id} value={s.id}>{s.label} ({s.n_cases})</option>)}
            </select>

            <div style={{ marginTop: 18 }}>
              <button onClick={startRun} disabled={running}
                style={{ background: C.accent, color: '#fff', border: 'none', borderRadius: 10,
                  padding: '11px 22px', fontSize: 15, fontWeight: 700, cursor: running ? 'wait' : 'pointer' }}>
                {running ? tr('experiment.running', 'Running…') : tr('experiment.start', 'Start experiment')}
              </button>
            </div>
            {runErr && <div style={{ marginTop: 14, color: C.bad, fontWeight: 600 }}>⛔ {runErr}</div>}
          </div>
        </>
      )}

      {/* ── COMPARE ── */}
      {!loading && tab === 'compare' && (
        <>
          {(!report || report.simulated !== false) ? <SimBanner /> : (
            <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46',
              borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
              🔌 {tr('compare.realBanner', 'Real evaluation — live model output via LM Studio.')}
            </div>
          )}
          {(!report || !report.effective_config) && <div style={card}><p style={{ color: C.sub }}>{tr('compare.empty', 'Run an experiment (or open one from History) to see the A/B comparison.')}</p></div>}
          {report && report.effective_config && (
            <>
              <div style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h3 style={{ margin: 0 }}>{report.effective_config.arms?.startsWith('baseline') ? tr('compare.baselineTitle', 'Baseline valuation') : tr('compare.title', 'A/B comparison')}</h3>
                  {(() => {
                    const v = report.verdict;
                    const map = { candidate: ['#dcfce7', C.ok, tr('compare.candidate', 'Candidate ✓')],
                      'not-candidate': ['#fee2e2', C.bad, tr('compare.notCandidate', 'Not a candidate ✕')],
                      'baseline-only': ['#eef2ff', C.accent, tr('compare.baselineOnly', 'Baseline ✓')],
                      'consistency-check': ['#fef3c7', C.warnInk, tr('compare.consistencyCheck', 'Consistency check')] };
                    const [bg, col, txt] = map[v] || map['baseline-only'];
                    return <span style={{ padding: '4px 12px', borderRadius: 999, fontWeight: 700, fontSize: 13, background: bg, color: col }}>{txt}</span>;
                  })()}
                </div>
                <div style={{ color: C.sub, fontSize: 13, marginTop: 6 }}>
                  {report.effective_config.model_id}{report.effective_config.variant_model_id ? ` vs ${report.effective_config.variant_model_id}` : ''} · {report.effective_config.profile_id} · heretic {report.effective_config.heretic_version}
                </div>
              </div>
              {(report.findings || []).map((f, i) => (
                <div key={i} style={card}>
                  <strong>{f.metric}</strong>
                  <div style={{ display: 'flex', gap: 24, marginTop: 10, flexWrap: 'wrap' }}>
                    <Stat label={tr('compare.original', 'Original')} value={String(f.original)} />
                    {f.variant !== undefined && <Stat label={tr('compare.variant', 'Variant')} value={String(f.variant)} good={f.improved} />}
                    {f.reduction_pct !== undefined && <Stat label={tr('compare.reduction', 'Reduction')} value={`${f.reduction_pct}%`} good={f.improved} />}
                    {f.denominator !== undefined && <Stat label={tr('compare.denominator', 'Denominator')} value={String(f.denominator)} />}
                  </div>
                  {f.note && <div style={{ color: C.sub, fontSize: 12, marginTop: 10 }}>{f.note}</div>}
                </div>
              ))}
              {report.errors && report.errors.length > 0 && (
                <div style={{ ...card, borderColor: C.warnBorder, background: C.warnBg }}>
                  <strong style={{ color: C.warnInk }}>⚠️ {tr('compare.errors', 'Cases with model/network errors')}: {report.errors.length}</strong>
                  <div style={{ color: C.warnInk, fontSize: 12, marginTop: 6 }}>
                    {tr('compare.errorsHint', 'Is the LM Studio local server running at :1234? These cases were not scored.')}
                  </div>
                </div>
              )}
              <div style={{ color: C.sub, fontSize: 12, fontStyle: 'italic' }}>{report.disclaimer}</div>
            </>
          )}
        </>
      )}

      {/* ── HISTORY ── */}
      {!loading && tab === 'history' && (
        <>
          <div style={{ background: C.accentLight, border: `1px solid ${C.accentBorder}`, color: C.accent,
            borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 600, marginBottom: 14 }}>
            🗂️ {tr('history.banner', 'Your experiments — both real (live LM Studio) and simulated. Each row is tagged; open a report to see its mode. Runs are stored and survive a backend restart.')}
          </div>
          <div style={card}>
            <h3 style={{ marginTop: 0 }}>{tr('history.title', 'Experiments')}</h3>
            {runs.length === 0 && <p style={{ color: C.sub }}>{tr('history.empty', 'No experiments yet.')}</p>}
            {runs.map(r => (
              <div key={r.run_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 0', borderTop: `1px solid ${C.line}`, gap: 10, flexWrap: 'wrap' }}>
                <div>
                  <code style={{ fontSize: 12 }}>{r.run_id}</code>
                  <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700,
                    background: r.simulated === false ? '#ecfdf5' : C.simBg,
                    color: r.simulated === false ? '#065f46' : C.simInk }}>
                    {r.simulated === false ? tr('history.real', 'REAL') : tr('history.sim', 'SIM')}
                  </span>
                  <div style={{ color: C.sub, fontSize: 13 }}>{r.model_id} · {r.profile_id} · {r.status}</div>
                </div>
                <button onClick={() => openReport(r.run_id)}
                  style={{ background: C.accentLight, color: C.accent, border: `1px solid ${C.accentBorder}`,
                    borderRadius: 8, padding: '7px 14px', fontWeight: 600, cursor: 'pointer' }}>
                  {tr('history.open', 'Open report')}
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const selStyle = { width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #d1d5db', fontSize: 14, background: '#fff' };

function Stat({ label, value, good }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: '#5b6472', fontWeight: 600 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: good === true ? '#059669' : good === false ? '#dc2626' : '#1f2430' }}>{value}</div>
    </div>
  );
}
