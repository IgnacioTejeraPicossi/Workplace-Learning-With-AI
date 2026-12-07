import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PageHero from './_PageHero';
import { RCQA_API, invalidateRcqaSettingsCache } from './settingsApi';

const API = RCQA_API;

const PAYMENT_OPTIONS = [
  { val: 'handoff',  key: 'paymentHandoff',  icon: '🤝', color: '#2563eb' },
  { val: 'sandbox',  key: 'paymentSandbox',  icon: '🧪', color: '#f59e0b' },
  { val: 'disabled', key: 'paymentDisabled', icon: '🚫', color: '#64748b' },
];

/**
 * Røde Kors stakeholders + roller — single source of truth.
 * Used by Dashboard, UAT-støtte, Sprint Report and Settings to consistently
 * show the named people who own decisions on the rodekors.no rebuild.
 *
 * 2026-12-07: updated to the OFFICIAL "Rodekorsno rollebeskrivelser" document
 * (v1.0, 2026-12-01, owner Øystein Helset Haugen). Full 20-role roster in
 * document order (§2.1–2.20). Gry Rønjum appears twice (Produkteier + decision
 * authority for Lokalt), mirroring the source document.
 *
 * Names stay hardcoded (proper nouns). Role labels + responsibilities live in
 * i18n keys under redCrossWebQaModule.stakeholders.{roles,people}. Each person
 * carries `respCount` (1–3) because the source lists a different number of
 * "Ansvar og oppgaver" per role.
 */
const STAKEHOLDERS = [
  { slug: 'oystein',    name: 'Øystein Helset Haugen',       roleKey: 'prosjektleder',           color: '#dc2626', initials: 'ØH', respCount: 3 },
  { slug: 'gry',        name: 'Gry Rønjum',                 roleKey: 'produkteier',             color: '#ea580c', initials: 'GR', respCount: 3 },
  { slug: 'jonas',      name: 'Jonas Helgeneset',           roleKey: 'designLead',              color: '#d97706', initials: 'JH', respCount: 3 },
  { slug: 'ella',       name: 'Ella Swan',                  roleKey: 'tjenestedesigner',        color: '#ca8a04', initials: 'ES', respCount: 3 },
  { slug: 'bruno',      name: 'Bruno Jovanovic',            roleKey: 'innholdsdesigner',        color: '#65a30d', initials: 'BJ', respCount: 3 },
  { slug: 'riccardo',   name: 'Riccardo Marini',            roleKey: 'designsystemansvarlig',   color: '#16a34a', initials: 'RM', respCount: 2 },
  { slug: 'nini',       name: 'Nini Granrud',               roleKey: 'uxDesigner',              color: '#0d9488', initials: 'NG', respCount: 1 },
  { slug: 'tonje',      name: 'Tonje Holm',                 roleKey: 'scrummaster',             color: '#0891b2', initials: 'TH', respCount: 3 },
  { slug: 'tom',        name: 'Tom Arild Jakobsen',         roleKey: 'techLead',                color: '#0284c7', initials: 'TJ', respCount: 3 },
  { slug: 'ola',        name: 'Ola Østtveit',               roleKey: 'backendUtvikler',         color: '#2563eb', initials: 'OØ', respCount: 3 },
  { slug: 'alona',      name: 'Alona Dushyn',               roleKey: 'utvikler',                color: '#4f46e5', initials: 'AD', respCount: 3 },
  { slug: 'trineBruu',  name: 'Trine Bruu',                 roleKey: 'testleder',               color: '#7c3aed', initials: 'TB', respCount: 3 },
  { slug: 'ignacio',    name: 'Ignacio Tejera',             roleKey: 'tester',                  color: '#9333ea', initials: 'IT', respCount: 2 },
  { slug: 'terje',      name: 'Terje Christensen',          roleKey: 'integrasjonsarkitekt',    color: '#c026d3', initials: 'TC', respCount: 3 },
  { slug: 'peer',       name: 'Peer Manley Rohrer',         roleKey: 'digitalForvaltning',      color: '#db2777', initials: 'PR', respCount: 3 },
  { slug: 'katrine',    name: 'Katrine Holland',            roleKey: 'innholdsansvarligHelhet', color: '#e11d48', initials: 'KH', respCount: 3 },
  { slug: 'hildeMarie', name: 'Hilde-Marie Guran Frantzen', roleKey: 'innholdInntekt',          color: '#b45309', initials: 'HF', respCount: 3 },
  { slug: 'ingunn',     name: 'Ingunn Hveem Stugu',         roleKey: 'beslutningFrivillighet',  color: '#15803d', initials: 'IS', respCount: 3 },
  { slug: 'agnieszka',  name: 'Agnieszka Legutko',          roleKey: 'innholdFrivillighet',     color: '#0f766e', initials: 'AL', respCount: 3 },
  { slug: 'gryLokalt',  name: 'Gry Rønjum',                 roleKey: 'beslutningLokalt',        color: '#1d4ed8', initials: 'GR', respCount: 3 },
];

