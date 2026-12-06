// Quantum & Post-Quantum Security tab
// Grounded, honest-corrective briefing on the Dec-2026 "quantum breaks Bitcoin"
// narrative. Content comes from the backend (/api/cyber/quantum/briefing), the
// source of truth; UI chrome uses i18n with English defaultValues.
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import FreshInsights from '../FreshInsights';

const STATUS_META = {
  vulnerable: { bg: '#fef2f2', border: '#fecaca', color: '#b91c1c', icon: '⛔', label: 'Vulnerable' },
  weakened:   { bg: '#fffbeb', border: '#fde68a', color: '#b45309', icon: '⚠️', label: 'Weakened' },
  safe:       { bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d', icon: '✅', label: 'Safe' },
};

const KIND_COLOR = {
  standard: '#2563eb', research: '#7c3aed', event: '#ea580c', market: '#dc2626',
};

const card = {
  backgroundColor: 'white', borderRadius: '0.75rem', padding: '1.25rem',
  boxShadow: '0 1px 3px 0 rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.06)',
  border: '1px solid #e5e7eb', marginBottom: '1.5rem',
};
const h2 = { fontSize: '1.3rem', fontWeight: 700, color: '#1f2937', margin: '0 0 0.25rem' };
const sectionSub = { color: '#6b7280', fontSize: '0.92rem', margin: '0 0 1rem' };

export default function QuantumSecurity() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
        const res = await fetch(`${API_BASE}/api/cyber/quantum/briefing`);
        if (res.ok) setData(await res.json());
        else setError(true);
      } catch (e) {
        console.error('Error loading quantum briefing:', e);
        setError(true);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <div style={{ fontSize: '1.5rem' }}>⏳</div>
        <p>{t('cyber.quantum.loading', { defaultValue: 'Loading quantum briefing…' })}</p>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem', color: '#6b7280' }}>
        <div style={{ fontSize: '1.5rem' }}>⚛️</div>
        <p>{t('cyber.quantum.error', { defaultValue: 'Could not load the quantum briefing. Is the backend running?' })}</p>
      </div>
    );
  }

  const ev = data.market_event || {};
  const btc = data.bitcoin_exposure || {};

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#1f2937' }}>
          ⚛️ {data.headline}
          <span style={{ marginLeft: '0.6rem', fontSize: '0.75rem', fontWeight: 700, color: '#fff', background: '#4f46e5', borderRadius: '999px', padding: '0.15rem 0.6rem', verticalAlign: 'middle' }}>
            {t('cyber.quantum.updated', { defaultValue: 'Updated' })} {data.last_updated}
          </span>
        </h1>
        <p style={{ color: '#6b7280', fontSize: '1.05rem', lineHeight: 1.5 }}>{data.summary}</p>
      </div>

      {/* Reality-check banner */}
      <div style={{ ...card, background: 'linear-gradient(135deg,#eef2ff,#faf5ff)', borderColor: '#c7d2fe' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <div style={{ fontSize: '1.6rem', lineHeight: 1 }}>🧭</div>
          <div>
            <h2 style={{ ...h2, color: '#3730a3' }}>{t('cyber.quantum.realityCheck', { defaultValue: 'Reality check' })}</h2>
            <p style={{ color: '#374151', fontSize: '0.98rem', lineHeight: 1.55, margin: 0 }}>{data.bottom_line}</p>
          </div>
        </div>
      </div>

      {/* Market event */}
      {ev.headline && (
        <div style={{ ...card, borderLeft: '4px solid #dc2626' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'baseline' }}>
            <h2 style={h2}>📉 {ev.headline}</h2>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#991b1b', background: '#fee2e2', borderRadius: '999px', padding: '0.15rem 0.6rem' }}>{ev.date}</span>
          </div>
          <ul style={{ margin: '0.75rem 0 1rem', paddingLeft: '1.25rem', color: '#374151', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {(ev.facts || []).map((f, i) => <li key={i}>{f}</li>)}
          </ul>
          {ev.trigger && (
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '0.5rem', padding: '0.75rem 0.9rem', fontSize: '0.88rem', color: '#9a3412', marginBottom: ev.caveat ? '0.6rem' : 0 }}>
              <strong>{t('cyber.quantum.trigger', { defaultValue: 'What triggered it' })}: </strong>{ev.trigger}
            </div>
          )}
          {ev.caveat && (
            <div style={{ fontSize: '0.82rem', color: '#6b7280', fontStyle: 'italic' }}>⚖️ {ev.caveat}</div>
          )}
        </div>
      )}

      {/* The three "256-bits" — crypto exposure map */}
      <div style={card}>
        <h2 style={h2}>🔐 {t('cyber.quantum.cryptoMapTitle', { defaultValue: 'The three different "256-bits" — what quantum actually hits' })}</h2>
        <p style={sectionSub}>{t('cyber.quantum.cryptoMapSub', { defaultValue: 'The headline conflates very different cryptography. Only asymmetric keys (Shor) are the real concern.' })}</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.9rem' }}>
          {(data.crypto_map || []).map((c) => {
            const m = STATUS_META[c.status] || STATUS_META.safe;
            return (
              <div key={c.id} style={{ background: m.bg, border: `1px solid ${m.border}`, borderRadius: '0.6rem', padding: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <strong style={{ color: '#1f2937', fontSize: '0.98rem' }}>{c.name}</strong>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, color: m.color, whiteSpace: 'nowrap' }}>{m.icon} {m.label}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#374151', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '999px', padding: '0.05rem 0.5rem' }}>{c.kind}</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#374151', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '999px', padding: '0.05rem 0.5rem' }}>{c.bits}-bit</span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 600, color: m.color, background: '#fff', border: `1px solid ${m.border}`, borderRadius: '999px', padding: '0.05rem 0.5rem' }}>{c.quantum_algorithm}</span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '0.4rem' }}>{c.used_for}</div>
                <div style={{ fontSize: '0.82rem', color: '#374151', lineHeight: 1.45 }}>{c.note}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Myth vs reality */}
      <div style={card}>
        <h2 style={h2}>💥 {t('cyber.quantum.mythsTitle', { defaultValue: 'Myth vs. reality' })}</h2>
        <p style={sectionSub}>{t('cyber.quantum.mythsSub', { defaultValue: 'Separating the headlines from what the research actually shows.' })}</p>
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {(data.myths || []).map((my) => (
            <div key={my.id} style={{ border: '1px solid #e5e7eb', borderRadius: '0.6rem', overflow: 'hidden' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
                <div style={{ background: '#fef2f2', padding: '0.85rem', borderRight: '1px solid #e5e7eb' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#b91c1c', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.3rem' }}>❌ {t('cyber.quantum.myth', { defaultValue: 'Myth' })}</div>
                  <div style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.45 }}>{my.myth}</div>
                </div>
                <div style={{ background: '#f0fdf4', padding: '0.85rem' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#15803d', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.3rem' }}>✅ {t('cyber.quantum.reality', { defaultValue: 'Reality' })}</div>
                  <div style={{ fontSize: '0.86rem', color: '#374151', lineHeight: 1.45 }}>{my.reality}</div>
                </div>
              </div>
              {my.sources && my.sources.length > 0 && (
                <div style={{ padding: '0.4rem 0.85rem', background: '#fafafa', borderTop: '1px solid #f3f4f6', fontSize: '0.72rem', color: '#9ca3af' }}>
                  {t('cyber.quantum.sourceLabel', { defaultValue: 'Sources' })}:{' '}
                  {my.sources.map((s, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && ' · '}
                      <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>{s.name}</a>
                    </React.Fragment>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bitcoin exposure */}
      {btc.what_is_at_risk && (
        <div style={{ ...card, borderLeft: '4px solid #f59e0b' }}>
          <h2 style={h2}>₿ {t('cyber.quantum.bitcoinTitle', { defaultValue: "Bitcoin's specific exposure" })}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.75rem', marginTop: '0.5rem' }}>
            {[
              ['🎯', t('cyber.quantum.btcAtRisk', { defaultValue: 'What is at risk' }), btc.what_is_at_risk],
              ['🔎', t('cyber.quantum.btcWhy', { defaultValue: 'Why' }), btc.why],
              ['📊', t('cyber.quantum.btcExposed', { defaultValue: 'Exposed supply' }), btc.exposed_supply],
              ['📅', t('cyber.quantum.btcToday', { defaultValue: 'Today' }), btc.today],
              ['🎲', t('cyber.quantum.btcOdds', { defaultValue: 'Odds' }), btc.odds],
              ['🛠️', t('cyber.quantum.btcResponse', { defaultValue: 'Response' }), btc.response],
            ].map(([ic, label, val], i) => (
              <div key={i} style={{ background: '#fafafa', border: '1px solid #f0f0f0', borderRadius: '0.5rem', padding: '0.75rem' }}>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.03em', marginBottom: '0.3rem' }}>{ic} {label}</div>
                <div style={{ fontSize: '0.84rem', color: '#374151', lineHeight: 1.45 }}>{val}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline */}
      <div style={card}>
        <h2 style={h2}>🗓️ {t('cyber.quantum.timelineTitle', { defaultValue: 'How we got here — timeline' })}</h2>
        <div style={{ marginTop: '0.75rem' }}>
          {(data.timeline || []).map((it) => {
            const col = KIND_COLOR[it.kind] || '#6b7280';
            return (
              <div key={it.id} style={{ display: 'flex', gap: '0.85rem', paddingBottom: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                  <div style={{ width: '0.9rem', height: '0.9rem', borderRadius: '50%', background: col, marginTop: '0.2rem' }} />
                  <div style={{ flex: 1, width: '2px', background: '#e5e7eb', marginTop: '0.2rem' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.74rem', fontWeight: 700, color: col }}>{it.date}</span>
                    <span style={{ fontSize: '0.64rem', fontWeight: 700, color: '#fff', background: col, borderRadius: '999px', padding: '0.05rem 0.45rem', textTransform: 'uppercase' }}>{it.kind}</span>
                  </div>
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, color: '#1f2937', margin: '0.15rem 0' }}>{it.title}</div>
                  <div style={{ fontSize: '0.84rem', color: '#4b5563', lineHeight: 1.45 }}>{it.detail}</div>
                  {it.source && (
                    <a href={it.source.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: '0.74rem', color: '#2563eb', textDecoration: 'none' }}>
                      {it.source.name} ↗
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* PQC standards */}
      <div style={card}>
        <h2 style={h2}>🛡️ {t('cyber.quantum.pqcTitle', { defaultValue: 'The fix — post-quantum standards (NIST / NSA CNSA 2.0)' })}</h2>
        <p style={sectionSub}>{t('cyber.quantum.pqcSub', { defaultValue: 'Post-quantum is different math, not just longer keys.' })}</p>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', color: '#6b7280', borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ padding: '0.5rem 0.6rem' }}>{t('cyber.quantum.colAlgo', { defaultValue: 'Algorithm' })}</th>
                <th style={{ padding: '0.5rem 0.6rem' }}>{t('cyber.quantum.colFamily', { defaultValue: 'Family' })}</th>
                <th style={{ padding: '0.5rem 0.6rem' }}>{t('cyber.quantum.colPurpose', { defaultValue: 'Purpose' })}</th>
                <th style={{ padding: '0.5rem 0.6rem' }}>{t('cyber.quantum.colStd', { defaultValue: 'Standard' })}</th>
              </tr>
            </thead>
            <tbody>
              {(data.pqc_standards || []).map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '0.55rem 0.6rem', fontWeight: 600, color: '#1f2937' }}>
                    {p.name}
                    <div style={{ fontWeight: 400, color: '#6b7280', fontSize: '0.76rem', marginTop: '0.15rem' }}>{p.note}</div>
                  </td>
                  <td style={{ padding: '0.55rem 0.6rem', color: '#4b5563' }}>{p.family}</td>
                  <td style={{ padding: '0.55rem 0.6rem', color: '#4b5563' }}>{p.purpose}</td>
                  <td style={{ padding: '0.55rem 0.6rem', color: '#4b5563', whiteSpace: 'nowrap' }}>{p.standard_ref}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sources */}
      {data.sources && data.sources.length > 0 && (
        <div style={{ ...card, background: '#fafafa' }}>
          <h2 style={{ ...h2, fontSize: '1.05rem' }}>📚 {t('cyber.quantum.sources', { defaultValue: 'Sources (web research, Dec 2026)' })}</h2>
          <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.1rem', fontSize: '0.82rem', lineHeight: 1.7 }}>
            {data.sources.map((s, i) => (
              <li key={i}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb', textDecoration: 'none' }}>{s.name} ↗</a>
              </li>
            ))}
          </ul>
          <p style={{ fontSize: '0.74rem', color: '#9ca3af', marginTop: '0.75rem', marginBottom: 0 }}>
            {t('cyber.quantum.disclaimer', { defaultValue: 'Educational reference, paraphrased from public reporting. Market figures vary by source — verify against major financial data providers before relying on them.' })}
          </p>
        </div>
      )}

      {/* Live AI + Internet panel */}
      <div style={{ marginTop: '0.5rem' }}>
        <FreshInsights
          query={t('cyber.quantum.liveQuery', { defaultValue: 'Latest news on quantum computing threat to Bitcoin and post-quantum cryptography (NIST, NSA CNSA 2.0)' })}
          title={t('cyber.quantum.liveTitle', { defaultValue: '🛰️ Live: quantum & post-quantum news' })}
          intro={t('cyber.quantum.liveIntro', { defaultValue: 'A fresh, cited web pull — this field moves fast, so check the latest before acting.' })}
        />
      </div>
    </div>
  );
}
