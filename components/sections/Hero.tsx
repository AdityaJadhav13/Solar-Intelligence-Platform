'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';

export default function Hero() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const cueRef      = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 2200);
    return () => clearInterval(id);
  }, []);

  /* Fade-out scroll cue */
  useEffect(() => {
    const cue = cueRef.current;
    if (!cue) return;
    const onScroll = () => {
      cue.style.opacity = window.scrollY > 80 ? '0' : '1';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* Staggered word reveal on headline */
  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    const words = el.querySelectorAll<HTMLSpanElement>('[data-word]');
    words.forEach((w, i) => {
      w.style.animationDelay = `${0.3 + i * 0.08}s`;
      w.style.animationFillMode = 'forwards';
    });
  }, []);

  return (
    <section className="relative h-screen w-full overflow-hidden flex items-center justify-center">

      {/* ── Background photo / placeholder ── */}
      <div className="absolute inset-0 animate-ken-burns">
        <div className="ph ph-hero" />
        <Image
          src="/photos/hero/solar-farm-aerial.jpg"
          alt="Solar farm at golden hour"
          fill
          priority
          className="object-cover"
          onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
        />
      </div>

      {/* ── Dark gradient overlay ── */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/40 to-brand-dark z-10" />

      {/* ── Content ── */}
      <div className="relative z-20 text-center px-6 max-w-5xl">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 rounded-full border border-brand-teal/30 bg-brand-teal/10 backdrop-blur-sm">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse-slow" />
          <span className="text-xs font-semibold tracking-[0.15em] uppercase text-brand-teal">
            Industry 4.0 Solar Technology
          </span>
        </div>

        {/* Headline */}
        <h1
          ref={headlineRef}
          className="font-syne font-extrabold leading-[1.0] tracking-tight mb-6"
          style={{ fontSize: 'clamp(3rem, 9vw, 7.5rem)' }}
        >
          {'Where Every Ray'.split(' ').map((word, i) => (
            <span
              key={i}
              data-word
              className="inline-block mr-[0.25em] opacity-0 animate-fade-up"
            >
              {word}
            </span>
          ))}
          <br />
          <span
            data-word
            className="inline-block opacity-0 animate-fade-up"
            style={{
              backgroundImage: 'linear-gradient(135deg, #00BFA5, #F7C948)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Counts.
          </span>
        </h1>

        {/* Subtitle */}
        <p
          className="text-white/60 mx-auto mb-10"
          style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', maxWidth: '48ch' }}
        >
          Intelligent solar array reconfiguration that adapts in real-time to
          maximize power output. Six panels. One brain. Zero compromise.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href="#how"
            className="flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm tracking-wide bg-brand-teal text-brand-dark hover:bg-brand-teal/90 transition-all duration-200 shadow-[0_0_30px_rgba(0,191,165,0.35)]"
          >
            See How It Works
            <ChevronDown size={16} />
          </a>
          <a
            href="#contact"
            className="px-7 py-3.5 rounded-full font-semibold text-sm tracking-wide border border-white/25 text-white hover:border-white/50 transition-all duration-200"
          >
            Request Demo
          </a>
        </div>
      </div>

      {/* ── Floating live HUD — bottom left ── */}
      <div className="absolute bottom-10 left-6 z-20 hidden md:flex flex-col gap-2"
           style={{ animation: 'fadeUp 0.9s ease 1.4s both' }}>
        {/* Status card */}
        <div className="flex flex-col gap-2 px-4 py-3 rounded-2xl border border-white/[0.08] bg-black/[0.55] backdrop-blur-md">
          <div className="flex items-center gap-2 pb-2 border-b border-white/[0.06]">
            <span className="w-2 h-2 rounded-full bg-brand-teal" style={{ animation: 'blink 1.2s ease-in-out infinite' }} />
            <span className="text-[0.58rem] font-mono tracking-[0.14em] text-brand-teal uppercase">System Online</span>
          </div>
          {[
            { label: 'Panels',    value: '6 / 6',      color: '#00BFA5' },
            { label: 'Output',    value: `${(87.2 + Math.sin(tick * 0.7) * 1.8).toFixed(1)} W`, color: '#F7C948' },
            { label: 'Topology',  value: 'HYBRID',     color: '#F7C948' },
            { label: 'Latency',   value: `${40 + Math.round(Math.sin(tick * 1.1) * 8)} ms`, color: '#00BFA5' },
          ].map(s => (
            <div key={s.label} className="flex items-center justify-between gap-6">
              <span className="text-[0.56rem] font-mono text-white/[0.28] uppercase tracking-wider">{s.label}</span>
              <span className="text-[0.64rem] font-mono font-bold tabular-nums" style={{ color: s.color }}>{s.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Scroll cue ── */}
      <div
        ref={cueRef}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3 transition-opacity duration-500"
      >
        <span className="text-[0.6875rem] tracking-[0.15em] uppercase text-white/[0.35]">
          Scroll to explore
        </span>
        <div className="w-px h-12 bg-gradient-to-b from-white/[0.35] to-transparent animate-pulse-slow" />
      </div>
    </section>
  );
}
