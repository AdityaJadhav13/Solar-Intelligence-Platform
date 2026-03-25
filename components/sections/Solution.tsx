'use client';

import { useEffect, useRef, useState } from 'react';

const STEPS = [
  {
    num: '00', label: 'Overview', title: 'Self-Optimizing\nSolar Array',
    sub: 'Closed-loop intelligence',
    body: 'Traditional solar systems passively suffer from shading and faults. Our system runs a continuous closed-loop cycle — monitor, analyse, decide, reconfigure — all in under 100 ms, without any cloud dependency or manual intervention.',
    bullets: [
      '6 panels monitored independently',
      'Full optimization cycle < 100 ms',
      'Industry 4.0 adaptive architecture',
    ],
  },
  {
    num: '01', label: 'Monitor', title: 'Per-Panel\nReal-Time Data',
    sub: 'INA219 · 6 independent channels',
    body: 'Each panel connects to a dedicated INA219 precision sensor that measures voltage and current independently. All 6 sensors share a single I²C bus via the TCA9548A multiplexer, polled continuously at 10 Hz — delivering panel-level granularity that traditional MPPT controllers never provide.',
    bullets: [
      'INA219: ±1% voltage · ±0.5% current',
      '10 Hz polling — full scan every 100 ms',
      'Panel-level data, not string-level averages',
    ],
  },
  {
    num: '02', label: 'Detect', title: 'Instant Fault\nDetection',
    sub: 'Voltage threshold < 2 V',
    body: 'Every sensor reading is evaluated against a 2 V threshold. Any panel outputting below this level is immediately flagged as shaded or faulty. A fault event is raised within 10 ms, triggering the decision engine — no manual inspection, no delays, no invisible losses accumulating over days.',
    bullets: [
      'Rule: Voltage < 2.0 V → Fault flag raised',
      'Detection latency < 10 ms',
      'Timestamped fault log for diagnostics',
    ],
  },
  {
    num: '03', label: 'Decide', title: 'Topology\nDecision Engine',
    sub: 'Adaptive algorithm',
    body: 'The ESP32 runs a lightweight decision algorithm that maps each fault pattern to the optimal circuit topology. Zero shaded panels → 3S2P Hybrid for peak efficiency. One shaded panel → Bypass + Hybrid. Multiple panels shaded → full Parallel mode to preserve current flow across the array.',
    bullets: [
      '3 modes: Series · Hybrid 3S2P · Parallel',
      'Algorithm decision latency < 10 ms',
      'Deterministic logic — no cloud, no ML',
    ],
  },
  {
    num: '04', label: 'Reconfigure', title: 'Relay Matrix\nSwitching',
    sub: '16-channel · < 50 ms',
    body: 'A 16-channel relay matrix physically rewires the panel connections based on the topology decision. Each relay latches in under 50 ms, creating real hard-wired electrical connections — not simulated paths. Up to 5 relays can activate simultaneously for a complete topology switch with full transition safety.',
    bullets: [
      '16 relays enable every topology combination',
      'Each relay latches in < 50 ms',
      'Hard electrical switching — not solid-state',
    ],
  },
  {
    num: '05', label: 'Recover', title: 'Power\nRecovered',
    sub: '+18 % efficiency gain',
    body: 'After reconfiguration, the optimized topology bypasses the shaded panel and routes current through the remaining 5 healthy panels. Output climbs from ~72 W back to ~88 W — recovering approximately 18 percentage points of efficiency that would otherwise be permanently lost to mismatch losses.',
    bullets: [
      '~88 W recovered from ~72 W shaded floor',
      '+18% efficiency per reconfiguration event',
      'Continuous re-adaptation as conditions change',
    ],
  },
] as const;

const PANEL_DATA = [
  { id: 'P1', v: 18.5, i: 2.1, ok: true  },
  { id: 'P2', v: 18.3, i: 2.0, ok: true  },
  { id: 'P3', v: 0.8,  i: 0.1, ok: false },
  { id: 'P4', v: 18.6, i: 2.1, ok: true  },
  { id: 'P5', v: 18.4, i: 2.0, ok: true  },
  { id: 'P6', v: 18.5, i: 2.1, ok: true  },
];