// Each stakeholder carries `respCount` (1–3); responsibilities live per locale
// under stakeholders.people.{slug}.{r1..rN}, mirroring the source document.

const Settings = ({ environment, setEnvironment, executionMode, setExecutionMode, reloadSettings }) => {
  const { t } = useTranslation();
  const [envLocalUrl, setEnvLocalUrl] = useState('http://localhost:3000');
  const [envTestUrl, setEnvTestUrl] = useState('https://next-qa.lunix.cloud');
  const [enonicAdminUrl, setEnonicAdminUrl] = useState('https://rodekors-xp8qa.enonic.cloud/admin');
  // Azure DevOps — aligned with backend DEFAULT_SETTINGS (RedCrossNorway / rkdotno)
  const [adoOrganization, setAdoOrganization] = useState('RedCrossNorway');
  const [adoProject, setAdoProject] = useState('rkdotno');
  const [adoAreaPath, setAdoAreaPath] = useState('rkdotno\\Web QA');
  const [adoIterationPath, setAdoIterationPath] = useState('rkdotno\\Sprint 2');
  const [adoTags, setAdoTags] = useState('red-cross-qa, ai-generated');
  const [currentSprint, setCurrentSprint] = useState('Sprint 1');
  const [sprintLengthWeeks, setSprintLengthWeeks] = useState(2);
  const [paymentFlow, setPaymentFlow] = useState('handoff');
  const [thresholdPerf, setThresholdPerf] = useState(85);
  const [thresholdSeo, setThresholdSeo] = useState(90);
  const [thresholdAxeCritical, setThresholdAxeCritical] = useState(0);
  const [outsystemsUrl, setOutsystemsUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API}/settings`);
        const data = await res.json();
        if (data.status === 'ok' && data.settings) {
          const s = data.settings;
          if (s.env_local_url) setEnvLocalUrl(s.env_local_url);
          if (s.env_test_url) setEnvTestUrl(s.env_test_url);
          if (s.enonic_admin_url) setEnonicAdminUrl(s.enonic_admin_url);
          if (s.ado_organization) setAdoOrganization(s.ado_organization);
          if (s.ado_project) setAdoProject(s.ado_project);
          if (s.ado_area_path) setAdoAreaPath(s.ado_area_path);
          if (s.ado_iteration_path) setAdoIterationPath(s.ado_iteration_path);
          if (s.ado_tags) setAdoTags((s.ado_tags || []).join(', '));
          if (s.current_sprint) setCurrentSprint(s.current_sprint);
          if (s.sprint_length_weeks != null) setSprintLengthWeeks(s.sprint_length_weeks);
          if (s.payment_flow) setPaymentFlow(s.payment_flow);
          if (s.threshold_perf != null) setThresholdPerf(s.threshold_perf);
          if (s.threshold_seo != null) setThresholdSeo(s.threshold_seo);
          if (s.threshold_axe_critical != null) setThresholdAxeCritical(s.threshold_axe_critical);
          if (s.outsystems_url) setOutsystemsUrl(s.outsystems_url);
          // Hydrate shell toggles from persisted settings (once on load)
          if (s.env_default && setEnvironment && (s.env_default === 'local' || s.env_default === 'test')) {
            setEnvironment(s.env_default);
          }
          if (s.execution_mode && setExecutionMode && (s.execution_mode === 'generate' || s.execution_mode === 'execute')) {
            setExecutionMode(s.execution_mode);
          }
        }
      } catch { /* offline */ }
    })();
  }, [setEnvironment, setExecutionMode]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        env_local_url: envLocalUrl,
        env_test_url: envTestUrl,
        enonic_admin_url: enonicAdminUrl,
        env_default: environment,
        execution_mode: executionMode,
        ado_organization: adoOrganization,
        ado_project: adoProject,
        ado_area_path: adoAreaPath,
        ado_iteration_path: adoIterationPath,
        ado_tags: adoTags.split(',').map(s => s.trim()).filter(Boolean),
        current_sprint: currentSprint,
        sprint_length_weeks: Number(sprintLengthWeeks),
        payment_flow: paymentFlow,
        threshold_perf: Number(thresholdPerf),
        threshold_seo: Number(thresholdSeo),
        threshold_axe_critical: Number(thresholdAxeCritical),
        outsystems_url: outsystemsUrl,
      };
      const res = await fetch(`${API}/settings`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.status === 'ok') {
        setSavedAt(new Date().toLocaleTimeString());
        // Push saved URLs to every tab via the shell cache
        invalidateRcqaSettingsCache();
        if (reloadSettings) await reloadSettings();
      }
    } catch { /* ignore */ }
    finally { setSaving(false); }
  };

  return (
    <div style={{ padding: 24, backgroundColor: '#f8fafc', minHeight: '100%' }}>
      <div style={{ display: 'grid', gap: 24 }}>
        <PageHero
          icon="⚙️"
          title={t('redCrossWebQaModule.settings.header')}
          subtitle={t('redCrossWebQaModule.settings.subheader')}
          environment={environment}
          mode={executionMode}
          gradient="linear-gradient(135deg, #b91c1c 0%, #dc2626 50%, #9d174d 100%)"
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
          {/* Environments */}
          <div style={{ ...panel, borderTop: '4px solid #dc2626' }}>
            <h3 style={panelTitle}>🌍 {t('redCrossWebQaModule.common.environment')}</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label={t('redCrossWebQaModule.settings.envLocalUrl')}>
                <input value={envLocalUrl} onChange={e => setEnvLocalUrl(e.target.value)} style={input} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.envTestUrl')}>
                <input value={envTestUrl} onChange={e => setEnvTestUrl(e.target.value)} style={input} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.enonicAdminUrl')}>
                <input value={enonicAdminUrl} onChange={e => setEnonicAdminUrl(e.target.value)} style={input}
                  placeholder="https://rodekors-xp8qa.enonic.cloud/admin" />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.envDefault')}>
                <select value={environment} onChange={e => setEnvironment && setEnvironment(e.target.value)} style={input}>
                  <option value="local">{t('redCrossWebQaModule.common.envLocal')}</option>
                  <option value="test">{t('redCrossWebQaModule.common.envTest')}</option>
                </select>
              </Field>
              <Field label={t('redCrossWebQaModule.modes.title')}>
                <select value={executionMode} onChange={e => setExecutionMode && setExecutionMode(e.target.value)} style={input}>
                  <option value="generate">{t('redCrossWebQaModule.modes.generateOnly')}</option>
                  <option value="execute">{t('redCrossWebQaModule.modes.executeDirectly')}</option>
                </select>
              </Field>
            </div>
          </div>

          {/* Azure DevOps */}
          <div style={{ ...panel, borderTop: '4px solid #2563eb' }}>
            <h3 style={panelTitle}>🎯 {t('redCrossWebQaModule.settings.adoSection')}</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label={t('redCrossWebQaModule.settings.adoOrganization')}>
                <input value={adoOrganization} onChange={e => setAdoOrganization(e.target.value)} style={{ ...input, fontFamily: 'ui-monospace, monospace' }} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.adoProject')}>
                <input value={adoProject} onChange={e => setAdoProject(e.target.value)} style={input} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.adoAreaPath')}>
                <input value={adoAreaPath} onChange={e => setAdoAreaPath(e.target.value)} style={{ ...input, fontFamily: 'ui-monospace, monospace' }} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.adoIterationPath')}>
                <input value={adoIterationPath} onChange={e => setAdoIterationPath(e.target.value)} style={{ ...input, fontFamily: 'ui-monospace, monospace' }} />
              </Field>
              <Field label={t('redCrossWebQaModule.settings.adoTags')}>
                <input value={adoTags} onChange={e => setAdoTags(e.target.value)} style={input}
                  placeholder={t('redCrossWebQaModule.settings.adoTagsPlaceholder')} />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <Field label={t('redCrossWebQaModule.settings.currentSprint')}>
                  <input value={currentSprint} onChange={e => setCurrentSprint(e.target.value)} style={input} />
                </Field>
                <Field label={t('redCrossWebQaModule.settings.sprintLengthWeeks')}>
                  <input type="number" min="1" max="6" value={sprintLengthWeeks}
                    onChange={e => setSprintLengthWeeks(e.target.value)} style={input} />
                </Field>
              </div>
              <Field label={t('redCrossWebQaModule.settings.outsystemsUrl')}>
                <input value={outsystemsUrl} onChange={e => setOutsystemsUrl(e.target.value)} style={input} placeholder="https://..." />
              </Field>
            </div>
          </div>

          {/* Payment flow */}
          <div style={{ ...panel, borderTop: '4px solid #f59e0b' }}>
            <h3 style={panelTitle}>💳 {t('redCrossWebQaModule.settings.paymentFlow')}</h3>
            <div style={{ display: 'grid', gap: 10 }}>
              {PAYMENT_OPTIONS.map(opt => {
                const active = paymentFlow === opt.val;
                return (
                  <label key={opt.val} style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '12px 14px', borderRadius: 10, cursor: 'pointer',
                    backgroundColor: active ? `${opt.color}15` : '#f8fafc',
                    border: `1px solid ${active ? `${opt.color}80` : '#e2e8f0'}`,
                    transition: 'all 0.2s',
                  }}>
                    <input type="radio" name="paymentFlow" value={opt.val}
                      checked={active} onChange={() => setPaymentFlow(opt.val)}
                      style={{ accentColor: opt.color }} />
                    <span style={{ fontSize: 20 }}>{opt.icon}</span>
                    <span style={{
                      fontSize: 13, fontWeight: active ? 600 : 500,
                      color: active ? opt.color : '#475569',
                    }}>
                      {t(`redCrossWebQaModule.settings.${opt.key}`)}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Thresholds */}
          <div style={{ ...panel, borderTop: '4px solid #10b981' }}>
            <h3 style={panelTitle}>📊 {t('redCrossWebQaModule.settings.thresholds')}</h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <Field label={t('redCrossWebQaModule.settings.thresholdLighthousePerf')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="number" min="0" max="100" value={thresholdPerf}
                    onChange={e => setThresholdPerf(e.target.value)} style={{ ...input, flex: 1 }} />
                  <span style={thresholdBadge('#10b981')}>≥ {thresholdPerf}</span>
                </div>
              </Field>
              <Field label={t('redCrossWebQaModule.settings.thresholdLighthouseSeo')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="number" min="0" max="100" value={thresholdSeo}
                    onChange={e => setThresholdSeo(e.target.value)} style={{ ...input, flex: 1 }} />
                  <span style={thresholdBadge('#06b6d4')}>≥ {thresholdSeo}</span>
                </div>
              </Field>
              <Field label={t('redCrossWebQaModule.settings.thresholdAxeCritical')}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="number" min="0" value={thresholdAxeCritical}
                    onChange={e => setThresholdAxeCritical(e.target.value)} style={{ ...input, flex: 1 }} />
                  <span style={thresholdBadge('#dc2626')}>≤ {thresholdAxeCritical}</span>
                </div>
              </Field>
            </div>
          </div>
        </div>

        {/* Stakeholders & Roller — Røde Kors team (Phase C) */}
        <div style={{ ...panel, borderTop: '4px solid #db2777' }}>
          <h3 style={panelTitle}>👥 {t('redCrossWebQaModule.stakeholders.header')}</h3>
          <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 14px' }}>
            {t('redCrossWebQaModule.stakeholders.subheader')}
          </p>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12,
          }}>
            {STAKEHOLDERS.map(s => (
              <div key={s.name} style={{
                padding: 14, borderRadius: 12,
                backgroundColor: `${s.color}08`, border: `1px solid ${s.color}30`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    backgroundColor: s.color, color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 13, fontWeight: 700, flexShrink: 0,
                  }}>{s.initials}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#1e293b', lineHeight: 1.2 }}>
                      {s.name}
                    </div>
                    <div style={{ fontSize: 11, color: s.color, fontWeight: 600, marginTop: 2 }}>
                      {t(`redCrossWebQaModule.stakeholders.roles.${s.roleKey}`)}
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.4, marginBottom: 6 }}>
                  {t('redCrossWebQaModule.stakeholders.responsibilities')}
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#475569', lineHeight: 1.6 }}>
                  {Array.from({ length: s.respCount || 3 }, (_, i) => `r${i + 1}`).map((rk, i) => (
                    <li key={i}>{t(`redCrossWebQaModule.stakeholders.people.${s.slug}.${rk}`)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Save bar */}
        <div style={{
          ...panel, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
        }}>
          <button onClick={handleSave} disabled={saving} style={primaryBtn(saving)}>
            {saving ? t('redCrossWebQaModule.common.loading') : `💾 ${t('redCrossWebQaModule.settings.btnSave')}`}
          </button>
          {savedAt && (
            <span style={{
              padding: '6px 12px', borderRadius: 999,
              backgroundColor: '#d1fae5', color: '#047857', border: '1px solid #6ee7b7',
              fontSize: 12, fontWeight: 600,
            }}>
              ✓ {t('redCrossWebQaModule.settings.savedAt', { value: savedAt })}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div>
    <label style={{
      display: 'block', fontSize: 11, color: '#64748b',
      textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.4, marginBottom: 6,
    }}>{label}</label>
    {children}
  </div>
);

const panel = {
  backgroundColor: 'white', borderRadius: 12, padding: 24,
  boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0',
};
const panelTitle = { margin: '0 0 14px', fontSize: 15, fontWeight: 600, color: '#1e293b' };
const input = {
  width: '100%', padding: '10px 12px', borderRadius: 8,
  border: '1px solid #cbd5e1', fontSize: 13, color: '#1e293b',
  fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
};
const primaryBtn = (disabled) => ({
  padding: '10px 22px', borderRadius: 8, border: 'none',
  backgroundColor: disabled ? '#fca5a5' : '#dc2626', color: 'white',
  fontWeight: 600, fontSize: 14, cursor: disabled ? 'default' : 'pointer',
});
const thresholdBadge = (color) => ({
  padding: '6px 10px', borderRadius: 8,
  backgroundColor: `${color}15`, color, border: `1px solid ${color}40`,
  fontSize: 12, fontWeight: 700, fontFamily: 'ui-monospace, monospace',
  whiteSpace: 'nowrap', minWidth: 60, textAlign: 'center',
});

export default Settings;
