'use client';

import { Fragment, useEffect, useRef, useState } from 'react';

/* ─── Chapter data ───────────────────────────────────────────────── */
const CHAPTERS = [
  {
    num: '01', tag: 'Partial Shading & Mismatch Losses',
    headline: 'One shaded panel limits the entire string.',
    stat: '30–80%', statLabel: 'output drop from a single shaded panel',
    body: "In series arrays every panel carries the same current. A shaded panel drops its current — and since current can't exceed the weakest link, every panel in the string suffers. This is Mismatch Loss.",
    note: 'I_string = min(I_P1 … I_P6)',
    visual: 'shading',
  },
  {
    num: '02', tag: 'Dust Accumulation & Panel Damage',
    headline: 'Dust accumulates. Output silently drops.',
    stat: '2–5%', statLabel: 'efficiency lost per month to dust alone',
    body: 'Dust, debris, and slow panel degradation bleed efficiency for weeks before anyone notices. Without continuous monitoring, these losses compound invisibly — draining revenue every hour.',
    note: 'No monitoring = invisible, compounding loss',
    visual: 'dust',
  },
  {
    num: '03', tag: 'Fault Detection & Maintenance Difficulty',
    headline: 'Faults are invisible without sensing.',
    stat: 'Days', statLabel: 'average time to detect a panel fault manually',
    body: 'A cracked or underperforming panel looks identical to a healthy one from the outside. Manual inspection is slow, unreliable, and misses intermittent faults completely — especially at scale.',
    note: 'Manual inspection fails at any meaningful scale',
    visual: 'fault',
  },
  {
    num: '04', tag: 'Monitoring of Large Scale Solar Farms',
    headline: 'Scale makes the problem exponentially worse.',
    stat: '1000s', statLabel: 'panels in a MW-scale solar farm',
    body: 'As installations grow, complexity explodes. A single faulty panel in a field of thousands quietly drags down entire strings — and without panel-level sensing, it stays hidden indefinitely.',
    note: 'MW farms → thousands of unmonitored failure points',
    visual: 'scale',
  },
  {
    num: '05', tag: 'High Cost & Limitations of SCADA Systems',
    headline: 'Monitoring only. No control. ₹1 Crore+.',
    stat: '₹1 Cr+', statLabel: 'SCADA installation cost in India',
    body: 'SCADA shows you the problem — but cannot fix it. It monitors at string level, not panel level. It has no auto-reconfiguration. Needs PLCs, RTUs, industrial wiring, and skilled professionals. And at ₹1 crore+, 90% of Indian solar installations simply cannot afford it.',
    note: 'Cost barrier = most solar has zero panel-level monitoring',
    visual: 'cost',
  },
];

/* ─── Stable dust particle data (generated once) ───────────────── */
const DUST = Array.from({ length: 26 }, (_, i) => ({
  left:     `${3  + (i * 43)  % 94}%`,
  delay:    `${((i * 0.31) % 3.8).toFixed(2)}s`,
  duration: `${(2.0 + (i * 0.57) % 2.8).toFixed(2)}s`,
  size:     `${(1.0 + (i * 0.22) % 2.2).toFixed(1)}px`,
  opacity:  +(0.15 + (i * 0.035) % 0.55).toFixed(2),
}));

