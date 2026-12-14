import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

const API = process.env.REACT_APP_API_BASE_URL || process.env.REACT_APP_BACKEND_URL || 'http://localhost:8000';

const LAYERS = [
  {
    key: 'frontend',
    icon: '⚛️',
    labelKey: 'cloudInstall.smoke.layers.frontend',
    color: '#6366f1',
    bgColor: '#eef2ff',
    borderColor: '#c7d2fe',
    checks: [
      { id: 'fe-1', text: 'Homepage loads without errors', critical: true },
      { id: 'fe-2', text: 'Sidebar renders all modules', critical: true },
      { id: 'fe-3', text: 'This module (Installing the App in the Cloud) opens correctly', critical: false },
      { id: 'fe-4', text: 'API base URL points to the cloud backend', critical: true },
      { id: 'fe-5', text: 'No console errors on initial load', critical: false },
      { id: 'fe-6', text: 'Responsive on mobile / tablet viewport', critical: false },
    ]
  },
  {
    key: 'backend',
    icon: '🐍',
    labelKey: 'cloudInstall.smoke.layers.backend',
    color: '#2563eb',
    bgColor: '#eff6ff',
    borderColor: '#bfdbfe',
    checks: [
      { id: 'be-1', text: 'GET /health returns 200 OK', critical: true },
      { id: 'be-2', text: 'GET /ready returns 200 OK', critical: true },
      { id: 'be-3', text: 'Backend accessible from production frontend domain', critical: true },
      { id: 'be-4', text: 'CORS headers allow the Vercel frontend origin', critical: true },
      { id: 'be-5', text: 'Backend logs appear in Cloud Run console', critical: false },
      { id: 'be-6', text: 'Response times are acceptable (< 3s cold start)', critical: false },
    ]
  },
  {
    key: 'auth',
    icon: '🔥',
    labelKey: 'cloudInstall.smoke.layers.auth',
    color: '#ea580c',
    bgColor: '#fff7ed',
    borderColor: '#fed7aa',
    checks: [
      { id: 'auth-1', text: 'Firebase login flow completes successfully', critical: true },
      { id: 'auth-2', text: 'JWT token is issued and stored', critical: true },
      { id: 'auth-3', text: 'Protected routes reject unauthenticated requests', critical: true },
      { id: 'auth-4', text: 'Session persists after page refresh', critical: false },
      { id: 'auth-5', text: 'Sign-out clears session correctly', critical: false },
    ]
  },
  {
    key: 'database',
    icon: '🍃',
    labelKey: 'cloudInstall.smoke.layers.database',
    color: '#16a34a',
    bgColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    checks: [
      { id: 'db-1', text: 'MongoDB Atlas connection string is valid', critical: true },
      { id: 'db-2', text: 'Backend connects to Atlas on startup', critical: true },
      { id: 'db-3', text: 'Sample read query succeeds', critical: true },
      { id: 'db-4', text: 'Sample write query succeeds', critical: true },
      { id: 'db-5', text: 'Atlas network access allows Cloud Run IP range / 0.0.0.0/0 (temporary)', critical: false },
    ]
  },
  {
    key: 'ai',
    icon: '🤖',
    labelKey: 'cloudInstall.smoke.layers.ai',
    color: '#7c3aed',
    bgColor: '#f5f3ff',
    borderColor: '#ddd6fe',
    checks: [
      { id: 'ai-1', text: 'At least one AI provider API key is set in Cloud Run secrets', critical: true },
      { id: 'ai-2', text: 'A test AI query completes without error', critical: true },
      { id: 'ai-3', text: 'Errors are surfaced clearly when AI provider is unavailable', critical: false },
    ]
  },
  {
    key: 'modules',
    icon: '🧩',
    labelKey: 'cloudInstall.smoke.layers.modules',
    color: '#0891b2',
    bgColor: '#ecfeff',
    borderColor: '#a5f3fc',
    checks: [
      { id: 'mod-1', text: 'Andrés the Robot — /api/andres/health returns 200', critical: true },
      { id: 'mod-2', text: 'Self-Simulating Reality — /api/self-sim-reality/health returns 200', critical: true },
      { id: 'mod-3', text: 'Claim Analyzer — /api/claim-analyzer/health returns 200', critical: false },
      { id: 'mod-4', text: 'Self-Correcting Loop — /api/self-correcting-loop/health returns 200', critical: false },
      { id: 'mod-5', text: 'Robomind Clinic — /api/clinic/health returns 200', critical: true },
      { id: 'mod-6', text: 'Cybersecurity — /api/cyber/health returns 200', critical: false },
      { id: 'mod-7', text: 'AGI Progress Tracker — /api/agi/progress returns data', critical: false },
      { id: 'mod-8', text: 'Enonic Red Cross — /api/enonic-red-cross/health returns 200', critical: false },
      { id: 'mod-9', text: 'EA Second Brain — /api/ea-brain/health returns 200', critical: false },
      { id: 'mod-10', text: 'Language Agents — /api/{english,norwegian,spanish,japanese,chinese,korean}/health return 200', critical: false },
      { id: 'mod-11', text: 'Vertical demo agents — ATM (/api/atm-copilot), Agent Security (/api/agent-security), Sales/Attention/Telco/GRC/Council/OpsX (/agents/*) /health return 200', critical: false },
      { id: 'mod-12', text: 'AI Bots — Nora Live (/api/nora/health) and Tavus Multilingual (/api/tavus/health) return 200 (keys optional)', critical: false },
      { id: 'mod-13', text: 'ALLOW_MOCK_AUTH is false in production (real auth enforced)', critical: true },
    ]
  },
];

