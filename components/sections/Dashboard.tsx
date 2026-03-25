'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

/* ── Dashboard screenshot gallery ── */
const SCREENSHOTS = [
  {
    src: '/photos/dashboard/dashboard-screenshot.jpg',
    label: 'System Overview',
    desc: 'Full panel array · topology state',
  },
  {
    src: '/photos/dashboard/dashboard-screenshot1.jpg',
    label: 'Voltage Readings',
    desc: 'Per-panel live voltage · INA219',
  },
  {
    src: '/photos/dashboard/dashboard-screenshot2.jpg',
    label: 'Power Output',
    desc: 'Real-time wattage · efficiency',
  },
  {
    src: '/photos/dashboard/dashboard-screenshot3.jpg',
    label: 'Fault & Relay State',
    desc: 'P3 bypass active · relay matrix',
  },
];

const PANELS = [
  { id: 'P1', v: 18.5, i: 2.1, ok: true  },
  { id: 'P2', v: 18.3, i: 2.0, ok: true  },
  { id: 'P3', v: 6.2,  i: 0.8, ok: false },
  { id: 'P4', v: 18.6, i: 2.1, ok: true  },
  { id: 'P5', v: 18.4, i: 2.0, ok: true  },
  { id: 'P6', v: 18.5, i: 2.1, ok: true  },
];

/* Initial sparkline data — 20 samples */
const initSpark = () =>
  Array.from({ length: 20 }, (_, i) => 84 + Math.sin(i * 0.55) * 6 + Math.cos(i * 0.3) * 3);

