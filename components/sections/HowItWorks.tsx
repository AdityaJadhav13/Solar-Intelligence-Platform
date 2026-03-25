'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

/* ─── Step data ──────────────────────────────────────────────────── */
const STEPS = [
  {
    id: 'generate',
    num: '01',
    title: 'Generate',
    sub: 'Sunlight → Power',
    body: '6 independent solar panels capture sunlight. Each panel operates as a standalone energy source, feeding into the intelligent monitoring network.',
    photo: '/photos/panels/panels-sunlight.jpg',
    phClass: 'ph-panels',
    alt: '6 solar panels in sunlight',
    side: 'left' as const,
    extra: 'data-cards',
  },
  {
    id: 'detect',
    num: '02',
    title: 'Detect',
    sub: 'INA219 Sensors',
    body: 'INA219 sensors continuously monitor voltage and current at every panel. The moment output drops, the system knows exactly which panel is underperforming and why.',
    photo: '/photos/hardware/ina219-sensor.jpg',
    phClass: 'ph-ina219',
    alt: 'INA219 current sensor',
    side: 'right' as const,
    extra: 'sensor-cards',
  },
  {
    id: 'process',
    num: '03',
    title: 'Process',
    sub: 'ESP32 — The Brain',
    body: 'The ESP32 microcontroller processes all sensor data in real-time. Optimization algorithms calculate the ideal array configuration to maximize total power output.',
    photo: '/photos/hardware/esp32-closeup.jpg',
    phClass: 'ph-esp32',
    alt: 'ESP32 microcontroller',
    side: 'left' as const,
    extra: 'data-flow',
  },
  {
    id: 'reconfigure',
    num: '04',
    title: 'Reconfigure',
    sub: '16-Ch Relay Matrix',
    body: 'The relay matrix instantly rewires the array. Shaded panels are bypassed. Healthy panels are reconfigured into the optimal topology — series, parallel, or hybrid.',
    photo: '/photos/hardware/relay-matrix.jpg',
    phClass: 'ph-relay',
    alt: '16-channel relay matrix',
    side: 'right' as const,
    extra: 'topology',
  },
  {
    id: 'deliver',
    num: '05',
    title: 'Deliver',
    sub: 'Maximum Output',
    body: "Maximum power output is maintained regardless of shading conditions. The dashboard provides complete visibility into every panel's performance, topology changes, and efficiency gains.",
    photo: '/photos/hardware/full-circuit.jpg',
    phClass: 'ph-full',
    alt: 'Full circuit — complete system',
    side: 'left' as const,
    extra: 'efficiency',
  },
];

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */
export default function HowItWorks() {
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

  return (
    <section id="how" ref={outerRef} style={{ height: `${STEPS.length * 120 + 40}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-brand-darker" style={{ contain: 'paint' }}>

        {STEPS.map((step, i) => (
          <StepSlide key={step.id} step={step} active={active === i} />
        ))}

        {/* ── Right-side vertical progress indicator ── */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-0 z-30 hidden md:flex">
          <div className="relative flex flex-col items-center gap-0">
            <div className="absolute top-0 bottom-0 w-px bg-white/10" />
            <div className="absolute top-0 w-px bg-brand-teal transition-all duration-500"
                 style={{ height: `${(active / (STEPS.length - 1)) * 100}%` }} />
            {STEPS.map((s, i) => (
              <div key={s.id} className="relative flex items-center gap-3 py-3">
                <div className={`w-2 h-2 rounded-full border transition-all duration-300 z-10 ${
                  i <= active
                    ? 'bg-brand-teal border-brand-teal shadow-[0_0_8px_rgba(0,191,165,0.6)]'
                    : 'bg-transparent border-white/25'
                }`} />
              </div>
            ))}
          </div>
        </div>

        {/* ── Mobile dots ── */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 z-30 md:hidden">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-[400ms] ${
              i === active ? 'w-6 bg-brand-teal' : 'w-1.5 bg-white/25'
            }`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Individual step slide ─────────────────────────────────────── */
function StepSlide({ step, active }: { step: typeof STEPS[0]; active: boolean }) {
  const isLeft = step.side === 'left';
  return (
    <div
      className="absolute inset-0 transition-all duration-700"
      style={{
        opacity:       active ? 1 : 0,
        transform:     active ? 'translateX(0)' : isLeft ? 'translateX(-28px)' : 'translateX(28px)',
        pointerEvents: active ? 'auto' : 'none',
        willChange:    'opacity, transform',
      }}
    >
      <div className="h-full grid md:grid-cols-2" style={{ direction: isLeft ? 'ltr' : 'rtl' }}>

        {/* Photo / visual side */}
        <div className="relative overflow-hidden" style={{ direction: 'ltr' }}>
          <div className={`ph ${step.phClass}`} />
          <Image src={step.photo} alt={step.alt} fill className="object-cover"
                 onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
          <div className="ph-label">[{step.alt}]</div>

          {step.extra === 'data-cards'   && <DataCardOverlay   active={active} />}
          {step.extra === 'sensor-cards' && <SensorCardOverlay active={active} />}
          {step.extra === 'data-flow'    && <DataFlowOverlay   active={active} />}
          {step.extra === 'efficiency'   && <EfficiencyOverlay active={active} />}
        </div>

        {/* Text side */}
        <div className="flex flex-col justify-center px-10 py-16 bg-brand-dark" style={{ direction: 'ltr' }}>
          <div className="font-syne font-extrabold text-white/[0.04] select-none pointer-events-none leading-none mb-2"
               style={{ fontSize: 'clamp(6rem, 14vw, 11rem)' }}>
            {step.num}
          </div>
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-brand-teal mb-2 -mt-4">{step.sub}</p>
          <h2 className="font-syne font-bold leading-tight mb-5" style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}>
            {step.title}
          </h2>
          <p className="text-white/[0.55] leading-relaxed max-w-sm" style={{ fontSize: '1.0625rem' }}>{step.body}</p>

          {step.extra === 'topology' && <TopologyDiagram active={active} />}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   OVERLAY 1 — Panel array live data (Step 1: Generate)
══════════════════════════════════════════════════════════════════ */
const PANEL_DATA = [
  { id: 'P1', v: 18.5, i: 2.1, ok: true  },
  { id: 'P2', v: 18.3, i: 2.0, ok: true  },
  { id: 'P3', v: 6.2,  i: 0.8, ok: false },
  { id: 'P4', v: 18.6, i: 2.1, ok: true  },
  { id: 'P5', v: 18.4, i: 2.0, ok: true  },
  { id: 'P6', v: 18.5, i: 2.1, ok: true  },
];

function DataCardOverlay({ active }: { active: boolean }) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!active) { setTick(0); return; }
    const id = setInterval(() => setTick(t => t + 1), 1800);
    return () => clearInterval(id);
  }, [active]);

  const totalW = (87.2 + Math.sin(tick * 0.73) * 1.4).toFixed(1);

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end"
         style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.93) 0%, rgba(0,0,0,0.5) 50%, transparent 100%)' }}>
      <div className="p-3 flex flex-col gap-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <span className="text-[0.55rem] font-mono tracking-[0.16em] text-white/[0.35] uppercase">Array Monitor</span>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" style={{ animation: 'blink 1.2s ease-in-out infinite' }} />
            <span className="text-[0.55rem] font-mono text-brand-teal font-semibold">LIVE · 10 Hz</span>
          </div>
        </div>

        {/* 3×2 panel grid */}
        <div className="grid grid-cols-3 gap-1.5">
          {PANEL_DATA.map((p) => {
            const v = (p.v + Math.sin(tick * 0.73 + p.v) * 0.09).toFixed(2);
            const w = (parseFloat(v) * p.i).toFixed(1);
            const pct = Math.min(100, parseFloat(w) / 40 * 100);
            return (
              <div key={p.id} className="rounded-xl p-2 flex flex-col gap-1.5"
                   style={{
                     background: p.ok ? 'rgba(0,191,165,0.07)' : 'rgba(229,57,53,0.1)',
                     border: `1px solid ${p.ok ? 'rgba(0,191,165,0.28)' : 'rgba(229,57,53,0.45)'}`,
                     boxShadow: p.ok ? 'none' : '0 0 10px rgba(229,57,53,0.12)',
                   }}>
                {/* Mini cell rows */}
                <div className="grid grid-cols-3 gap-[2px]">
                  {Array.from({ length: 6 }, (_, k) => (
                    <div key={k} className="h-[4px] rounded-[1px]"
                         style={{ background: p.ok ? `rgba(0,191,165,${0.2 + k * 0.06})` : 'rgba(229,57,53,0.22)' }} />
                  ))}
                </div>
                {/* ID + fault */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[0.6rem] font-extrabold"
                        style={{ color: p.ok ? '#00BFA5' : '#EF5350' }}>{p.id}</span>
                  {!p.ok && (
                    <span className="text-[0.45rem] font-mono text-brand-red font-bold"
                          style={{ animation: 'blink 0.9s ease-in-out infinite' }}>⚠ FAULT</span>
                  )}
                </div>
                {/* Voltage */}
                <span className="font-mono text-[0.65rem] font-bold tabular-nums"
                      style={{ color: p.ok ? '#F7C948' : '#EF5350' }}>{v}V</span>
                {/* Power bar */}
                <div className="h-[3px] rounded-full bg-white/[0.08] overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-[1800ms]"
                       style={{
                         width: `${pct}%`,
                         background: p.ok ? 'linear-gradient(90deg,#00BFA5,#F7C948)' : '#E53935',
                       }} />
                </div>
                <span className="font-mono text-[0.5rem] text-white/[0.35] tabular-nums">{w} W</span>
              </div>
            );
          })}
        </div>

        {/* Footer — totals */}
        <div className="flex items-center justify-between px-2 pt-1 border-t border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-[0.45rem] font-mono text-white/[0.25] uppercase tracking-wider">Total Output</p>
              <p className="font-mono font-bold text-[0.72rem] text-brand-gold tabular-nums">{totalW} W</p>
            </div>
            <div>
              <p className="text-[0.45rem] font-mono text-white/[0.25] uppercase tracking-wider">Efficiency</p>
              <p className="font-mono font-bold text-[0.72rem] text-brand-teal tabular-nums">
                {(parseFloat(totalW) / 108 * 100).toFixed(1)}%
              </p>
            </div>
          </div>
          <div className="px-2 py-1 rounded-lg border border-brand-gold/[0.28] bg-brand-gold/[0.08]">
            <span className="text-[0.5rem] font-mono text-brand-gold font-bold">HYBRID MODE</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   OVERLAY 2 — I²C sensor scanner (Step 2: Detect)
══════════════════════════════════════════════════════════════════ */
const I2C_SENSORS = [
  { addr: '0x40', label: 'P1', v: 18.52, i: '2.11A', ok: true  },
  { addr: '0x41', label: 'P2', v: 18.31, i: '2.02A', ok: true  },
  { addr: '0x42', label: 'P3', v: 0.80,  i: '0.08A', ok: false },
  { addr: '0x43', label: 'P4', v: 18.63, i: '2.13A', ok: true  },
  { addr: '0x44', label: 'P5', v: 18.42, i: '2.01A', ok: true  },
  { addr: '0x45', label: 'P6', v: 18.51, i: '2.12A', ok: true  },
];

function SensorCardOverlay({ active }: { active: boolean }) {
  const [scan, setScan]       = useState(0);
  const [packets, setPackets] = useState(0);
  const [alertVis, setAlertVis] = useState(false);

  useEffect(() => {
    if (!active) { setScan(0); setPackets(0); setAlertVis(false); return; }
    const s = setInterval(() => setScan(v => (v + 1) % 6), 550);
    const p = setInterval(() => setPackets(v => v + 1), 90);
    const a = setTimeout(() => setAlertVis(true), 1200);
    return () => { clearInterval(s); clearInterval(p); clearTimeout(a); };
  }, [active]);

  return (
    <div className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-end p-3 gap-2"
         style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 55%, transparent 100%)' }}>

      {/* I²C scanner card */}
      <div className="rounded-xl border border-white/[0.09] bg-black/[0.72] backdrop-blur-sm p-3 flex flex-col gap-2">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-teal" style={{ animation: 'blink 0.8s ease-in-out infinite' }} />
            <p className="text-[0.6rem] font-mono font-bold text-brand-teal uppercase tracking-wider">I²C Bus · TCA9548A</p>
          </div>
          <span className="text-[0.5rem] font-mono text-white/[0.25] bg-white/[0.04] px-2 py-0.5 rounded-full border border-white/[0.06]">
            {packets.toLocaleString()} pkts
          </span>
        </div>

        {/* Channel sweep strip */}
        <div className="grid grid-cols-6 gap-1">
          {I2C_SENSORS.map((s, i) => (
            <div key={i} className="flex flex-col items-center gap-[3px]">
              <div className="w-full h-[20px] rounded-lg flex items-center justify-center text-[0.44rem] font-mono font-bold transition-all duration-[200ms]"
                   style={{
                     background: scan === i ? 'rgba(0,191,165,0.22)' : s.ok ? 'rgba(255,255,255,0.03)' : 'rgba(229,57,53,0.08)',
                     border: `1px solid ${scan === i ? 'rgba(0,191,165,0.6)' : s.ok ? 'rgba(255,255,255,0.07)' : 'rgba(229,57,53,0.35)'}`,
                     color: scan === i ? '#00BFA5' : s.ok ? 'rgba(255,255,255,0.25)' : '#EF5350',
                     boxShadow: scan === i ? '0 0 10px rgba(0,191,165,0.3)' : 'none',
                   }}>
                Ch{i}
              </div>
              <span className="text-[0.4rem] font-mono text-white/[0.18]">{s.addr}</span>
            </div>
          ))}
        </div>

        {/* Voltage bars with threshold */}
        <div className="flex flex-col gap-1">
          {I2C_SENSORS.map((s, i) => {
            const pct = Math.min(100, (s.v / 20) * 100);
            return (
              <div key={i} className="flex items-center gap-2">
                <span className="font-mono text-[0.5rem] font-bold w-4 shrink-0"
                      style={{ color: s.ok ? '#00BFA5' : '#EF5350' }}>{s.label}</span>
                <div className="flex-1 h-[5px] rounded-full bg-white/[0.05] relative overflow-visible">
                  {/* 2V threshold marker */}
                  <div className="absolute top-1/2 -translate-y-1/2 w-px h-[10px] bg-white/[0.28] z-10"
                       style={{ left: `${(2 / 20) * 100}%` }} />
                  <div className="h-full rounded-full transition-all duration-[1500ms] ease-out"
                       style={{
                         width: `${pct}%`,
                         background: s.ok ? 'linear-gradient(90deg,#00BFA5,#F7C948)' : '#E53935',
                       }} />
                </div>
                <span className="font-mono text-[0.5rem] tabular-nums w-12 text-right shrink-0"
                      style={{ color: s.ok ? '#00BFA5' : '#EF5350' }}>
                  {s.v.toFixed(2)}V
                </span>
              </div>
            );
          })}
          <p className="text-[0.42rem] font-mono text-white/[0.2] pl-6">2.0 V threshold</p>
        </div>
      </div>

      {/* Fault alert */}
      <div className="rounded-xl border border-brand-red/[0.45] bg-brand-red/[0.09] px-3 py-2 flex items-center gap-3"
           style={{
             opacity: alertVis ? 1 : 0,
             transform: alertVis ? 'none' : 'translateY(8px)',
             transition: 'opacity 0.4s ease, transform 0.4s ease',
             boxShadow: '0 0 16px rgba(229,57,53,0.15)',
           }}>
        <span className="text-brand-red text-base" style={{ animation: 'blink 0.85s ease-in-out infinite' }}>⚠</span>
        <div className="flex-1">
          <p className="font-mono font-bold text-[0.62rem] text-brand-red">P3 FAULT — 0.80 V · below 2.0 V threshold</p>
          <p className="font-mono text-[0.5rem] text-white/[0.35] mt-0.5">Ch2 · 0x42 · decision engine triggered</p>
        </div>
        <span className="text-[0.5rem] font-mono font-bold text-brand-red bg-brand-red/[0.15] px-2 py-1 rounded-lg border border-brand-red/[0.3]">
          FAULT
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   OVERLAY 3 — ESP32 data flow (Step 3: Process)
══════════════════════════════════════════════════════════════════ */
function DataFlowOverlay({ active }: { active: boolean }) {
  const [processed, setProcessed] = useState(0);
  const [latency, setLatency]     = useState(42);
  const [cpu, setCpu]             = useState(18);
  const [decision, setDecision]   = useState('');

  useEffect(() => {
    if (!active) { setProcessed(0); setLatency(42); setCpu(18); setDecision(''); return; }
    const id = setInterval(() => {
      setProcessed(v => v + 6);
      setLatency(38 + Math.round(Math.random() * 11));
      setCpu(16 + Math.round(Math.random() * 8));
    }, 500);
    const t = setTimeout(() => setDecision('BYPASS P3 · HYBRID'), 1800);
    return () => { clearInterval(id); clearTimeout(t); };
  }, [active]);

  return (
    <div className="absolute inset-0 z-10 pointer-events-none">
      {/* Radial spoke diagram */}
      <div className="absolute inset-0 flex items-center justify-center" style={{ paddingBottom: '4rem' }}>
        <svg viewBox="0 0 300 300" width="65%" height="65%" overflow="visible">
          {/* ESP32 chip body */}
          <rect x="105" y="105" width="90" height="90" rx="10"
            fill="rgba(0,191,165,0.08)" stroke="#00BFA5" strokeWidth="1.8" />
          {/* Chip trace lines */}
          {[126,138,150,162,174].map((y, i) => (
            <line key={i} x1="115" y1={y} x2="185" y2={y}
              stroke="#00BFA5" strokeWidth="0.5" opacity={0.15 - i * 0.02} />
          ))}
          <text x="150" y="147" textAnchor="middle" fontSize="10"
                fill="#00BFA5" fontFamily="monospace" fontWeight="bold">ESP32</text>
          <text x="150" y="160" textAnchor="middle" fontSize="6"
                fill="rgba(0,191,165,0.5)" fontFamily="monospace">240MHz · dual-core</text>
          <text x="150" y="172" textAnchor="middle" fontSize="5.5"
                fill="rgba(247,201,72,0.55)" fontFamily="monospace">CPU {cpu}%</text>

          {/* 6 sensor spokes */}
          {[0, 60, 120, 180, 240, 300].map((angle, i) => {
            const rad = (angle * Math.PI) / 180;
            const x2  = 150 + Math.cos(rad) * 115;
            const y2  = 150 + Math.sin(rad) * 115;
            const isFault = i === 2;
            return (
              <g key={i}>
                <line x1="150" y1="150" x2={x2} y2={y2}
                  stroke={isFault ? '#EF5350' : '#00BFA5'}
                  strokeWidth={isFault ? 1.4 : 1}
                  strokeDasharray={isFault ? '5 3' : '6 4'}
                  opacity={isFault ? 0.85 : 0.45}
                  style={{
                    animation: `dashMove ${isFault ? '0.7s' : '1.5s'} linear infinite`,
                    animationDelay: `${i * 0.15}s`,
                  }} />
                <circle cx={x2} cy={y2} r="8"
                  fill={isFault ? 'rgba(229,57,53,0.18)' : 'rgba(0,191,165,0.12)'}
                  stroke={isFault ? '#EF5350' : '#00BFA5'} strokeWidth="1.2"
                  style={{ filter: isFault ? 'drop-shadow(0 0 5px rgba(229,57,53,0.5))' : 'none' }} />
                <text x={x2} y={y2 + 4} textAnchor="middle" fontSize="7"
                      fill={isFault ? '#EF5350' : 'rgba(0,191,165,0.9)'}
                      fontFamily="monospace" fontWeight="bold">
                  P{i + 1}
                </text>
              </g>
            );
          })}

          {/* Output spoke to relays */}
          <line x1="150" y1="195" x2="150" y2="268"
            stroke="#F7C948" strokeWidth="1.8" strokeDasharray="7 4"
            style={{ animation: 'dashMove 1.0s linear infinite' }} />
          <rect x="116" y="268" width="68" height="24" rx="5"
            fill="rgba(247,201,72,0.1)" stroke="#F7C948" strokeWidth="1.2" />
          <text x="150" y="283" textAnchor="middle" fontSize="8"
                fill="#F7C948" fontFamily="monospace" fontWeight="bold">RELAYS</text>
        </svg>
      </div>

      {/* Stats badges */}
      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
        <div className="px-3 py-2 rounded-xl border border-brand-teal/[0.22] bg-black/[0.72] backdrop-blur-sm flex flex-col gap-0.5">
          <span className="text-[0.48rem] font-mono text-white/[0.28] uppercase tracking-wider">Samples processed</span>
          <span className="text-[0.75rem] font-mono font-bold text-brand-teal tabular-nums">{processed.toLocaleString()}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="px-2.5 py-1.5 rounded-xl border border-brand-gold/[0.22] bg-black/[0.72] backdrop-blur-sm flex items-center gap-2">
            <span className="text-[0.48rem] font-mono text-white/[0.28] uppercase">Loop</span>
            <span className="text-[0.65rem] font-mono font-bold text-brand-gold tabular-nums">{latency} ms</span>
          </div>
          {decision && (
            <div className="px-2.5 py-1.5 rounded-xl border border-brand-teal/[0.28] bg-brand-teal/[0.08] backdrop-blur-sm"
                 style={{ animation: 'fadeUp 0.5s ease both' }}>
              <span className="text-[0.5rem] font-mono font-bold text-brand-teal">→ {decision}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   OVERLAY 4 — Power delivery & efficiency (Step 5: Deliver)
   Data matches the screenshot: +18%, 72%→88%, condition table
══════════════════════════════════════════════════════════════════ */
function EfficiencyOverlay({ active }: { active: boolean }) {
  const [gain, setGain]     = useState(0);
  const [barL, setBarL]     = useState(0);
  const [barR, setBarR]     = useState(0);
  const [showTable, setShowTable] = useState(false);
  const [showPills, setShowPills] = useState(false);

  useEffect(() => {
    if (!active) { setGain(0); setBarL(0); setBarR(0); setShowTable(false); setShowPills(false); return; }
    let raf = 0;
    const DURATION = 1800;
    const t0 = setTimeout(() => {
      const start = performance.now();
      const run = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION);
        const e = 1 - Math.pow(1 - t, 3);
        setGain(Math.floor(18 * e));
        setBarL(72 * e);
        setBarR(88 * e);
        if (t < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, 300);
    const t1 = setTimeout(() => setShowTable(true), 1800);
    const t2 = setTimeout(() => setShowPills(true),  2400);
    return () => { clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); cancelAnimationFrame(raf); };
  }, [active]);

  const conditions = [
    { label: 'Normal Operation',   eff: 97, color: '#00BFA5' },
    { label: 'Partial Shading',    eff: 73, color: '#E53935' },
    { label: 'After Optimisation', eff: 88, color: '#F7C948' },
  ];

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end"
         style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.55) 50%, transparent 100%)' }}>
      <div className="p-3 flex flex-col gap-2.5">

        {/* Big +18% counter */}
        <div className="flex justify-center">
          <div className="px-8 py-3 rounded-2xl border-2 text-center"
               style={{
                 borderColor: 'rgba(247,201,72,0.5)',
                 background: 'rgba(247,201,72,0.08)',
                 boxShadow: '0 0 32px rgba(247,201,72,0.2)',
               }}>
            <p className="font-syne font-extrabold tabular-nums leading-none"
               style={{
                 fontSize: 'clamp(2.2rem,5vw,3rem)',
                 backgroundImage: 'linear-gradient(135deg,#F7C948,#F7C948cc)',
                 WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
               }}>
              +{gain}%
            </p>
            <p className="font-mono text-[0.52rem] text-brand-gold/60 uppercase tracking-[0.18em] mt-1">
              Efficiency Recovered
            </p>
          </div>
        </div>

        {/* Before / After bars */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-brand-red/[0.32] bg-brand-red/[0.07] p-2.5 flex flex-col gap-1.5">
            <p className="text-[0.52rem] font-mono text-brand-red/70 uppercase tracking-wider">Before</p>
            <p className="font-mono font-bold text-[0.72rem] text-brand-red">Shaded · No Opt.</p>
            <div className="h-[6px] rounded-full bg-white/[0.05] overflow-hidden">
              <div className="h-full rounded-full bg-brand-red transition-all duration-[1800ms] ease-out"
                   style={{ width: `${barL}%` }} />
            </div>
            <p className="font-mono font-extrabold text-[0.9rem] text-brand-red tabular-nums">{barL.toFixed(0)}%</p>
          </div>
          <div className="rounded-xl border border-brand-teal/[0.32] bg-brand-teal/[0.07] p-2.5 flex flex-col gap-1.5">
            <p className="text-[0.52rem] font-mono text-brand-teal/70 uppercase tracking-wider">After</p>
            <p className="font-mono font-bold text-[0.72rem] text-brand-teal">Optimised · Bypass</p>
            <div className="h-[6px] rounded-full bg-white/[0.05] overflow-hidden">
              <div className="h-full rounded-full transition-all duration-[1800ms] ease-out"
                   style={{ width: `${barR}%`, background: 'linear-gradient(90deg,#00BFA5,#F7C948)' }} />
            </div>
            <p className="font-mono font-extrabold text-[0.9rem] text-brand-teal tabular-nums">{barR.toFixed(0)}%</p>
          </div>
        </div>

        {/* Condition table */}
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
             style={{ opacity: showTable ? 1 : 0, transition: 'opacity 0.45s ease' }}>
          <div className="grid grid-cols-3 text-[0.44rem] font-mono text-white/[0.28] uppercase tracking-wider px-3 py-1.5 border-b border-white/[0.05]">
            <span>Condition</span><span className="text-center">Output</span><span className="text-right">Efficiency</span>
          </div>
          {conditions.map((c) => (
            <div key={c.label} className="grid grid-cols-3 items-center px-3 py-2 border-b border-white/[0.03] last:border-0">
              <span className="text-[0.5rem] font-mono text-white/[0.45]">{c.label}</span>
              <div className="flex justify-center">
                <div className="h-[4px] w-14 rounded-full bg-white/[0.06] overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${c.eff}%`, background: c.color, opacity: 0.85 }} />
                </div>
              </div>
              <span className="font-mono font-bold text-[0.55rem] text-right" style={{ color: c.color }}>~{c.eff}%</span>
            </div>
          ))}
        </div>

        {/* Benefit pills */}
        <div className="flex flex-wrap gap-1.5 justify-center"
             style={{ opacity: showPills ? 1 : 0, transition: 'opacity 0.45s ease' }}>
          {['Zero mismatch losses', 'Shading handled', 'Smart energy infra'].map(b => (
            <div key={b} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-brand-teal/[0.22] bg-brand-teal/[0.06]">
              <span className="text-brand-teal text-[0.65rem] font-bold">✓</span>
              <span className="font-mono text-[0.5rem] text-white/[0.45]">{b}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   TOPOLOGY DIAGRAM (Step 4 — Reconfigure) — embedded in text side
══════════════════════════════════════════════════════════════════ */
function TopologyDiagram({ active }: { active: boolean }) {
  const [phase, setPhase] = useState(0); // 0=series, 1=fault detected, 2=hybrid

  useEffect(() => {
    if (!active) { setPhase(0); return; }
    const t1 = setTimeout(() => setPhase(1), 700);
    const t2 = setTimeout(() => setPhase(2), 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  return (
    <div className="mt-8 p-4 rounded-2xl border border-white/[0.06] bg-white/[0.02]">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-[0.6rem] font-semibold tracking-[0.12em] uppercase text-brand-teal">Topology Engine</p>
        <span className="text-[0.54rem] font-mono px-2.5 py-0.5 rounded-full transition-all duration-500"
              style={{
                background: phase === 2 ? 'rgba(0,191,165,0.12)' : phase === 1 ? 'rgba(229,57,53,0.12)' : 'rgba(255,255,255,0.05)',
                color:      phase === 2 ? '#00BFA5' : phase === 1 ? '#EF5350' : 'rgba(255,255,255,0.3)',
                border:     `1px solid ${phase === 2 ? 'rgba(0,191,165,0.3)' : phase === 1 ? 'rgba(229,57,53,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}>
          {phase === 0 ? 'SERIES' : phase === 1 ? 'FAULT DETECTED' : 'HYBRID ACTIVE ✓'}
        </span>
      </div>

      <svg viewBox="0 0 320 114" width="100%" className="overflow-visible">
        {/* Panel boxes with mini cell grids */}
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const x     = 8 + i * 52;
          const fault = i === 2;
          const dim   = fault && phase > 0;
          return (
            <g key={i} style={{ transition: 'opacity 0.65s', opacity: dim ? 0.2 : 1 }}>
              <rect x={x} y="34" width="38" height="24" rx="3"
                fill={fault ? 'rgba(229,57,53,0.15)' : 'rgba(0,191,165,0.1)'}
                stroke={fault ? '#E53935' : '#00BFA5'}
                strokeWidth={fault && phase > 0 ? 1.5 : 0.8} />
              {/* 3 mini cells */}
              {[0, 1, 2].map(c => (
                <rect key={c} x={x + 4 + c * 11} y={37} width={9} height={18} rx={0.5}
                  fill={fault ? 'rgba(80,15,15,0.5)' : 'rgba(0,50,30,0.5)'}
                  stroke="rgba(0,0,0,0.5)" strokeWidth={0.3} />
              ))}
              <text x={x + 19} y="72" textAnchor="middle" fontSize="7"
                    fill={fault ? '#E53935' : 'rgba(0,191,165,0.65)'} fontFamily="'SF Mono',monospace">
                P{i + 1}
              </text>
            </g>
          );
        })}

        {/* Series wires */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i}
            x1={46 + i * 52} y1="46"
            x2={60 + i * 52} y2="46"
            stroke={i === 1 && phase > 0 ? 'rgba(229,57,53,0.18)' : 'rgba(0,191,165,0.22)'}
            strokeWidth="1.5" style={{ transition: 'stroke 0.6s' }} />
        ))}

        {/* Bypass arc */}
        {phase > 0 && (
          <g>
            <path d="M 100 58 Q 124 98 164 58" fill="none"
              stroke="#F7C948" strokeWidth="1.5" strokeDasharray="5 3"
              style={{ animation: phase === 2 ? 'dashMove 1.2s linear infinite' : 'none' }} />
            <text x="124" y="110" textAnchor="middle" fontSize="6.5"
                  fill="#F7C948" fontFamily="'SF Mono',monospace">
              {phase === 1 ? 'bypassing…' : 'P3 bypassed ✓'}
            </text>
          </g>
        )}

        {/* Relay activation dots */}
        {phase === 2 && [0, 1, 3, 4, 5].map(i => (
          <circle key={i} cx={8 + i * 52 + 19} cy={33} r={2.5}
            fill="rgba(0,191,165,0.7)"
            style={{ filter: 'drop-shadow(0 0 4px rgba(0,191,165,0.6))' }} />
        ))}

        {/* Mode label */}
        <text x="160" y="16" textAnchor="middle" fontSize="7.5"
              fill="rgba(255,255,255,0.2)" fontFamily="'SF Mono',monospace">
          {phase === 0 ? 'SERIES — suboptimal' : phase === 1 ? 'RECONFIGURING…' : 'HYBRID — optimal ✓'}
        </text>
      </svg>
    </div>
  );
}