// Static fallback troubleshooting (used when backend is offline)
const STATIC_TROUBLESHOOTING = [
  {
    symptom: 'CORS error in browser console',
    cause: 'ALLOWED_ORIGINS in backend does not include the Vercel production URL',
    fix: 'Set ALLOWED_ORIGINS=https://your-app.vercel.app in Cloud Run environment',
    severity: 'critical',
  },
  {
    symptom: '/health returns 502 or no response',
    cause: 'Backend container is not starting correctly, or the port is misconfigured',
    fix: 'Check Cloud Run logs. Ensure BACKEND_PORT=8000 and startup command is correct',
    severity: 'critical',
  },
  {
    symptom: 'MongoDB connection timeout',
    cause: 'Atlas Network Access does not allow Cloud Run. MONO_URI is incorrect.',
    fix: 'Temporarily allow 0.0.0.0/0 in Atlas Network Access. Validate MONGO_URI value.',
    severity: 'critical',
  },
  {
    symptom: 'Firebase login fails in production',
    cause: 'Authorized domains in Firebase Console does not include the Vercel domain',
    fix: 'Add your Vercel domain to Firebase Console → Authentication → Authorized domains',
    severity: 'critical',
  },
  {
    symptom: 'Frontend cannot reach backend',
    cause: 'REACT_APP_API_BASE_URL is still pointing to localhost or is missing',
    fix: 'Set REACT_APP_API_BASE_URL=https://your-backend.run.app in Vercel env variables and redeploy',
    severity: 'critical',
  },
];

const SEVERITY_COLORS = {
  critical: { bg: '#fee2e2', text: '#991b1b', border: '#fecaca' },
  high: { bg: '#fef3c7', text: '#92400e', border: '#fde68a' },
  medium: { bg: '#eff6ff', text: '#1e40af', border: '#bfdbfe' },
  low: { bg: '#f3f4f6', text: '#6b7280', border: '#e5e7eb' },
};