/* ════════════════════════════════════════════════════════════════════
   VISUAL 0 — Architecture flow
════════════════════════════════════════════════════════════════════ */
function ArchFlow({ active }: { active: boolean }) {
  const layers = [
    { label: '6× Solar Panel', icon: '☀', color: '#F7C948', count: 6 },
    { label: 'INA219 Sensors', icon: '⚡', color: '#00BFA5', count: 6 },
    { label: 'TCA9548A Multiplexer', icon: '⊕', color: '#64B5F6', count: 1 },
    { label: 'ESP32 Controller',     icon: '◈', color: '#CE93D8', count: 1 },
    { label: '16-Ch Relay Matrix',   icon: '⊞', color: '#FF6B35', count: 1 },
    { label: 'Optimised Output',     icon: '↯', color: '#F7C948', count: 1 },
  ];
  return (
    <div className="flex flex-col items-center gap-0 w-full justify-center py-2">
      {layers.map((l, i) => (
        <div key={l.label} className="flex flex-col items-center w-full">
          <div className="flex items-center justify-center gap-2 w-full"
               style={{
                 opacity: active ? 1 : 0,
                 transform: active ? 'none' : 'translateY(16px)',
                 transition: `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`,
               }}>
            {l.count === 6
              ? Array.from({ length: 6 }, (_, k) => (
                  <div key={k}
                       className="flex flex-col items-center justify-center rounded-xl border font-mono font-bold"
                       style={{
                         width: 52, height: 42,
                         borderColor: `${l.color}45`,
                         background: `${l.color}10`,
                         color: l.color,
                         fontSize: '1.1rem',
                       }}>
                    {l.icon}
                  </div>
                ))
              : (
                <div className="flex items-center justify-center rounded-2xl border px-8 py-3 font-mono font-bold gap-3"
                     style={{
                       borderColor: `${l.color}55`,
                       background: `${l.color}12`,
                       color: l.color,
                       fontSize: '0.78rem',
                       letterSpacing: '0.04em',
                     }}>
                  <span style={{ fontSize: '1.1rem' }}>{l.icon}</span>
                  {l.label}
                </div>
              )}
          </div>
          {i < layers.length - 1 && (
            <div className="flex items-center justify-center h-6 w-full"
                 style={{ opacity: active ? 1 : 0, transition: `opacity 0.4s ease ${i * 0.1 + 0.35}s` }}>
              <svg width="16" height="24" viewBox="0 0 16 24">
                <defs>
                  <linearGradient id={`ag${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={l.color} stopOpacity="0.9" />
                    <stop offset="100%" stopColor={layers[i + 1].color} stopOpacity="0.5" />
                  </linearGradient>
                </defs>
                <line x1="8" y1="0" x2="8" y2="24"
                      stroke={`url(#ag${i})`} strokeWidth="2"
                      strokeDasharray="4 2"
                      style={{ animation: active ? 'dashMove 0.7s linear infinite' : 'none' }} />
              </svg>
            </div>
          )}
        </div>
      ))}
      <p className="text-[0.62rem] font-mono text-white/[0.28] tracking-[0.18em] uppercase mt-4"
         style={{ opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.75s' }}>
        Monitor → Analyse → Decide → Reconfigure → Optimise
      </p>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   VISUAL 1 — Panel monitoring grid
════════════════════════════════════════════════════════════════════ */
function MonitorGrid({ active }: { active: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick(t => t + 1), 1800);
    return () => clearInterval(id);
  }, [active]);

  return (
    <div className="grid grid-cols-3 gap-4 w-full">
      {PANEL_DATA.map((p, i) => {
        const lv = (p.v + Math.sin(tick * 0.7 + i) * 0.08).toFixed(2);
        const pw = (parseFloat(lv) * p.i).toFixed(1);
        return (
          <div key={p.id}
               className="rounded-2xl border p-4 flex flex-col gap-3"
               style={{
                 borderColor: p.ok ? 'rgba(0,191,165,0.25)' : 'rgba(229,57,53,0.45)',
                 background: p.ok ? 'rgba(0,191,165,0.05)' : 'rgba(229,57,53,0.08)',
                 opacity: active ? 1 : 0,
                 transform: active ? 'none' : 'scale(0.88)',
                 transition: `opacity 0.45s ease ${i * 0.07}s, transform 0.45s ease ${i * 0.07}s`,
                 boxShadow: p.ok ? 'none' : '0 0 18px rgba(229,57,53,0.12)',
               }}>
            {/* Mini cell grid */}
            <div className="grid grid-cols-3 gap-[3px]">
              {Array.from({ length: 9 }, (_, k) => (
                <div key={k} className="h-[8px] rounded-[3px]"
                     style={{ background: p.ok ? `rgba(0,191,165,${0.18 + k * 0.04})` : 'rgba(229,57,53,0.2)' }} />
              ))}
            </div>
            {/* ID + status */}
            <div className="flex items-center justify-between">
              <span className="font-mono font-extrabold text-[0.85rem]"
                    style={{ color: p.ok ? '#00BFA5' : '#E53935' }}>{p.id}</span>
              <span className="text-[0.58rem] font-mono px-2 py-1 rounded-full font-semibold"
                    style={{
                      background: p.ok ? 'rgba(0,191,165,0.14)' : 'rgba(229,57,53,0.18)',
                      color: p.ok ? '#00BFA5' : '#E53935',
                      border: `1px solid ${p.ok ? 'rgba(0,191,165,0.3)' : 'rgba(229,57,53,0.4)'}`,
                    }}>
                {p.ok ? 'ACTIVE' : 'FAULT'}
              </span>
            </div>
            {/* Readings */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center">
                <span className="text-[0.6rem] font-mono text-white/[0.35]">Voltage</span>
                <span className="text-[0.78rem] font-mono font-bold tabular-nums"
                      style={{ color: p.ok ? '#F7C948' : '#E53935' }}>{lv}V</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[0.6rem] font-mono text-white/[0.35]">Power</span>
                <span className="text-[0.72rem] font-mono tabular-nums text-white/[0.6]">{pw}W</span>
              </div>
            </div>
            <div className="border-t border-white/[0.06] pt-2">
              <span className="text-[0.5rem] font-mono text-white/[0.22] tracking-[0.14em] uppercase">INA219 Sensor</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   VISUAL 2 — Shading detection
════════════════════════════════════════════════════════════════════ */
function ShadingDetect({ active }: { active: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!active) { setPhase(0); return; }
    const t1 = setTimeout(() => setPhase(1), 500);
    const t2 = setTimeout(() => setPhase(2), 1300);
    const t3 = setTimeout(() => setPhase(3), 2100);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [active]);

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Threshold card */}
      <div className="flex items-center gap-4 px-4 py-3 rounded-2xl border border-white/[0.08] bg-white/[0.03]"
           style={{ opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.1s' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
             style={{ background: 'rgba(247,201,72,0.14)', color: '#F7C948' }}>⚡</div>
        <div>
          <p className="text-[0.65rem] font-mono text-white/[0.45] mb-0.5">Voltage Threshold Rule</p>
          <p className="text-[0.82rem] font-mono font-bold" style={{ color: '#F7C948' }}>
            ≥ 2.0 V → Active &nbsp;·&nbsp; &lt; 2.0 V → Shaded
          </p>
        </div>
      </div>

      {/* Per-panel bars */}
      <div className="flex flex-col gap-3">
        {PANEL_DATA.map((p, i) => (
          <div key={p.id}
               style={{
                 opacity: active && phase >= 0 ? 1 : 0,
                 transform: active && phase >= 0 ? 'none' : 'translateX(-14px)',
                 transition: `opacity 0.4s ease ${i * 0.07}s, transform 0.4s ease ${i * 0.07}s`,
               }}>
            <div className="flex items-center gap-4">
              <span className="font-mono font-bold text-[0.78rem] w-6 shrink-0"
                    style={{ color: p.ok ? '#00BFA5' : '#E53935' }}>{p.id}</span>
              <div className="flex-1 h-[10px] rounded-full bg-white/[0.06] relative overflow-visible">
                {/* 2V threshold marker */}
                <div className="absolute top-1/2 -translate-y-1/2 w-[2px] h-[18px] bg-white/[0.35] z-10 rounded-full"
                     style={{ left: `${(2 / 20) * 100}%` }} />
                <div className="h-full rounded-full transition-all duration-[1300ms] ease-out"
                     style={{
                       width: active && phase >= 1 ? `${Math.min(100, (p.v / 20) * 100)}%` : '0%',
                       background: p.ok ? 'linear-gradient(90deg,#00BFA5,#F7C948)' : '#E53935',
                     }} />
              </div>
              <span className="font-mono font-bold text-[0.78rem] tabular-nums w-16 text-right shrink-0"
                    style={{ color: p.ok ? '#00BFA5' : '#E53935' }}>
                {p.v.toFixed(1)} V
              </span>
            </div>
          </div>
        ))}
        <div className="flex items-center gap-2 pl-10">
          <div className="w-[2px] h-4 bg-white/[0.2] rounded-full" />
          <span className="text-[0.58rem] font-mono text-white/[0.28]">2.0 V detection threshold</span>
        </div>
      </div>

      {/* Alert */}
      <div className="rounded-2xl border border-[rgba(229,57,53,0.4)] bg-[rgba(229,57,53,0.07)] px-5 py-4 flex items-start gap-4"
           style={{
             opacity: active && phase >= 2 ? 1 : 0,
             transform: active && phase >= 2 ? 'none' : 'translateY(10px)',
             transition: 'opacity 0.45s ease, transform 0.45s ease',
             boxShadow: '0 0 24px rgba(229,57,53,0.1)',
           }}>
        <span className="text-[#E53935] text-xl mt-0.5 shrink-0"
              style={{ animation: active && phase >= 2 ? 'blink 0.9s ease-in-out infinite' : 'none' }}>⚠</span>
        <div className="flex-1">
          <p className="font-mono font-bold text-[0.82rem] text-[#E53935]">P3 SHADED — 0.8 V detected</p>
          <p className="font-mono text-[0.62rem] text-white/[0.4] mt-1">Below 2.0 V threshold · Fault flag raised</p>
        </div>
        <div className="shrink-0 text-[0.6rem] font-mono font-bold text-[#E53935] bg-[rgba(229,57,53,0.15)] px-3 py-1.5 rounded-lg border border-[rgba(229,57,53,0.35)]">
          FAULT
        </div>
      </div>

      {/* Trigger */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-[rgba(0,191,165,0.2)] bg-[rgba(0,191,165,0.05)]"
           style={{
             opacity: active && phase >= 3 ? 1 : 0,
             transition: 'opacity 0.45s ease',
           }}>
        <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse shrink-0" />
        <p className="text-[0.68rem] font-mono text-[#00BFA5]">
          Decision engine triggered → selecting optimal topology…
        </p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   VISUAL 3 — Decision tree
════════════════════════════════════════════════════════════════════ */
function DecisionTree({ active }: { active: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!active) { setPhase(0); return; }
    const t1 = setTimeout(() => setPhase(1), 350);
    const t2 = setTimeout(() => setPhase(2), 950);
    const t3 = setTimeout(() => setPhase(3), 1600);
    const t4 = setTimeout(() => setPhase(4), 2300);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, [active]);

  const connector = (ph: number) => (
    <div className="flex justify-center h-7"
         style={{ opacity: active && phase >= ph ? 1 : 0, transition: 'opacity 0.3s ease' }}>
      <svg width="2" height="28">
        <line x1="1" y1="0" x2="1" y2="28" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" strokeDasharray="4 3" />
      </svg>
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-0 w-full">
      {/* Root */}
      <div className="px-6 py-4 rounded-2xl border text-center w-full max-w-xs"
           style={{
             borderColor: 'rgba(247,201,72,0.4)',
             background: 'rgba(247,201,72,0.09)',
             opacity: active ? 1 : 0,
             transform: active ? 'scale(1)' : 'scale(0.85)',
             transition: 'opacity 0.35s ease, transform 0.35s ease',
           }}>
        <div className="text-xl mb-1.5">◈</div>
        <p className="font-mono font-bold text-[0.82rem]" style={{ color: '#F7C948' }}>Conditions Evaluated</p>
      </div>

      {connector(1)}

      {/* Question */}
      <div className="px-5 py-3 rounded-xl border border-white/[0.14] bg-white/[0.04] w-full max-w-xs text-center"
           style={{ opacity: active && phase >= 1 ? 1 : 0, transition: 'opacity 0.35s ease' }}>
        <p className="font-mono text-[0.72rem] text-white/[0.5]">How many panels shaded?</p>
      </div>

      {connector(2)}

      {/* 3-way branch */}
      <div className="flex items-start gap-3 w-full justify-center"
           style={{
             opacity: active && phase >= 2 ? 1 : 0,
             transition: 'opacity 0.4s ease',
           }}>
        {[
          { label: 'None', option: 'Hybrid', sub: '3S2P', color: '#00BFA5', selected: false },
          { label: '1 Panel', option: 'Bypass', sub: '+ Hybrid', color: '#F7C948', selected: true },
          { label: 'Multiple', option: 'Parallel', sub: 'Mode', color: '#64B5F6', selected: false },
        ].map(b => (
          <div key={b.label} className="flex flex-col items-center gap-1.5 flex-1">
            <span className="text-[0.58rem] font-mono text-white/[0.32]">{b.label}</span>
            <div className="px-3 py-3 rounded-xl border w-full text-center"
                 style={{
                   borderColor: b.selected && phase >= 3 ? `${b.color}70` : `${b.color}35`,
                   borderWidth: b.selected && phase >= 3 ? 2 : 1,
                   background: `${b.color}${b.selected && phase >= 3 ? '14' : '08'}`,
                   boxShadow: b.selected && phase >= 3 ? `0 0 20px ${b.color}28` : 'none',
                   transition: 'all 0.4s ease',
                 }}>
              <p className="font-mono font-bold text-[0.72rem]" style={{ color: b.color }}>{b.option}</p>
              <p className="font-mono text-[0.58rem] mt-0.5" style={{ color: `${b.color}90` }}>{b.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {connector(3)}

      {/* Result */}
      <div className="px-5 py-4 rounded-2xl border-2 w-full max-w-sm text-center"
           style={{
             borderColor: 'rgba(247,201,72,0.55)',
             background: 'rgba(247,201,72,0.1)',
             opacity: active && phase >= 4 ? 1 : 0,
             transform: active && phase >= 4 ? 'none' : 'translateY(10px)',
             transition: 'opacity 0.45s ease, transform 0.45s ease',
             boxShadow: '0 0 28px rgba(247,201,72,0.2)',
           }}>
        <p className="font-mono font-bold text-[0.82rem] text-[#F7C948]">→ BYPASS P3 · HYBRID MODE</p>
        <p className="font-mono text-[0.62rem] text-[#F7C948]/60 mt-1">Relay matrix reconfiguration queued</p>
      </div>

      <div className="flex items-center gap-4 mt-5"
           style={{ opacity: active && phase >= 4 ? 1 : 0, transition: 'opacity 0.4s ease 0.2s' }}>
        <div className="px-4 py-2 rounded-full border border-white/[0.12] bg-white/[0.04]">
          <span className="font-mono text-[0.62rem] text-white/[0.35]">Decision latency</span>
        </div>
        <span className="font-mono font-bold text-[0.78rem] text-[#00BFA5]">&lt; 10 ms</span>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   VISUAL 4 — Relay topology switching
════════════════════════════════════════════════════════════════════ */
function RelaySwitch({ active }: { active: boolean }) {
  const [switched, setSwitched] = useState(false);
  useEffect(() => {
    if (!active) { setSwitched(false); return; }
    const t = setTimeout(() => setSwitched(true), 1100);
    return () => clearTimeout(t);
  }, [active]);

  const panels = [
    { id: 'P1', cx: 80,  cy: 80  },
    { id: 'P2', cx: 200, cy: 80  },
    { id: 'P3', cx: 320, cy: 80  },
    { id: 'P4', cx: 80,  cy: 200 },
    { id: 'P5', cx: 200, cy: 200 },
    { id: 'P6', cx: 320, cy: 200 },
  ];
  const OUTPUT = { cx: 200, cy: 310 };
  const ok = [true, true, false, true, true, true];

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      {/* Mode pill row */}
      <div className="flex items-center gap-4 w-full justify-center">
        <div className="px-4 py-2 rounded-full border border-white/[0.18] font-mono text-[0.68rem] text-white/[0.4]"
             style={{ opacity: !switched ? 1 : 0.3, transition: 'opacity 0.4s ease' }}>
          SERIES → ALL PANELS
        </div>
        <svg width="24" height="14" viewBox="0 0 24 14">
          <path d="M2 7 H22 M17 2 L22 7 L17 12" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" fill="none" />
        </svg>
        <div className="px-4 py-2 rounded-full border font-mono text-[0.68rem] font-bold"
             style={{
               borderColor: switched ? 'rgba(247,201,72,0.6)' : 'rgba(255,255,255,0.1)',
               color: switched ? '#F7C948' : 'rgba(255,255,255,0.25)',
               background: switched ? 'rgba(247,201,72,0.12)' : 'transparent',
               boxShadow: switched ? '0 0 16px rgba(247,201,72,0.3)' : 'none',
               transition: 'all 0.5s ease',
             }}>
          HYBRID + BYPASS P3
        </div>
      </div>

      {/* SVG diagram */}
      <svg viewBox="0 0 400 360" width="100%"
           style={{ maxHeight: 300, opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.2s' }}>
        <defs>
          <filter id="gteal"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="ggold"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>

        {/* Wires: healthy panels → output */}
        {panels.map((p, i) => {
          if (!ok[i] && switched) return null;
          return (
            <line key={p.id}
              x1={p.cx} y1={p.cy + 22} x2={OUTPUT.cx} y2={OUTPUT.cy - 14}
              stroke={switched ? '#00BFA5' : 'rgba(247,201,72,0.45)'}
              strokeWidth={switched ? '2' : '1.5'}
              strokeDasharray="5 3"
              style={{ animation: active ? 'dashMove 1.1s linear infinite' : 'none' }}
              filter={switched && ok[i] ? 'url(#gteal)' : undefined}
            />
          );
        })}

        {/* Bypass arc */}
        {switched && (
          <path d="M 320 102 C 368 102 368 200 320 200"
            stroke="#E53935" strokeWidth="2" strokeDasharray="5 3" fill="none"
            style={{ animation: 'dashMove 0.9s linear infinite' }}
          />
        )}

        {/* Panel boxes */}
        {panels.map((p, i) => {
          const isOk = ok[i];
          const bypassed = !isOk && switched;
          return (
            <g key={p.id}>
              <rect x={p.cx - 28} y={p.cy - 22} width={56} height={44} rx="8"
                fill={isOk ? 'rgba(0,191,165,0.09)' : bypassed ? 'rgba(229,57,53,0.1)' : 'rgba(229,57,53,0.18)'}
                stroke={isOk ? 'rgba(0,191,165,0.5)' : 'rgba(229,57,53,0.6)'}
                strokeWidth="1.5"
                filter={isOk && switched ? 'url(#gteal)' : undefined}
              />
              {/* cell lines */}
              {[0, 1, 2].map(col => (
                <line key={col}
                  x1={p.cx - 17 + col * 12} y1={p.cy - 14}
                  x2={p.cx - 17 + col * 12} y2={p.cy + 14}
                  stroke={isOk ? 'rgba(0,191,165,0.3)' : 'rgba(229,57,53,0.25)'}
                  strokeWidth="1"
                />
              ))}
              <text x={p.cx} y={p.cy + 4} textAnchor="middle"
                    fontSize="10" fontFamily="monospace" fontWeight="bold"
                    fill={isOk ? '#00BFA5' : '#E53935'}>
                {p.id}
              </text>
              {bypassed && (
                <text x={p.cx} y={p.cy + 17} textAnchor="middle"
                      fontSize="7" fontFamily="monospace" fill="rgba(229,57,53,0.75)">
                  BYPASS
                </text>
              )}
            </g>
          );
        })}

        {/* Output node */}
        <rect x={OUTPUT.cx - 48} y={OUTPUT.cy - 16} width={96} height={32} rx="10"
          fill={switched ? 'rgba(247,201,72,0.12)' : 'rgba(255,255,255,0.04)'}
          stroke={switched ? 'rgba(247,201,72,0.6)' : 'rgba(255,255,255,0.12)'}
          strokeWidth="1.5"
          filter={switched ? 'url(#ggold)' : undefined}
        />
        <text x={OUTPUT.cx} y={OUTPUT.cy + 5} textAnchor="middle"
              fontSize="9" fontFamily="monospace" fontWeight="bold"
              fill={switched ? '#F7C948' : 'rgba(255,255,255,0.3)'}>
          OUTPUT
        </text>
      </svg>

      {/* Stats */}
      <div className="flex items-center gap-3 w-full justify-center"
           style={{ opacity: active ? 1 : 0, transition: 'opacity 0.4s ease 0.6s' }}>
        {[
          { label: 'Relay latch', hl: false },
          { label: '< 50 ms', hl: true },
          { label: '5 of 16 relays active', hl: false },
        ].map(s => (
          <div key={s.label} className="font-mono text-[0.62rem] px-3 py-2 rounded-xl"
               style={{
                 background: s.hl ? 'rgba(247,201,72,0.12)' : 'rgba(255,255,255,0.03)',
                 color: s.hl ? '#F7C948' : 'rgba(255,255,255,0.35)',
                 border: `1px solid ${s.hl ? 'rgba(247,201,72,0.3)' : 'rgba(255,255,255,0.07)'}`,
                 fontWeight: s.hl ? 700 : 400,
               }}>
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   VISUAL 5 — Power recovery
════════════════════════════════════════════════════════════════════ */
function PowerRecovery({ active }: { active: boolean }) {
  const [count, setCount]       = useState(0);
  const [barLeft, setBarLeft]   = useState(0);
  const [barRight, setBarRight] = useState(0);

  useEffect(() => {
    if (!active) { setCount(0); setBarLeft(0); setBarRight(0); return; }
    let frame = 0;
    const start = performance.now();
    const DURATION = 1800;
    const animate = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      const e = 1 - Math.pow(1 - t, 3);
      setBarLeft(72 * e);
      setBarRight(88 * e);
      setCount(Math.floor(18 * e));
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    const delay = setTimeout(() => { frame = requestAnimationFrame(animate); }, 400);
    return () => { clearTimeout(delay); cancelAnimationFrame(frame); };
  }, [active]);

  const conditions = [
    { label: 'Normal Operation',   eff: 97, color: '#00BFA5' },
    { label: 'Partial Shading',    eff: 73, color: '#E53935' },
    { label: 'After Optimisation', eff: 88, color: '#F7C948' },
  ];

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Big gain */}
      <div className="flex justify-center"
           style={{ opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.3s' }}>
        <div className="flex flex-col items-center px-10 py-5 rounded-2xl border-2"
             style={{
               borderColor: 'rgba(247,201,72,0.45)',
               background: 'rgba(247,201,72,0.08)',
               boxShadow: active ? '0 0 48px rgba(247,201,72,0.18)' : 'none',
               transition: 'box-shadow 0.6s ease',
             }}>
          <p className="font-syne font-extrabold tabular-nums text-[#F7C948]"
             style={{ fontSize: 'clamp(2.8rem,7vw,4.5rem)', lineHeight: 1 }}>
            +{count}%
          </p>
          <p className="font-mono text-[0.62rem] text-[#F7C948]/60 uppercase tracking-[0.18em] mt-1.5">
            Efficiency Recovered
          </p>
        </div>
      </div>

      {/* Before / After */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[rgba(229,57,53,0.3)] bg-[rgba(229,57,53,0.06)] p-4 flex flex-col gap-3"
             style={{ opacity: active ? 1 : 0, transform: active ? 'none' : 'translateX(-12px)', transition: 'opacity 0.4s ease 0.1s, transform 0.4s ease 0.1s' }}>
          <p className="text-[0.6rem] font-mono text-[#E53935]/70 uppercase tracking-wider">Before</p>
          <p className="font-mono font-bold text-[0.82rem] text-[#E53935]">Shaded · No Opt.</p>
          <div className="h-[8px] rounded-full bg-white/[0.06] overflow-hidden">
            <div className="h-full rounded-full bg-[#E53935] transition-all duration-[1800ms] ease-out"
                 style={{ width: `${barLeft}%` }} />
          </div>
          <p className="font-mono font-extrabold text-[1rem] text-[#E53935] tabular-nums">{barLeft.toFixed(0)}%</p>
        </div>
        <div className="rounded-2xl border border-[rgba(0,191,165,0.3)] bg-[rgba(0,191,165,0.06)] p-4 flex flex-col gap-3"
             style={{ opacity: active ? 1 : 0, transform: active ? 'none' : 'translateX(12px)', transition: 'opacity 0.4s ease 0.2s, transform 0.4s ease 0.2s' }}>
          <p className="text-[0.6rem] font-mono text-[#00BFA5]/70 uppercase tracking-wider">After</p>
          <p className="font-mono font-bold text-[0.82rem] text-[#00BFA5]">Optimised · Bypass</p>
          <div className="h-[8px] rounded-full bg-white/[0.06] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-[1800ms] ease-out"
                 style={{ width: `${barRight}%`, background: 'linear-gradient(90deg,#00BFA5,#F7C948)' }} />
          </div>
          <p className="font-mono font-extrabold text-[1rem] text-[#00BFA5] tabular-nums">{barRight.toFixed(0)}%</p>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] overflow-hidden"
           style={{ opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.55s' }}>
        <div className="grid grid-cols-3 text-[0.55rem] font-mono text-white/[0.3] uppercase tracking-wider px-4 py-2 border-b border-white/[0.06]">
          <span>Condition</span><span className="text-center">Output</span><span className="text-right">Efficiency</span>
        </div>
        {conditions.map((c, i) => (
          <div key={c.label} className="grid grid-cols-3 items-center px-4 py-3 border-b border-white/[0.04] last:border-0"
               style={{ opacity: active ? 1 : 0, transition: `opacity 0.4s ease ${0.6 + i * 0.1}s` }}>
            <span className="text-[0.62rem] font-mono text-white/[0.5]">{c.label}</span>
            <div className="flex justify-center">
              <div className="h-[5px] w-20 rounded-full bg-white/[0.06] overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${c.eff}%`, background: c.color, opacity: 0.85 }} />
              </div>
            </div>
            <span className="font-mono font-bold text-[0.7rem] text-right" style={{ color: c.color }}>~{c.eff}%</span>
          </div>
        ))}
      </div>

      {/* Benefit pills */}
      <div className="flex flex-wrap gap-2 justify-center"
           style={{ opacity: active ? 1 : 0, transition: 'opacity 0.5s ease 0.9s' }}>
        {['Zero mismatch losses', 'Shading handled', 'Smart energy infra'].map(b => (
          <div key={b} className="flex items-center gap-2 px-4 py-2 rounded-full border border-[rgba(0,191,165,0.22)] bg-[rgba(0,191,165,0.06)]">
            <span className="text-[#00BFA5] text-xs font-bold">✓</span>
            <span className="font-mono text-[0.62rem] text-white/[0.5]">{b}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
   MAIN SECTION
════════════════════════════════════════════════════════════════════ */
const VISUALS = [ArchFlow, MonitorGrid, ShadingDetect, DecisionTree, RelaySwitch, PowerRecovery];

export default function Solution() {
  const outerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = outerRef.current;
        if (!el) return;
        const scrolled = -el.getBoundingClientRect().top;
        const total    = el.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        const p = Math.max(0, Math.min(1, scrolled / total));
        setActive(Math.min(STEPS.length - 1, Math.floor(p * STEPS.length)));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafId); };
  }, []);

  const Visual = VISUALS[active];

  return (
    <section id="solution" ref={outerRef} style={{ height: `${STEPS.length * 120 + 40}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden"
           style={{ background: '#060c14', contain: 'paint' }}>

        {/* Background grid — more visible */}
        <div className="absolute inset-0 pointer-events-none"
             style={{
               backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
               backgroundSize: '52px 52px',
             }} />

        {/* Radial ambient glow */}
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 70% 60% at 65% 50%, rgba(0,191,165,0.07) 0%, transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none"
             style={{ background: 'radial-gradient(ellipse 45% 45% at 30% 50%, rgba(247,201,72,0.04) 0%, transparent 70%)' }} />

        {/* Top edge accent */}
        <div className="absolute top-0 left-0 right-0 h-px"
             style={{ background: 'linear-gradient(90deg, transparent, rgba(0,191,165,0.35), transparent)' }} />

        <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex flex-col justify-center gap-6">

          {/* Eyebrow */}
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase text-brand-teal mb-2">
              The Solution
            </p>
            <div className="flex items-center gap-3">
              <div className="h-px w-8 bg-brand-teal/40" />
              <span className="font-mono text-[0.62rem] text-white/[0.28]">Scroll to walk through each stage</span>
            </div>
          </div>

          {/* Two-column: narrow left text / wide right visual */}
          <div className="grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-8 xl:gap-14 items-start">

            {/* ── Left: step text ── */}
            <div className="flex flex-col gap-5">
              {/* Step indicator */}
              <div className="flex items-center gap-3">
                <div className="font-mono text-[0.65rem] px-3 py-1.5 rounded-full border border-brand-teal/[0.35] bg-brand-teal/[0.08] text-brand-teal font-bold">
                  {STEPS[active].num}
                </div>
                <span className="text-[0.65rem] font-mono text-white/[0.32] uppercase tracking-[0.14em]">
                  {STEPS[active].label}
                </span>
              </div>

              {/* Title */}
              <div>
                {STEPS[active].title.split('\n').map((line, i) => (
                  <h2 key={i} className="font-syne font-bold leading-tight"
                      style={{
                        fontSize: 'clamp(2.2rem,4vw,3.2rem)',
                        backgroundImage: i === 1 ? 'linear-gradient(135deg,#00BFA5,#F7C948)' : undefined,
                        WebkitBackgroundClip: i === 1 ? 'text' : undefined,
                        WebkitTextFillColor: i === 1 ? 'transparent' : undefined,
                        backgroundClip: i === 1 ? 'text' : undefined,
                      }}>
                    {line}
                  </h2>
                ))}
              </div>

              <p className="text-white/[0.38] font-mono text-[0.72rem] tracking-[0.14em] uppercase">
                {STEPS[active].sub}
              </p>

              {/* Body */}
              <p className="text-white/[0.55] leading-relaxed text-[0.9rem]">
                {STEPS[active].body}
              </p>

              {/* Bullets */}
              <div className="flex flex-col gap-2">
                {STEPS[active].bullets.map((b, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-teal/70 shrink-0 mt-[0.4rem]" />
                    <span className="text-[0.8rem] text-white/[0.5] leading-snug">{b}</span>
                  </div>
                ))}
              </div>

              {/* Step list */}
              <div className="flex flex-col gap-2.5 mt-1">
                {STEPS.map((s, i) => (
                  <div key={s.num}
                       className="flex items-center gap-3 transition-all duration-[400ms]"
                       style={{ opacity: i === active ? 1 : i < active ? 0.38 : 0.16 }}>
                    <div className={`w-2 h-2 rounded-full shrink-0 transition-all duration-[400ms] ${
                      i === active
                        ? 'bg-brand-teal shadow-[0_0_9px_rgba(0,191,165,0.75)]'
                        : i < active ? 'bg-brand-teal/45' : 'bg-white/20'
                    }`} />
                    <span className="font-mono text-[0.6rem] uppercase tracking-wider"
                          style={{ color: i === active ? '#00BFA5' : 'rgba(255,255,255,0.28)' }}>
                      {s.num} · {s.label}
                    </span>
                    {i < active && (
                      <span className="text-[#00BFA5] text-[0.55rem] ml-auto font-bold">✓</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* ── Right: visual panel ── */}
            <div className="relative">
              <div className="rounded-3xl border border-white/[0.08] p-6 xl:p-8"
                   style={{
                     background: 'rgba(255,255,255,0.022)',
                     boxShadow: '0 40px 80px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06)',
                     minHeight: 480,
                   }}>

                {/* Window chrome bar */}
                <div className="flex items-center gap-2 mb-5 pb-4 border-b border-white/[0.06]">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-white/[0.1]" />
                    <div className="w-3 h-3 rounded-full bg-white/[0.1]" />
                    <div className="w-3 h-3 rounded-full bg-brand-teal/45" />
                  </div>
                  <span className="font-mono text-[0.58rem] text-white/[0.22] ml-2 uppercase tracking-wider">
                    solar-intelligence · stage {STEPS[active].num}
                  </span>
                  <span className="ml-auto flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                    <span className="font-mono text-[0.58rem] text-brand-teal font-semibold">LIVE SIM</span>
                  </span>
                </div>

                {/* Visual — key: forces remount on step change for clean animations */}
                <Visual key={active} active={true} />
              </div>
            </div>
          </div>
        </div>

        {/* Right vertical progress rail */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex-col items-center z-30 hidden xl:flex">
          <div className="relative flex flex-col items-center">
            <div className="absolute top-0 bottom-0 w-px bg-white/[0.1]" />
            <div className="absolute top-0 w-px bg-brand-teal transition-all duration-500"
                 style={{ height: `${(active / (STEPS.length - 1)) * 100}%` }} />
            {STEPS.map((s, i) => (
              <div key={s.num} className="relative flex items-center gap-3 py-4">
                <div className={`w-2 h-2 rounded-full border transition-all duration-[400ms] z-10 ${
                  i <= active
                    ? 'bg-brand-teal border-brand-teal shadow-[0_0_9px_rgba(0,191,165,0.65)]'
                    : 'bg-transparent border-white/20'
                }`} />
              </div>
            ))}
          </div>
        </div>

        {/* Mobile dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-30 xl:hidden">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-[400ms] ${
              i === active ? 'w-7 bg-brand-teal' : 'w-1.5 bg-white/20'
            }`} />
          ))}
        </div>
      </div>
    </section>
  );
}