/* ── Sparkline SVG component ── */
function Sparkline({ data, color = '#00BFA5' }: { data: number[]; color?: string }) {
  const W = 260; const H = 50;
  const min = Math.min(...data) - 4;
  const max = Math.max(...data) + 4;
  const toX = (i: number) => (i / (data.length - 1)) * W;
  const toY = (v: number) => H - ((v - min) / (max - min)) * H;
  const pts  = data.map((v, i) => `${toX(i).toFixed(1)},${toY(v).toFixed(1)}`).join(' ');
  const fill = `0,${H} ${pts} ${W},${H}`;
  const last = { x: toX(data.length - 1), y: toY(data[data.length - 1]) };

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none">
      <defs>
        <linearGradient id="sgFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
        <linearGradient id="sgLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <polygon points={fill} fill="url(#sgFill)" />
      <polyline points={pts} fill="none" stroke="url(#sgLine)" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx={last.x} cy={last.y} r="3" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color}88)` }} />
    </svg>
  );
}

/* ── Event log entry type ── */
type LogEntry = { ts: string; msg: string; color: string };

export default function Dashboard() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [tick, setTick]       = useState(0);
  const [spark, setSpark]     = useState<number[]>(initSpark);
  const [events, setEvents]   = useState<LogEntry[]>([
    { ts: '00:00:01', msg: 'System online — 6 panels initialised', color: '#00BFA5' },
    { ts: '00:00:03', msg: 'P3 voltage drop detected — 6.18 V',    color: '#EF5350' },
    { ts: '00:00:03', msg: 'Relay matrix reconfigured → HYBRID',    color: '#F7C948' },
  ]);
  const [elapsed, setElapsed]   = useState(3);
  const [slide, setSlide]       = useState(0);
  const [fadeIn, setFadeIn]     = useState(true);
  /* Local counter so we can track ticks without stale-closure issues */
  const localTick    = useRef(0);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.25 },
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  /* Screenshot gallery auto-advance */
  useEffect(() => {
    if (!visible) return;
    let advanceTimer: ReturnType<typeof setTimeout> | null = null;
    const id = setInterval(() => {
      setFadeIn(false);
      advanceTimer = setTimeout(() => {
        setSlide(s => (s + 1) % SCREENSHOTS.length);
        setFadeIn(true);
      }, 300);
    }, 4000);
    return () => { clearInterval(id); if (advanceTimer) clearTimeout(advanceTimer); };
  }, [visible]);

  const goToSlide = (i: number) => {
    if (i === slide) return;
    if (fadeTimerRef.current) clearTimeout(fadeTimerRef.current);
    setFadeIn(false);
    fadeTimerRef.current = setTimeout(() => { setSlide(i); setFadeIn(true); }, 250);
  };

  /* Single interval — drives all live state to avoid stale-closure bugs */
  useEffect(() => {
    if (!visible) return;
    const id = setInterval(() => {
      localTick.current += 1;
      const t = localTick.current;

      setTick(t);
      setElapsed(e => e + 2);
      setSpark(prev => {
        const next = [...prev.slice(1)];
        const last = prev[prev.length - 1];
        next.push(Math.max(78, Math.min(98, last + (Math.random() - 0.48) * 4)));
        return next;
      });

      /* Push a new log entry every 3 ticks (~6 s) */
      if (t % 3 === 0) {
        const secs = 3 + t * 2;
        const ts   = `00:${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`;
        const entry: LogEntry = (t / 3) % 2 === 0
          ? { ts, msg: 'P3 undervoltage persists — bypass active', color: '#FF6B35' }
          : { ts, msg: 'MPPT cycle complete — output 87.2 W',      color: '#00BFA5' };
        setEvents(prev => [...prev.slice(-4), entry]);
      }
    }, 2000);
    return () => clearInterval(id);
  }, [visible]);

  const liveV = (base: number, ok: boolean) =>
    ok ? (base + Math.sin(tick * 0.73) * 0.11).toFixed(1)
       : (base + Math.sin(tick * 1.31) * 0.14).toFixed(1);

  const totalW = 87.2 + Math.sin(tick * 0.73) * 1.4;

  return (
    <section id="dashboard" ref={sectionRef} className="py-24 px-6 bg-brand-darker">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-14 transition-all duration-700"
             style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(28px)' }}>
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-brand-teal mb-3">
            Live Monitoring
          </p>
          <h2 className="font-syne font-bold leading-tight mb-4"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}>
            Every panel.<br />Every second.
          </h2>
          <p className="text-white/45 max-w-xl leading-relaxed text-[0.9375rem]">
            Voltage, current, power, and topology state — visible at a glance.
            Fault alerts in real time. Nothing is missed.
          </p>
        </div>

        {/* Main grid */}
        <div className="grid md:grid-cols-2 gap-5 transition-all duration-[900ms] delay-150"
             style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(36px)' }}>

          {/* Left — screenshot gallery */}
          <div className="flex flex-col gap-3">

            {/* Main image frame */}
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] shadow-[0_40px_80px_rgba(0,0,0,0.6)]"
                 style={{ boxShadow: '0 0 0 1px rgba(0,191,165,0.08), 0 40px 80px rgba(0,0,0,0.6)' }}>

              {/* Slide counter badge */}
              <div className="absolute top-3 left-3 z-20 flex items-center gap-2 px-2.5 py-1 rounded-full
                              bg-black/[0.65] border border-white/[0.1] backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse" />
                <span className="font-mono text-[0.55rem] text-white/60 tabular-nums">
                  {slide + 1} / {SCREENSHOTS.length}
                </span>
              </div>

              {/* Nav arrows */}
              <button
                aria-label="Previous screenshot"
                onClick={() => goToSlide((slide - 1 + SCREENSHOTS.length) % SCREENSHOTS.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full
                           bg-black/50 border border-white/[0.12] flex items-center justify-center
                           text-white/60 hover:text-white hover:bg-black/70 transition-all duration-200">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button
                aria-label="Next screenshot"
                onClick={() => goToSlide((slide + 1) % SCREENSHOTS.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full
                           bg-black/50 border border-white/[0.12] flex items-center justify-center
                           text-white/60 hover:text-white hover:bg-black/70 transition-all duration-200">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path d="M5 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>

              {/* Image */}
              <div className="relative aspect-[16/9]"
                   style={{ opacity: fadeIn ? 1 : 0, transition: 'opacity 0.3s ease' }}>
                <div className="ph ph-dash" />
                <Image
                  key={SCREENSHOTS[slide].src}
                  src={SCREENSHOTS[slide].src}
                  alt={SCREENSHOTS[slide].label}
                  fill
                  className="object-cover"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>

              {/* Caption gradient bar */}
              <div className="absolute bottom-0 left-0 right-0 px-4 py-3
                              bg-gradient-to-t from-black/80 via-black/40 to-transparent
                              flex items-end justify-between z-10">
                <div>
                  <p className="font-mono font-bold text-[0.68rem] text-white/[0.85] mb-0.5">
                    {SCREENSHOTS[slide].label}
                  </p>
                  <p className="text-[0.55rem] font-mono text-white/40">
                    {SCREENSHOTS[slide].desc}
                  </p>
                </div>
                <span className="text-[0.52rem] font-mono text-white/25">
                  ESP32 WebServer · port 80
                </span>
              </div>
            </div>

            {/* Thumbnail strip */}
            <div className="grid grid-cols-4 gap-2">
              {SCREENSHOTS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => goToSlide(i)}
                  className="relative rounded-xl overflow-hidden aspect-[16/9] border-2 transition-all duration-300"
                  style={{
                    borderColor: i === slide ? 'rgba(0,191,165,0.7)' : 'rgba(255,255,255,0.06)',
                    boxShadow: i === slide ? '0 0 12px rgba(0,191,165,0.3)' : 'none',
                  }}>
                  <div className="ph ph-dash" />
                  <Image
                    src={s.src}
                    alt={s.label}
                    fill
                    className="object-cover"
                    onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                  />
                  {/* Dim overlay on inactive */}
                  <div className="absolute inset-0 transition-all duration-300"
                       style={{ background: i === slide ? 'transparent' : 'rgba(0,0,0,0.5)' }} />
                  {/* Active indicator dot */}
                  {i === slide && (
                    <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5
                                    rounded-full bg-brand-teal shadow-[0_0_6px_rgba(0,191,165,0.8)]" />
                  )}
                </button>
              ))}
            </div>

            {/* Progress bar */}
            <div className="h-[2px] rounded-full bg-white/[0.05] overflow-hidden">
              <div className="h-full rounded-full bg-brand-teal transition-none"
                   style={{
                     width: `${((slide + 1) / SCREENSHOTS.length) * 100}%`,
                     transition: 'width 4s linear',
                   }} />
            </div>
          </div>

          {/* Right — live simulation panel */}
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5 flex flex-col gap-4">

            {/* Top bar: mode + uptime */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="px-2.5 py-1 rounded-full text-[0.56rem] font-mono font-bold border"
                     style={{
                       background: 'rgba(247,201,72,0.1)',
                       borderColor: 'rgba(247,201,72,0.3)',
                       color: '#F7C948',
                     }}>
                  HYBRID MODE
                </div>
                <div className="px-2.5 py-1 rounded-full text-[0.56rem] font-mono border border-brand-red/[0.28] bg-brand-red/[0.08] text-brand-red">
                  1 FAULT
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand-teal animate-pulse" />
                <span className="text-[0.62rem] font-mono text-brand-teal">LIVE</span>
              </div>
            </div>

            {/* Panel status rows */}
            <div className="flex flex-col gap-[5px]">
              <p className="text-[0.56rem] font-mono uppercase tracking-[0.14em] text-white/[0.28] mb-0.5">Panel Status</p>
              {PANELS.map((p) => {
                const v = liveV(p.v, p.ok);
                const w = (parseFloat(v) * p.i).toFixed(1);
                const pct = Math.min(100, parseFloat(w) / 42 * 100);
                return (
                  <div key={p.id} className="flex items-center gap-2.5 px-3 py-2 rounded-xl border"
                       style={{
                         borderColor: p.ok ? 'rgba(0,191,165,0.14)' : 'rgba(229,57,53,0.3)',
                         background:  p.ok ? 'rgba(0,191,165,0.03)' : 'rgba(229,57,53,0.05)',
                       }}>
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${p.ok ? 'bg-brand-teal' : 'bg-brand-red animate-pulse'}`} />
                    <span className="font-mono text-[0.6rem] font-bold text-white/[0.55] w-5 shrink-0">{p.id}</span>
                    {/* Thin power bar */}
                    <div className="flex-1 h-[2px] rounded-full bg-white/[0.06] overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-[2000ms]"
                           style={{
                             width: `${pct}%`,
                             background: p.ok ? 'linear-gradient(90deg,#00BFA5,#F7C948)' : '#E53935',
                           }} />
                    </div>
                    <span className={`font-mono text-[0.6rem] tabular-nums w-11 text-right shrink-0 ${p.ok ? 'text-brand-teal' : 'text-brand-red'}`}>
                      {v}V
                    </span>
                    <span className="font-mono text-[0.58rem] text-white/30 tabular-nums w-9 text-right shrink-0">
                      {w}W
                    </span>
                    {!p.ok && (
                      <span className="text-[0.52rem] font-mono px-1.5 py-0.5 rounded-full
                                       bg-brand-red/[0.18] text-brand-red border border-brand-red/[0.28] font-semibold shrink-0">
                        FAULT
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Sparkline + power */}
            <div className="rounded-xl border border-white/[0.05] bg-white/[0.015] px-3 py-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[0.54rem] font-mono uppercase tracking-wider text-white/25">
                  String Power · last 40 s
                </span>
                <span className="font-mono font-bold tabular-nums text-sm"
                      style={{ color: '#F7C948' }}>
                  {totalW.toFixed(1)} W
                </span>
              </div>
              <Sparkline data={spark} color="#00BFA5" />
              <div className="flex justify-between mt-1">
                <span className="text-[0.48rem] font-mono text-white/15">−40 s</span>
                <span className="text-[0.48rem] font-mono text-white/15">now</span>
              </div>
            </div>

            {/* Summary stats */}
            <div className="grid grid-cols-3 gap-2 border-t border-white/[0.05] pt-3">
              {[
                { label: 'Total Power', value: `${totalW.toFixed(1)}W`, color: '#F7C948' },
                { label: 'Efficiency',  value: `${(totalW / 108 * 100).toFixed(1)}%`, color: '#00BFA5' },
                { label: 'Relays',      value: '5 / 16', color: 'rgba(255,255,255,0.45)' },
              ].map(s => (
                <div key={s.label} className="text-center">
                  <p className="font-mono font-bold text-[1.05rem] tabular-nums" style={{ color: s.color }}>{s.value}</p>
                  <p className="text-[0.55rem] text-white/[0.28] tracking-wide mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Event log */}
        <div className="mt-5 rounded-2xl border border-white/[0.05] bg-white/[0.01] p-4 transition-all duration-700 delay-300"
             style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(20px)' }}>
          <div className="flex items-center justify-between mb-3">
            <p className="text-[0.58rem] font-mono uppercase tracking-[0.14em] text-white/30">System Event Log</p>
            <span className="text-[0.52rem] font-mono text-white/[0.18]">uptime {elapsed}s</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {events.map((e, i) => (
              <div key={`${e.ts}-${i}`} className="flex items-baseline gap-3 px-3 py-1.5 rounded-lg bg-white/[0.018] border border-white/[0.04]">
                <span className="text-[0.52rem] font-mono text-white/20 shrink-0 tabular-nums">{e.ts}</span>
                <span className="w-px h-3 bg-white/10 shrink-0" />
                <span className="text-[0.6rem] font-mono flex-1 leading-tight" style={{ color: e.color }}>{e.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