function CheckItem({ check, completed, onToggle, accentColor }) {
  return (
    <div
      onClick={() => onToggle(check.id)}
      style={{
        display: 'flex', alignItems: 'flex-start', gap: '0.75rem',
        padding: '0.65rem 0.85rem', borderRadius: '0.5rem',
        backgroundColor: completed ? '#f0fdf4' : 'white',
        border: completed ? '1px solid #bbf7d0' : '1px solid #e5e7eb',
        cursor: 'pointer', transition: 'all 0.15s'
      }}
    >
      <div style={{
        width: 18, height: 18, borderRadius: '0.25rem', flexShrink: 0, marginTop: 1,
        border: completed ? `2px solid #16a34a` : `2px solid #d1d5db`,
        backgroundColor: completed ? '#16a34a' : 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        {completed && <span style={{ color: 'white', fontSize: '0.65rem', fontWeight: '700' }}>✓</span>}
      </div>
      <div style={{ flex: 1 }}>
        <span style={{
          fontSize: '0.845rem', color: completed ? '#374151' : '#1f2937',
          textDecoration: completed ? 'line-through' : 'none', lineHeight: 1.4
        }}>
          {check.text}
        </span>
        {check.critical && !completed && (
          <span style={{
            marginLeft: '0.5rem', padding: '0.1rem 0.4rem', borderRadius: '9999px',
            backgroundColor: '#fee2e2', color: '#991b1b', fontSize: '0.65rem', fontWeight: '700'
          }}>
            CRITICAL
          </span>
        )}
      </div>
    </div>
  );
}

export default function CloudSmokeTests() {
  const { t } = useTranslation();
  const [completed, setCompleted] = useState({});
  const [activeLayer, setActiveLayer] = useState('frontend');
  const [showTroubleshooting, setShowTroubleshooting] = useState(false);
  const [troubleshootingItems, setTroubleshootingItems] = useState(STATIC_TROUBLESHOOTING);
  const [autoResults, setAutoResults] = useState(null);
  const [autoRunning, setAutoRunning] = useState(false);

  // Fetch troubleshooting from backend on mount
  useEffect(() => {
    fetch(`${API}/api/cloud-install/troubleshooting`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data && data.items) {
          setTroubleshootingItems(data.items.map(item => ({
            symptom: item.symptom,
            cause: item.probable_cause || item.cause || '',
            fix: item.fix,
            severity: item.severity || 'high',
            category: item.category,
          })));
        }
      })
      .catch(() => {});
  }, []);

  const runAutomatedTests = async () => {
    setAutoRunning(true);
    setAutoResults(null);
    try {
      const resp = await fetch(`${API}/api/cloud-install/run-smoke-tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          layers: ['backend', 'frontend', 'auth', 'database', 'ai', 'modules'],
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        setAutoResults(data);
      }
    } catch {
      setAutoResults({ ok: false, summary: 'Could not reach backend', checks: [] });
    } finally {
      setAutoRunning(false);
    }
  };

  const toggleCheck = (id) => {
    setCompleted(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const resetLayer = () => {
    const layer = LAYERS.find(l => l.key === activeLayer);
    if (!layer) return;
    const reset = { ...completed };
    layer.checks.forEach(c => { delete reset[c.id]; });
    setCompleted(reset);
  };

  const completeAll = () => {
    const layer = LAYERS.find(l => l.key === activeLayer);
    if (!layer) return;
    const all = { ...completed };
    layer.checks.forEach(c => { all[c.id] = true; });
    setCompleted(all);
  };

  const totalChecks = LAYERS.reduce((sum, l) => sum + l.checks.length, 0);
  const completedCount = Object.values(completed).filter(Boolean).length;
  const pct = Math.round((completedCount / totalChecks) * 100);

  const currentLayer = LAYERS.find(l => l.key === activeLayer);
  const layerChecks = currentLayer?.checks ?? [];
  const layerCompleted = layerChecks.filter(c => completed[c.id]).length;
  const layerPct = Math.round((layerCompleted / layerChecks.length) * 100);

  return (
    <div style={{ padding: '1.5rem', maxWidth: 1100, margin: '0 auto' }}>

      {/* Overall progress */}
      <div style={{
        backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb',
        padding: '1.25rem 1.5rem', marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div style={{ fontWeight: '700', color: '#1f2937' }}>
            {t('cloudInstall.smoke.overallProgress')}
          </div>
          <div style={{ fontWeight: '700', color: pct === 100 ? '#16a34a' : '#374151', fontSize: '1.25rem' }}>
            {pct}%
          </div>
        </div>
        <div style={{ height: 10, backgroundColor: '#f3f4f6', borderRadius: '9999px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`,
            backgroundColor: pct === 100 ? '#10b981' : pct >= 60 ? '#3b82f6' : '#f59e0b',
            borderRadius: '9999px', transition: 'width 0.4s ease'
          }} />
        </div>
        <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '0.5rem' }}>
          {completedCount} / {totalChecks} {t('cloudInstall.smoke.checksCompleted')}
        </div>
      </div>

      {/* Automated smoke tests panel */}
      <div style={{
        backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb',
        padding: '1.25rem 1.5rem', marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: autoResults ? '1rem' : 0 }}>
          <div>
            <div style={{ fontWeight: '700', color: '#1f2937', fontSize: '0.95rem' }}>
              {t('cloudInstall.smoke.automatedTitle')}
            </div>
            <div style={{ color: '#6b7280', fontSize: '0.8rem', marginTop: '0.25rem' }}>
              {t('cloudInstall.smoke.automatedDesc')}
            </div>
          </div>
          <button
            onClick={runAutomatedTests}
            disabled={autoRunning}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '0.5rem', border: 'none',
              backgroundColor: autoRunning ? '#9ca3af' : '#3b82f6', color: 'white',
              fontSize: '0.85rem', fontWeight: '600', cursor: autoRunning ? 'default' : 'pointer',
              transition: 'all 0.15s', whiteSpace: 'nowrap'
            }}
          >
            {autoRunning ? t('cloudInstall.smoke.running') : t('cloudInstall.smoke.runTests')}
          </button>
        </div>

        {/* Auto test results */}
        {autoResults && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div style={{
              display: 'flex', gap: '1rem', alignItems: 'center',
              padding: '0.75rem 1rem', borderRadius: '0.5rem',
              backgroundColor: autoResults.ok ? '#f0fdf4' : '#fef2f2',
              border: `1px solid ${autoResults.ok ? '#bbf7d0' : '#fecaca'}`
            }}>
              <span style={{ fontSize: '1.25rem' }}>{autoResults.ok ? '✅' : '⚠️'}</span>
              <span style={{ fontWeight: '600', color: autoResults.ok ? '#065f46' : '#991b1b', fontSize: '0.875rem' }}>
                {autoResults.summary || `${autoResults.passed || 0}/${autoResults.total_checks || 0} passed`}
              </span>
            </div>
            {autoResults.checks && autoResults.checks.map((check, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                padding: '0.5rem 1rem', borderRadius: '0.375rem',
                backgroundColor: check.status === 'pass' ? '#f0fdf4' : check.status === 'skip' ? '#f9fafb' : '#fef2f2',
                border: `1px solid ${check.status === 'pass' ? '#bbf7d0' : check.status === 'skip' ? '#e5e7eb' : '#fecaca'}`,
                fontSize: '0.8rem'
              }}>
                <span>{check.status === 'pass' ? '✅' : check.status === 'skip' ? '⏭️' : '❌'}</span>
                <span style={{ fontWeight: '500', color: '#374151', flex: 1 }}>{check.name}</span>
                <span style={{
                  padding: '0.1rem 0.5rem', borderRadius: '9999px',
                  backgroundColor: '#f3f4f6', color: '#6b7280', fontSize: '0.7rem'
                }}>
                  {check.layer}
                </span>
                <span style={{ color: '#6b7280', fontSize: '0.75rem' }}>{check.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual checklist section title */}
      <div style={{ fontWeight: '700', color: '#1f2937', marginBottom: '0.75rem', fontSize: '0.95rem' }}>
        {t('cloudInstall.smoke.manualTitle')}
      </div>

      {/* Layer tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
        {LAYERS.map(layer => {
          const lChecks = layer.checks.length;
          const lDone = layer.checks.filter(c => completed[c.id]).length;
          const isActive = activeLayer === layer.key;
          return (
            <button
              key={layer.key}
              onClick={() => setActiveLayer(layer.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                padding: '0.5rem 1rem', borderRadius: '0.5rem', border: 'none',
                backgroundColor: isActive ? layer.color : '#f3f4f6',
                color: isActive ? 'white' : '#374151',
                fontSize: '0.85rem', fontWeight: '500', cursor: 'pointer',
                transition: 'all 0.15s'
              }}
            >
              <span>{layer.icon}</span>
              <span>{t(layer.labelKey)}</span>
              <span style={{
                padding: '0.1rem 0.45rem', borderRadius: '9999px',
                backgroundColor: isActive ? 'rgba(255,255,255,0.25)' : '#e5e7eb',
                color: isActive ? 'white' : '#6b7280',
                fontSize: '0.7rem', fontWeight: '700'
              }}>
                {lDone}/{lChecks}
              </span>
            </button>
          );
        })}
      </div>

      {/* Current layer checklist */}
      {currentLayer && (
        <div style={{
          backgroundColor: 'white', borderRadius: '0.75rem',
          border: `1px solid ${currentLayer.borderColor}`,
          overflow: 'hidden', marginBottom: '1.5rem'
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1rem 1.25rem', backgroundColor: currentLayer.bgColor,
            borderBottom: `1px solid ${currentLayer.borderColor}`
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.25rem' }}>{currentLayer.icon}</span>
              <div style={{ fontWeight: '700', color: '#1f2937' }}>
                {t(currentLayer.labelKey)}
              </div>
              <span style={{ color: '#6b7280', fontSize: '0.8rem' }}>
                {layerCompleted}/{layerChecks.length} — {layerPct}%
              </span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={completeAll} style={{
                padding: '0.3rem 0.7rem', borderRadius: '0.375rem',
                border: '1px solid #d1d5db', backgroundColor: 'white',
                fontSize: '0.75rem', cursor: 'pointer', color: '#374151'
              }}>
                {t('cloudInstall.smoke.checkAll')}
              </button>
              <button onClick={resetLayer} style={{
                padding: '0.3rem 0.7rem', borderRadius: '0.375rem',
                border: '1px solid #d1d5db', backgroundColor: 'white',
                fontSize: '0.75rem', cursor: 'pointer', color: '#6b7280'
              }}>
                {t('cloudInstall.smoke.reset')}
              </button>
            </div>
          </div>

          <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {layerChecks.map(check => (
              <CheckItem
                key={check.id}
                check={check}
                completed={!!completed[check.id]}
                onToggle={toggleCheck}
                accentColor={currentLayer.color}
              />
            ))}
          </div>
        </div>
      )}

      {/* Troubleshooting toggle */}
      <div style={{
        backgroundColor: 'white', borderRadius: '0.75rem', border: '1px solid #e5e7eb',
        overflow: 'hidden'
      }}>
        <button
          onClick={() => setShowTroubleshooting(!showTroubleshooting)}
          style={{
            width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '1rem 1.5rem', border: 'none', backgroundColor: 'transparent',
            cursor: 'pointer', fontWeight: '700', color: '#1f2937', fontSize: '0.95rem'
          }}
        >
          <span>🔧 {t('cloudInstall.smoke.troubleshootingTitle')}</span>
          <span style={{ color: '#6b7280', fontSize: '0.85rem' }}>{showTroubleshooting ? '▲' : '▼'}</span>
        </button>

        {showTroubleshooting && (
          <div style={{ padding: '0 1.5rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {troubleshootingItems.map((item, i) => {
              const sev = SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.high;
              return (
                <div key={i} style={{
                  borderRadius: '0.5rem', border: `1px solid ${sev.border}`, overflow: 'hidden'
                }}>
                  <div style={{
                    padding: '0.65rem 1rem', backgroundColor: sev.bg,
                    borderBottom: `1px solid ${sev.border}`,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                  }}>
                    <span style={{ fontWeight: '600', color: sev.text, fontSize: '0.85rem' }}>
                      {item.symptom}
                    </span>
                    {item.severity && (
                      <span style={{
                        padding: '0.1rem 0.45rem', borderRadius: '9999px',
                        backgroundColor: 'rgba(255,255,255,0.6)', color: sev.text,
                        fontSize: '0.65rem', fontWeight: '700', textTransform: 'uppercase'
                      }}>
                        {item.severity}
                      </span>
                    )}
                  </div>
                  <div style={{ padding: '0.65rem 1rem', backgroundColor: '#f9fafb' }}>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}>
                      <strong>{t('cloudInstall.smoke.cause')}:</strong> {item.cause}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#374151' }}>
                      <strong style={{ color: '#16a34a' }}>{t('cloudInstall.smoke.fix')}:</strong> {item.fix}
                    </div>
                    {item.category && (
                      <span style={{
                        display: 'inline-block', marginTop: '0.35rem',
                        padding: '0.1rem 0.45rem', borderRadius: '9999px',
                        backgroundColor: '#e5e7eb', color: '#6b7280',
                        fontSize: '0.65rem', fontWeight: '600'
                      }}>
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