/* ═══════════════════════════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════════════════════════ */
export default function ProblemStatement() {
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
        setActive(Math.min(CHAPTERS.length - 1, Math.floor(p * CHAPTERS.length)));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(rafId); };
  }, []);

  return (
    <section id="problem" ref={outerRef} style={{ height: `${CHAPTERS.length * 130 + 60}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden bg-black" style={{ contain: 'paint' }}>

        {CHAPTERS.map((ch, i) => (
          <ChapterSlide key={ch.num} chapter={ch} active={active === i} index={i} />
        ))}

        {/* Right progress tracker */}
        <div className="absolute right-5 top-1/2 -translate-y-1/2 flex flex-col gap-[14px] z-40 hidden md:flex">
          {CHAPTERS.map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className={`text-[0.58rem] font-mono font-bold tracking-widest transition-colors duration-300 ${
                i <= active ? 'text-brand-teal' : 'text-white/15'
              }`}>{CHAPTERS[i].num}</span>
              <div className={`h-[2px] rounded-full transition-all duration-500 ${
                i === active ? 'w-8 bg-brand-teal shadow-[0_0_8px_rgba(0,191,165,0.7)]'
                : i < active ? 'w-5 bg-brand-teal/30' : 'w-4 bg-white/[0.07]'
              }`} />
            </div>
          ))}
        </div>

        {/* Mobile dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-40 md:hidden">
          {CHAPTERS.map((_, i) => (
            <div key={i} className={`h-1.5 rounded-full transition-all duration-[400ms] ${
              i === active ? 'w-6 bg-brand-teal' : 'w-1.5 bg-white/20'
            }`} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Chapter slide ──────────────────────────────────────────────── */
function ChapterSlide({ chapter, active, index }: {
  chapter: typeof CHAPTERS[0]; active: boolean; index: number;
}) {
  const flip = index % 2 !== 0;
  return (
    <div
      className="absolute inset-0 transition-all duration-700"
      style={{
        opacity:       active ? 1 : 0,
        transform:     active ? 'none' : 'translateY(18px)',
        pointerEvents: active ? 'auto' : 'none',
        willChange:    'opacity, transform',
      }}
    >
      <div className="h-full flex flex-col md:grid md:grid-cols-2"
           style={{ direction: flip ? 'rtl' : 'ltr' }}>

        {/* Visual side */}
        <div className="relative flex items-center justify-center bg-[#050505] overflow-hidden
                        p-6 md:p-10 min-h-[45vh] md:min-h-0"
             style={{ direction: 'ltr' }}>
          {chapter.visual === 'shading' && <ShadingVisual active={active} />}
          {chapter.visual === 'dust'    && <DustVisual    active={active} />}
          {chapter.visual === 'fault'   && <FaultVisual   active={active} />}
          {chapter.visual === 'scale'   && <ScaleVisual   active={active} />}
          {chapter.visual === 'cost'    && <CostVisual    active={active} />}
        </div>

        {/* Text side */}
        <div className="flex flex-col justify-center px-8 md:px-14 py-10 bg-[#080808] border-l border-white/[0.03]"
             style={{ direction: 'ltr' }}>

          <div className="flex items-center gap-3 mb-4">
            <span className="font-mono text-[0.58rem] font-bold tracking-[0.22em] text-brand-teal">{chapter.num}</span>
            <span className="text-[0.58rem] font-semibold tracking-[0.1em] uppercase text-white/25 leading-tight">{chapter.tag}</span>
          </div>

          <h2 className="font-syne font-bold leading-[1.1] text-white mb-5"
              style={{ fontSize: 'clamp(1.5rem, 3vw, 2.6rem)' }}>
            {chapter.headline}
          </h2>

          <div className="mb-5 pb-5 border-b border-white/[0.05]">
            <span className="font-syne font-extrabold leading-none block mb-1"
                  style={{
                    fontSize: 'clamp(2.5rem, 5vw, 4.25rem)',
                    backgroundImage: 'linear-gradient(135deg, #FF6B35, #E53935)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  }}>
              {chapter.stat}
            </span>
            <span className="text-[0.68rem] text-white/30 uppercase tracking-widest font-mono">{chapter.statLabel}</span>
          </div>

          <p className="text-white/45 leading-relaxed text-sm md:text-[0.9375rem] max-w-md mb-7">
            {chapter.body}
          </p>

          <div className="flex items-start gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-red mt-[5px] shrink-0"
                  style={{ animation: 'blink 2s ease-in-out infinite' }} />
            <span className="text-[0.7rem] text-white/30 font-mono leading-relaxed">{chapter.note}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISUAL 1 — Shading Cascade
   Better panel cells + dashMove wire animation + voltage readouts
══════════════════════════════════════════════════════════════════ */
const PANEL_W = 46;
const PANEL_H = 60;
const SPACING = 70;

function ShadingVisual({ active }: { active: boolean }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      const reset = setTimeout(() => setProgress(0), 600);
      return () => clearTimeout(reset);
    }
    let start = 0; let raf = 0;
    const t0 = setTimeout(() => {
      const run = (now: number) => {
        if (!start) start = now;
        const t = Math.min(1, (now - start) / 2800);
        setProgress(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
        if (t < 1) raf = requestAnimationFrame(run);
      };
      raf = requestAnimationFrame(run);
    }, 500);
    return () => { clearTimeout(t0); cancelAnimationFrame(raf); };
  }, [active]);

  const power  = 108 - progress * 65;
  const pct    = (power / 108) * 100;
  // Wire dash speed: fast flow → slows as P3 shades → pauses when fully shaded
  const speed  = Math.max(0.8, 0.8 + progress * 3.2);
  const paused = progress > 0.95;

  // Per-wire colors and visibility
  const wireProps = (i: number) => {
    const isFault = i === 1 || i === 2;          // wires touching P3
    const isAfter = i >= 2;                       // wires after P3
    if (isFault && progress > 0.1) {
      const r = Math.min(1, progress * 1.8);
      return { color: `rgba(229,57,53,${r})`, opacity: 1 };
    }
    if (isAfter && progress > 0.05) {
      return { color: 'rgba(0,191,165,1)', opacity: Math.max(0.12, 1 - progress * 0.78) };
    }
    return { color: 'rgba(0,191,165,1)', opacity: Math.max(0.5, 1 - progress * 0.2) };
  };

  return (
    <div className="w-full flex flex-col items-center gap-5 max-w-[440px] mx-auto"
         style={{ willChange: 'contents' }}>

      <p className="text-[0.6rem] font-mono tracking-[0.2em] uppercase text-white/20 self-start">
        Series Configuration — Live Simulation
      </p>

      {/* ── SVG panel array ── */}
      <svg viewBox="0 0 445 118" className="w-full overflow-visible">

        {/* Wires with dashMove animation */}
        {[0,1,2,3,4].map(i => {
          const x1 = 5 + i * SPACING + PANEL_W;
          const x2 = 5 + (i + 1) * SPACING;
          const wp = wireProps(i);
          return (
            <g key={i}>
              <line x1={x1} y1={40} x2={x2} y2={40}
                stroke={wp.color} strokeWidth="2.5"
                strokeDasharray="6 4" opacity={wp.opacity}
                style={{
                  animation: `dashMove ${speed}s linear infinite`,
                  animationPlayState: paused ? 'paused' : 'running',
                  transition: 'stroke 0.7s ease, opacity 0.7s ease',
                }}
              />
              {/* Arrow */}
              <polygon
                points={`${(x1+x2)/2-3.5},37 ${(x1+x2)/2+4},40 ${(x1+x2)/2-3.5},43`}
                fill={wp.color} opacity={wp.opacity * 0.7}
                style={{ transition: 'fill 0.7s ease, opacity 0.7s ease' }}
              />
            </g>
          );
        })}

        {/* Solar panels */}
        {['P1','P2','P3','P4','P5','P6'].map((label, i) => {
          const x     = 5 + i * SPACING;
          const isP3  = i === 2;
          const shade = isP3 ? progress : 0;
          const baseGreen = '#0a3318';
          const faultRed  = `rgb(${Math.round(20 + shade*40)},${Math.round(12-shade*10)},${Math.round(12-shade*10)})`;

          return (
            <g key={label}>
              {/* Outer frame */}
              <rect x={x} y={12} width={PANEL_W} height={PANEL_H} rx={3.5}
                fill="#060606"
                stroke={isP3 && shade > 0.05 ? `rgba(229,57,53,${Math.min(1, shade*1.5)})` : '#1c5430'}
                strokeWidth={isP3 && shade > 0.1 ? 1.8 : 1}
                style={{ transition: 'all 0.6s ease' }}
              />
              {/* Inner panel bezel */}
              <rect x={x+1.5} y={13.5} width={PANEL_W-3} height={PANEL_H-3} rx={2}
                fill={isP3 ? faultRed : baseGreen}
                style={{ transition: 'fill 1.3s ease' }}
              />
              {/* Cell grid — 4 rows × 5 cols */}
              {Array.from({length:4}).map((_,row) => (
                <Fragment key={row}>
                  {Array.from({length:5}).map((_,col) => (
                    <rect key={`${row}-${col}`}
                      x={x+3+col*8.3} y={15+row*13}
                      width={7.2} height={11.5} rx={0.5}
                      fill={isP3 ? `rgba(${Math.round(30+shade*30)},${Math.round(8-shade*6)},${Math.round(8-shade*6)},1)` : '#0c3d1e'}
                      stroke={isP3 && shade > 0.2 ? 'rgba(80,15,15,0.5)' : 'rgba(0,0,0,0.6)'}
                      strokeWidth={0.3}
                      style={{ transition: 'fill 1.2s ease' }}
                    />
                  ))}
                </Fragment>
              ))}
              {/* Busbars (horizontal silver lines) */}
              {[1,2,3].map(row => (
                <line key={row}
                  x1={x+3} y1={15+row*13-0.5} x2={x+PANEL_W-3} y2={15+row*13-0.5}
                  stroke={isP3 && shade > 0.4 ? 'rgba(60,20,20,0.5)' : 'rgba(180,210,180,0.12)'}
                  strokeWidth={0.7}
                  style={{ transition: 'stroke 1s ease' }}
                />
              ))}
              {/* Busbars (vertical, 2 lines) */}
              {[1,3].map(col => (
                <line key={col}
                  x1={x+3+col*8.3+3.5} y1={15} x2={x+3+col*8.3+3.5} y2={15+4*13-1.5}
                  stroke={isP3 && shade > 0.4 ? 'rgba(60,20,20,0.4)' : 'rgba(180,210,180,0.08)'}
                  strokeWidth={0.5}
                  style={{ transition: 'stroke 1s ease' }}
                />
              ))}
              {/* Shading overlay */}
              {isP3 && shade > 0 && (
                <rect x={x} y={12} width={PANEL_W} height={PANEL_H} rx={3.5}
                  fill={`rgba(4,1,1,${shade * 0.82})`} />
              )}
              {/* Cloud above P3 */}
              {isP3 && shade > 0.15 && (
                <text x={x+PANEL_W/2} y={10} textAnchor="middle" fontSize={11}
                  style={{ opacity: Math.min(1,(shade-0.15)*2.5), filter:'drop-shadow(0 1px 3px rgba(0,0,0,0.9))' }}>
                  ☁
                </text>
              )}
              {/* Label */}
              <text x={x+PANEL_W/2} y={84} textAnchor="middle" fontSize={8}
                fontFamily="'SF Mono','Fira Code',monospace"
                fill={isP3 && shade > 0.2 ? `rgba(229,57,53,${Math.min(1,shade*1.5)})` : 'rgba(255,255,255,0.38)'}
                style={{ transition: 'fill 0.8s ease' }}>
                {label}
              </text>
              {/* Voltage readout */}
              {shade > 0.35 && (
                <text x={x+PANEL_W/2} y={95} textAnchor="middle" fontSize={6.5}
                  fontFamily="'SF Mono','Fira Code',monospace"
                  fill={isP3 ? '#EF5350' : 'rgba(0,191,165,0.55)'}
                  style={{ opacity: Math.min(1,(shade-0.35)*4), transition: 'opacity 0.5s' }}>
                  {isP3 ? '6.2V ⚠' : '18.5V'}
                </text>
              )}
              {/* Fault tag */}
              {isP3 && shade > 0.78 && (
                <g style={{ animation: 'glowPulse 1.4s ease-in-out infinite' }}>
                  <rect x={x+8} y={99} width={PANEL_W-16} height={11} rx={2}
                    fill="rgba(229,57,53,0.15)" stroke="rgba(229,57,53,0.4)" strokeWidth={0.8} />
                  <text x={x+PANEL_W/2} y={107} textAnchor="middle" fontSize={6.5}
                    fontFamily="'SF Mono','Fira Code',monospace" fill="#EF5350">
                    ⚠ FAULT
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Power meter */}
      <div className="w-full">
        <div className="flex justify-between items-end mb-2">
          <div>
            <p className="text-[0.62rem] font-mono uppercase tracking-[0.18em] text-white/[0.22]">String Output</p>
            <p className="text-[0.58rem] font-mono text-white/15 mt-0.5">
              {progress > 0.08 ? `Capacity lost: ${(100-pct).toFixed(0)}%` : 'All panels nominal'}
            </p>
          </div>
          <span className="font-syne font-extrabold leading-none transition-colors duration-500"
                style={{ fontSize:'clamp(2rem,5vw,3rem)', color: pct>65?'#00BFA5':'#EF5350', fontVariantNumeric:'tabular-nums' }}>
            {power.toFixed(0)}<span className="text-base font-normal text-white/20 ml-1">W</span>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
          <div className="h-full rounded-full transition-all duration-[2200ms] ease-in-out"
               style={{ width:`${pct}%`, background: pct>65?'linear-gradient(90deg,#00BFA5,#F7C948)':'linear-gradient(90deg,#FF6B35,#E53935)' }} />
        </div>
        <div className="flex justify-between text-[0.58rem] text-white/15 mt-1.5 font-mono">
          <span>0W</span><span>{pct.toFixed(0)}% rated</span><span>108W max</span>
        </div>
      </div>

      {/* Mismatch equation */}
      <div className="flex flex-wrap items-center gap-2 text-[0.72rem] font-mono transition-all duration-[600ms]"
           style={{ opacity:progress>0.65?1:0, transform:progress>0.65?'none':'translateY(6px)', willChange:'opacity,transform' }}>
        <span className="px-2.5 py-1 rounded-lg bg-brand-teal/10 border border-brand-teal/20 text-brand-teal">I_string</span>
        <span className="text-white/[0.18]">=</span>
        <span className="px-2.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.07] text-white/[0.38]">min(I_P1…I_P6)</span>
        <span className="text-white/[0.18]">=</span>
        <span className="px-2.5 py-1 rounded-lg bg-brand-red/10 border border-brand-red/25 text-brand-red">I_P3 ↓</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISUAL 2 — Dust Accumulation (SVG panel + particle rain)
══════════════════════════════════════════════════════════════════ */
function DustVisual({ active }: { active: boolean }) {
  const [tick, setTick]       = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!active) { setRunning(false); setTick(0); return; }
    const t = setTimeout(() => setRunning(true), 350);
    return () => clearTimeout(t);
  }, [active]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick(v => Math.min(v + 1, 6)), 1800);
    return () => clearInterval(id);
  }, [running]);

  const covered    = Math.min(92, tick * 13);
  const efficiency = Math.max(55, 95 - tick * 9);
  const dustAlpha  = covered / 280;

  return (
    <div className="w-full flex flex-col items-center gap-5 max-w-sm mx-auto">
      <p className="text-[0.6rem] font-mono tracking-[0.2em] uppercase text-white/20 self-start">
        Panel Surface — Over Time
      </p>

      {/* Panel with SVG detail + dust overlay */}
      <div className="relative w-64 h-48 rounded-2xl overflow-hidden border border-white/[0.06]">
        {/* SVG panel surface */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 256 192" preserveAspectRatio="none">
          <rect width="256" height="192" fill="#0a2e14" rx="8" />
          {/* Cell grid 4×6 */}
          {Array.from({length:4}).map((_,row)=>(
            <Fragment key={row}>
              {Array.from({length:6}).map((_,col)=>(
                <rect key={`${row}-${col}`} x={4+col*42} y={4+row*47} width={38} height={43} rx={2}
                  fill="#0c3318" stroke="#061a0c" strokeWidth={0.8} />
              ))}
            </Fragment>
          ))}
          {/* Horizontal busbars */}
          {[1,2,3].map(r=>(
            <line key={r} x1={4} y1={4+r*47-2} x2={252} y2={4+r*47-2}
              stroke="rgba(180,210,180,0.12)" strokeWidth={1.5} />
          ))}
          {/* Vertical busbars */}
          {[1,3,5].map(c=>(
            <line key={c} x1={4+c*42+19} y1={4} x2={4+c*42+19} y2={188}
              stroke="rgba(180,210,180,0.06)" strokeWidth={1} />
          ))}
        </svg>

        {/* Dust accumulation layer */}
        <div className="absolute inset-0 rounded-2xl transition-all duration-[2000ms]"
             style={{ background: `rgba(160,120,55,${dustAlpha * 1.4})`, backdropFilter: `blur(${covered/200}px)` }} />
        <div className="absolute inset-0 rounded-2xl transition-all duration-[2000ms]"
             style={{ background: `radial-gradient(ellipse at 35% 25%, rgba(190,145,70,${dustAlpha}) 0%, rgba(140,105,50,${dustAlpha*0.6}) 60%, transparent 100%)` }} />

        {/* Falling dust particles */}
        {running && DUST.map((p, i) => (
          <div key={i} className="absolute rounded-full"
               style={{
                 left: p.left, top: 0, width: p.size, height: p.size,
                 background: `rgba(200,165,90,${p.opacity})`,
                 animation: `dustFall ${p.duration} linear infinite`,
                 animationDelay: p.delay,
               }} />
        ))}

        {/* Coverage badge */}
        <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/70 backdrop-blur-md
                        text-[0.65rem] font-mono border border-white/[0.06]"
             style={{ color: covered < 40 ? '#F7C948' : '#E53935' }}>
          {covered.toFixed(0)}% covered
        </div>
      </div>

      {/* Efficiency meter */}
      <div className="w-full">
        <div className="flex justify-between items-end mb-2">
          <p className="text-[0.62rem] font-mono uppercase tracking-[0.18em] text-white/[0.22]">Panel Efficiency</p>
          <span className="font-syne font-extrabold transition-colors duration-[2000ms]"
                style={{ fontSize:'clamp(1.75rem,4vw,2.5rem)', color:efficiency>80?'#00BFA5':efficiency>70?'#F7C948':'#EF5350', fontVariantNumeric:'tabular-nums' }}>
            {efficiency.toFixed(0)}<span className="text-sm font-normal text-white/20">%</span>
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-white/[0.04] overflow-hidden">
          <div className="h-full rounded-full transition-all duration-[2000ms]"
               style={{ width:`${efficiency}%`, background:efficiency>80?'linear-gradient(90deg,#00BFA5,#F7C948)':'linear-gradient(90deg,#F7C948,#E53935)' }} />
        </div>
      </div>

      {/* Timeline */}
      <div className="flex gap-2 flex-wrap justify-center">
        {['Day 0','1 Month','3 Months','6 Months','1 Year','2 Years'].map((label, i) => (
          <span key={label} className="px-2.5 py-1 rounded-full text-[0.6rem] font-mono border transition-all duration-500"
                style={{
                  borderColor: tick >= i ? 'rgba(247,201,72,0.35)' : 'rgba(255,255,255,0.06)',
                  color:       tick >= i ? '#F7C948' : 'rgba(255,255,255,0.18)',
                  background:  tick >= i ? 'rgba(247,201,72,0.06)' : 'transparent',
                }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISUAL 3 — Fault Detection (panel grid scan + voltage reveal)
══════════════════════════════════════════════════════════════════ */
const FAULT_STATUSES = [true, true, false, true, true, true];
const PANEL_READINGS = [
  { v:'18.5V', i:'2.1A', p:'38.9W' },
  { v:'18.3V', i:'2.0A', p:'36.6W' },
  { v:'6.2V',  i:'0.8A', p:'4.9W'  },
  { v:'18.6V', i:'2.1A', p:'39.1W' },
  { v:'18.4V', i:'2.0A', p:'36.8W' },
  { v:'18.5V', i:'2.1A', p:'38.9W' },
];

function FaultVisual({ active }: { active: boolean }) {
  const [scanning, setScanning]   = useState(false);
  const [revealed, setRevealed]   = useState<boolean[]>(Array(6).fill(false));
  const [alertVisible, setAlertVisible] = useState(false);

  useEffect(() => {
    if (!active) {
      setScanning(false); setRevealed(Array(6).fill(false)); setAlertVisible(false);
      return;
    }
    const t1 = setTimeout(() => setScanning(true), 400);
    const revealTimers = [0,1,2,3,4,5].map(i =>
      setTimeout(() => setRevealed(prev => { const n=[...prev]; n[i]=true; return n; }), 800+i*270)
    );
    const t2 = setTimeout(() => setAlertVisible(true), 800+6*270+150);
    return () => { clearTimeout(t1); revealTimers.forEach(clearTimeout); clearTimeout(t2); };
  }, [active]);

  return (
    <div className="w-full flex flex-col items-center gap-5 max-w-sm mx-auto">
      <p className="text-[0.6rem] font-mono tracking-[0.2em] uppercase text-white/20 self-start">
        Panel Array — Fault Scan
      </p>

      <div className="relative w-full rounded-2xl overflow-hidden border border-white/[0.05] bg-[#040404] p-5">
        {/* Scan line */}
        {scanning && !alertVisible && (
          <div className="absolute top-0 bottom-0 w-[2px] pointer-events-none z-20"
               style={{
                 background: 'linear-gradient(to bottom, transparent, rgba(0,191,165,0.8), transparent)',
                 boxShadow: '0 0 16px 3px rgba(0,191,165,0.35)',
                 animation: 'scanLine 2.4s ease-in-out 1 forwards',
               }} />
        )}

        {/* 2×3 panel grid */}
        <div className="grid grid-cols-3 gap-2.5">
          {PANEL_READINGS.map((reading, i) => {
            const ok  = FAULT_STATUSES[i];
            const vis = revealed[i];
            return (
              <div key={i}
                   className="rounded-xl border p-3 text-center transition-all duration-500"
                   style={{
                     borderColor: !vis ? 'rgba(255,255,255,0.06)'
                                : ok   ? 'rgba(0,191,165,0.3)'
                                       : 'rgba(229,57,53,0.5)',
                     background:  !vis ? 'rgba(255,255,255,0.015)'
                                : ok   ? 'rgba(0,191,165,0.04)'
                                       : 'rgba(229,57,53,0.07)',
                   }}>
                {!vis ? (
                  <>
                    <div className="text-base font-mono text-white/10 mb-1">?</div>
                    <div className="text-[0.55rem] text-white/[0.12] font-mono">P{i+1}</div>
                  </>
                ) : (
                  <>
                    <div className="text-base mb-0.5"
                         style={{ animation: !ok && alertVisible ? 'glowPulse 1.3s ease-in-out infinite' : 'none' }}>
                      {ok ? '✓' : '⚠'}
                    </div>
                    <div className="text-[0.6rem] font-mono font-bold mb-0.5"
                         style={{ color: ok ? '#00BFA5' : '#EF5350' }}>
                      P{i+1}
                    </div>
                    <div className="text-[0.52rem] font-mono leading-[1.6]"
                         style={{ color: ok ? 'rgba(255,255,255,0.3)' : 'rgba(229,57,53,0.7)' }}>
                      {reading.v}<br />{reading.p}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Alert bar */}
        {alertVisible && (
          <div className="mt-3 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-brand-red/10 border border-brand-red/25">
            <span className="text-brand-red text-[0.65rem] font-bold font-mono shrink-0"
                  style={{ animation: 'blink 1s ease-in-out infinite' }}>●</span>
            <span className="text-[0.68rem] font-mono text-brand-red leading-tight">
              FAULT DETECTED — Panel P3 — 6.2V / 0.8A / 4.9W
            </span>
          </div>
        )}
      </div>

      <div className="text-center">
        <p className="text-[0.65rem] text-white/25 font-mono">Without I2C sensing, this scan never happens.</p>
        <p className="text-[0.65rem] font-mono mt-1" style={{ color:'rgba(229,57,53,0.55)' }}>
          Manual inspection: ~3 days to find this fault.
        </p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISUAL 4 — Scale (large panel grid)
══════════════════════════════════════════════════════════════════ */
const ROWS = 9; const COLS = 12; const FAULT_I = 37;

function ScaleVisual({ active }: { active: boolean }) {
  const [highlight, setHighlight] = useState(false);
  const [zoomed, setZoomed]       = useState(false);

  useEffect(() => {
    if (!active) { setHighlight(false); setZoomed(false); return; }
    const t1 = setTimeout(() => setHighlight(true), 600);
    const t2 = setTimeout(() => setZoomed(true), 1700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  const total = ROWS * COLS;
  // Group panels into strings of 6 for colour tinting
  const stringColor = (i: number) => {
    const strings = ['rgba(0,191,165,', 'rgba(100,160,200,', 'rgba(150,200,100,',
                     'rgba(180,140,80,', 'rgba(120,100,200,', 'rgba(80,170,150,',
                     'rgba(200,120,80,', 'rgba(90,190,140,', 'rgba(160,110,180,'];
    return strings[Math.floor(i / 12) % strings.length];
  };

  return (
    <div className="w-full flex flex-col items-center gap-5 max-w-md mx-auto">
      <div className="flex justify-between items-baseline w-full">
        <p className="text-[0.6rem] font-mono tracking-[0.2em] uppercase text-white/20">MW-Scale Solar Farm</p>
        <span className="text-[0.6rem] font-mono text-white/[0.18]">{total} panels</span>
      </div>

      {/* Grid */}
      <div className="relative">
        <div className="grid gap-[3px]" style={{ gridTemplateColumns:`repeat(${COLS},1fr)` }}>
          {Array.from({length: total}).map((_, i) => {
            const isFault = i === FAULT_I;
            const sc = stringColor(i);
            return (
              <div key={i} className="rounded-[2px] transition-all duration-500"
                   style={{
                     width: 17, height: 13,
                     background: isFault && highlight
                       ? '#E53935'
                       : `${sc}0.55)`,
                     border: isFault && highlight
                       ? '1px solid rgba(229,57,53,0.9)'
                       : '1px solid rgba(0,0,0,0.3)',
                     boxShadow: isFault && highlight ? '0 0 10px rgba(229,57,53,0.7)' : 'none',
                     animation: isFault && highlight ? 'glowPulse 1.6s ease-in-out infinite' : 'none',
                   }} />
            );
          })}
        </div>

        {/* Zoom box */}
        {zoomed && (
          <div className="absolute -bottom-1 -right-1 w-[72px] h-[54px] rounded-xl
                          border-2 border-brand-red/70 bg-brand-red/10 flex items-center justify-center"
               style={{ backdropFilter:'blur(2px)', animation:'blink 2s ease-in-out infinite' }}>
            <div className="w-[14px] h-[10px] rounded-[2px] bg-brand-red"
                 style={{ boxShadow:'0 0 12px rgba(229,57,53,0.9)' }} />
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2.5 w-full">
        {[
          { v:`${total}`, label:'Total panels', color:'rgba(255,255,255,0.45)' },
          { v:'1',        label:'Faulty panel',  color:'#EF5350' },
          { v:'0',        label:'Monitored',     color:'#EF5350' },
        ].map(s => (
          <div key={s.label} className="text-center p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <p className="font-syne font-bold text-lg mb-0.5" style={{ color:s.color }}>{s.v}</p>
            <p className="text-[0.58rem] text-white/[0.22] uppercase tracking-wider font-mono leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {zoomed && (
        <p className="text-[0.62rem] font-mono text-white/[0.22] text-center leading-relaxed">
          Can you spot it? Now imagine 10,000 panels with no monitoring.
        </p>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISUAL 5 — SCADA Cost + Capability Matrix
   Updated to ₹ Indian Rupee prices + 6-row capability comparison
══════════════════════════════════════════════════════════════════ */
const COST_BARS = [
  { label:'SCADA System',         cost:'₹1 Crore+',  pct:100,  color:'#E53935', sub:'Enterprise solar monitoring (India)' },
  { label:'SolarEdge / Huawei',   cost:'₹3–8 Lakh',  pct:12,   color:'#FF6B35', sub:'Mid-range inverter monitoring' },
  { label:'I2C_ESPirits',         cost:'< ₹3,000',   pct:0.3,  color:'#00BFA5', sub:'Our solution — this project' },
];

const CAPABILITIES = [
  { label:'Real-time monitoring',     scada: true,  ours: true  },
  { label:'Panel-level fault detect', scada: false, ours: true  },
  { label:'Auto reconfiguration',     scada: false, ours: true  },
  { label:'Response < 50 ms',         scada: false, ours: true  },
  { label:'Works without internet',   scada: false, ours: true  },
  { label:'Affordable (< ₹3k)',       scada: false, ours: true  },
];

function CostVisual({ active }: { active: boolean }) {
  const [animated, setAnimated] = useState(false);
  const [showMatrix, setShowMatrix] = useState(false);

  useEffect(() => {
    if (!active) { setAnimated(false); setShowMatrix(false); return; }
    const t1 = setTimeout(() => setAnimated(true), 400);
    const t2 = setTimeout(() => setShowMatrix(true), 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [active]);

  return (
    <div className="w-full flex flex-col gap-4 max-w-sm mx-auto overflow-y-auto max-h-[85vh] pr-1">
      <p className="text-[0.6rem] font-mono tracking-[0.2em] uppercase text-white/20 shrink-0">
        Cost Comparison — Same Goal
      </p>

      {/* Cost bars */}
      {COST_BARS.map((bar, i) => (
        <div key={bar.label} className="shrink-0">
          <div className="flex justify-between items-start mb-1.5">
            <div>
              <p className="text-sm font-semibold text-white/80 leading-tight">{bar.label}</p>
              <p className="text-[0.62rem] text-white/[0.28] font-mono mt-0.5">{bar.sub}</p>
            </div>
            <span className="font-mono font-bold text-sm shrink-0 ml-3" style={{ color:bar.color }}>{bar.cost}</span>
          </div>
          <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
            <div className="h-full rounded-full transition-all duration-[1300ms] ease-out"
                 style={{
                   width: animated ? `${Math.max(bar.pct,0.5)}%` : '0%',
                   transitionDelay: `${i * 0.18}s`,
                   background: bar.color,
                   boxShadow: `0 0 10px ${bar.color}55`,
                   minWidth: animated ? '3px' : '0',
                 }} />
          </div>
        </div>
      ))}

      {/* 10,000× callout */}
      <div className="p-3.5 rounded-xl border border-brand-teal/20 bg-brand-teal/[0.04] shrink-0 transition-all duration-700"
           style={{ opacity:animated?1:0, transform:animated?'none':'translateY(8px)' }}>
        <p className="font-syne font-bold text-xl text-brand-teal mb-0.5">33,000×</p>
        <p className="text-[0.65rem] text-white/[0.35] font-mono leading-relaxed">
          cost difference between SCADA and our solution — with comparable panel-level monitoring.
        </p>
      </div>

      {/* Capability matrix */}
      <div className="shrink-0 transition-all duration-700"
           style={{ opacity:showMatrix?1:0, transform:showMatrix?'none':'translateY(12px)' }}>
        <p className="text-[0.58rem] font-mono uppercase tracking-[0.15em] text-white/[0.22] mb-2.5">Capability Matrix</p>
        <div className="rounded-xl border border-white/[0.05] overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-3 text-[0.6rem] font-mono font-bold uppercase tracking-wider
                          bg-white/[0.03] border-b border-white/[0.05] px-3 py-2">
            <span className="text-white/[0.35]">Feature</span>
            <span className="text-center text-brand-red/70">SCADA</span>
            <span className="text-center text-brand-teal">I2C_ESPirits</span>
          </div>
          {CAPABILITIES.map((cap, i) => (
            <div key={cap.label}
                 className="grid grid-cols-3 items-center px-3 py-2 border-b border-white/[0.03] last:border-0
                            transition-all duration-[400ms]"
                 style={{
                   opacity: showMatrix ? 1 : 0,
                   transform: showMatrix ? 'none' : 'translateX(-8px)',
                   transitionDelay: `${i * 0.08}s`,
                   background: i % 2 === 0 ? 'rgba(255,255,255,0.01)' : 'transparent',
                 }}>
              <span className="text-[0.62rem] text-white/40 font-mono leading-tight">{cap.label}</span>
              <span className="text-center text-sm">
                {cap.scada
                  ? <span className="text-brand-teal/60">✓</span>
                  : <span className="text-brand-red/60">✗</span>}
              </span>
              <span className="text-center text-sm">
                <span className="text-brand-teal" style={{ filter:'drop-shadow(0 0 4px rgba(0,191,165,0.5))' }}>✓</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
