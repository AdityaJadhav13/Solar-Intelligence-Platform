'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

const CARDS = [
  {
    src:    '/photos/hardware/full-circuit-top.jpg',
    ph:     'ph-full',
    alt:    'full-circuit-top.jpg',
    label:  'Complete System Architecture',
    sub:    '6 panels · 6 sensors · 1 brain · 16 relays',
    span:   'md:col-span-2',
    aspect: 'aspect-video',
  },
  {
    src:    '/photos/hardware/esp32-closeup.jpg',
    ph:     'ph-esp32',
    alt:    'esp32-closeup.jpg',
    label:  'ESP32 Controller',
    sub:    'The brain — 240 MHz dual-core',
    span:   'md:col-span-1',
    aspect: 'aspect-video md:aspect-square',
  },
  {
    src:    '/photos/hardware/ina219-sensor.jpg',
    ph:     'ph-ina219',
    alt:    'ina219-sensor.jpg',
    label:  'INA219 Sensors ×6',
    sub:    'Voltage + current monitoring',
    span:   'md:col-span-1',
    aspect: 'aspect-video md:aspect-square',
  },
  {
    src:    '/photos/hardware/tca9548a.jpg',
    ph:     'ph-tca',
    alt:    'tca9548a.jpg',
    label:  'TCA9548A Multiplexer',
    sub:    '6 sensors · 1 I2C bus',
    span:   'md:col-span-1',
    aspect: 'aspect-video md:aspect-square',
  },
  {
    src:    '/photos/hardware/relay-matrix.jpg',
    ph:     'ph-relay',
    alt:    'relay-matrix.jpg',
    label:  '16-Ch Relay Matrix',
    sub:    'Series ↔ Parallel switching',
    span:   'md:col-span-1',
    aspect: 'aspect-video md:aspect-square',
  },
  {
    src:    '/photos/hardware/boost-converter.jpg',
    ph:     'ph-boost',
    alt:    'boost-converter.jpg',
    label:  'DC-DC Boost Converter',
    sub:    'Power stabiliser',
    span:   'md:col-span-1',
    aspect: 'aspect-video md:aspect-square',
  },
  {
    src:    '/photos/hardware/lcd-display.jpg',
    ph:     'ph-lcd',
    alt:    'lcd-display.jpg',
    label:  'Real-Time LCD Display',
    sub:    'Local monitoring at a glance',
    span:   'md:col-span-2',
    aspect: 'aspect-video',
  },
];

export default function HardwareGallery() {
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cards = sectionRef.current?.querySelectorAll<HTMLDivElement>('[data-card]');
    if (!cards) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).style.opacity = '1';
            (e.target as HTMLElement).style.transform = 'translateY(0)';
            observer.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    cards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(40px)';
      card.style.transition = `opacity 0.7s ease ${i * 0.08}s, transform 0.7s ease ${i * 0.08}s`;
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <section id="hardware" ref={sectionRef} className="py-24 px-6 bg-brand-dark">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-14">
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-brand-teal mb-3">
            Inside the Intelligence
          </p>
          <h2
            className="font-syne font-bold leading-tight"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 4rem)' }}
          >
            Every component,<br />
            <span style={{
              backgroundImage: 'linear-gradient(135deg, #ffffff, #86868b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              purpose-built.
            </span>
          </h2>
        </div>

        {/* Bento grid — 1 col mobile, 3 col desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {CARDS.map((card) => (
            <div
              key={card.alt}
              data-card
              className={`group relative rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02]
                hover:border-brand-teal/40 transition-all duration-300
                ${card.span} ${card.aspect}`}
            >
              {/* Photo */}
              <div className="absolute inset-0">
                <div className={`ph ${card.ph}`} />
                <Image
                  src={card.src}
                  alt={card.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
                <div className="ph-label">[{card.alt}]</div>
              </div>

              {/* Gradient + text overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="font-semibold text-white text-sm leading-tight">{card.label}</p>
                <p className="text-white/50 text-xs mt-1">{card.sub}</p>
              </div>

              {/* Teal glow on hover */}
              <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300
                shadow-[inset_0_0_0_1px_rgba(0,191,165,0.35)]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
