'use client';

import { useEffect, useRef, useState } from 'react';

const LINES = ['SMART PANELS.', 'SMARTER GRID.', 'MAXIMUM POWER.'];

export default function BoldQuote() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // p=0 when section top reaches viewport bottom, p=1 when top reaches viewport top
      const p = (window.innerHeight - rect.top) / window.innerHeight;
      setProgress(Math.max(0, Math.min(1, p)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #006b5e 0%, #00BFA5 50%, #007A6C 100%)' }}
    >
      {/* Noise texture overlay */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")' }}
      />

      <div className="relative z-10 text-center px-6 max-w-6xl">
        {LINES.map((line, i) => (
          <div
            key={line}
            className="overflow-hidden"
            style={{ marginBottom: i < LINES.length - 1 ? '0.1em' : 0 }}
          >
            <p
              className="font-syne font-extrabold italic text-white leading-none block"
              style={{
                fontSize: 'clamp(2.5rem, 9vw, 7.5rem)',
                transform: `translateY(${progress > 0.2 + i * 0.2 ? 0 : 60}px)`,
                opacity: progress > 0.2 + i * 0.2 ? 1 : 0,
                transition: `transform 0.7s ease ${i * 0.15}s, opacity 0.7s ease ${i * 0.15}s`,
              }}
            >
              {line}
            </p>
          </div>
        ))}

        <p
          className="mt-8 text-white/60 font-syne text-xl tracking-widest"
          style={{
            transform: `translateY(${progress > 0.8 ? 0 : 30}px)`,
            opacity: progress > 0.8 ? 1 : 0,
            transition: 'transform 0.7s ease 0.45s, opacity 0.7s ease 0.45s',
          }}
        >
          — I2C_ESPirits
        </p>
      </div>
    </section>
  );
}
