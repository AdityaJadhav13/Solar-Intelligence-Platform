'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const MEMBERS = [
  { name: 'Aditya',   role: 'Systems Architecture', photo: '/photos/team/aditya.jpg',  initials: 'AJ', color: '#00BFA5' },
  { name: 'Nikhil',   role: 'Firmware & I2C',        photo: '/photos/team/nikhil.jpg',  initials: 'NK', color: '#F7C948' },
  { name: 'Aman',     role: 'Hardware Design',        photo: '/photos/team/aman.jpg',    initials: 'AM', color: '#FF6B35' },
  { name: 'Lavitra',  role: 'Data & Dashboard',       photo: '/photos/team/lavitra.jpg', initials: 'LV', color: '#A78BFA' },
];

export default function Team() {
  const sectionRef  = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', org: '', message: '' });
  const [sent, setSent]     = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true); },
      { threshold: 0.2 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="team" ref={sectionRef} className="py-24 px-6 bg-brand-dark">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div
          className="mb-16 transition-all duration-700"
          style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)' }}
        >
          <p className="text-xs font-semibold tracking-[0.15em] uppercase text-brand-teal mb-3">
            The Team
          </p>
          <h2
            className="font-syne font-bold leading-tight"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
          >
            Built by four<br />engineers.
          </h2>
        </div>

        {/* Members */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {MEMBERS.map((m, i) => (
            <div
              key={m.name}
              className="group"
              style={{
                opacity:    visible ? 1 : 0,
                transform:  visible ? 'none' : 'translateY(40px)',
                transition: `opacity 0.7s ease ${i * 0.12}s, transform 0.7s ease ${i * 0.12}s`,
              }}
            >
              {/* Photo */}
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-4 border border-white/[0.06]
                group-hover:border-opacity-60 transition-all duration-300"
                style={{ borderColor: m.color + '30' }}
              >
                {/* Gradient fallback */}
                <div
                  className="ph ph-member"
                  style={{
                    background: `radial-gradient(ellipse at 50% 30%, ${m.color}20 0%, #0a0a0c 70%)`,
                  }}
                />
                {/* Initials fallback */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span
                    className="font-syne font-extrabold text-5xl select-none"
                    style={{ color: m.color + '30' }}
                  >
                    {m.initials}
                  </span>
                </div>

                <Image
                  src={m.photo}
                  alt={m.name}
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>

              <p className="font-semibold text-white text-base">{m.name}</p>
              <p className="text-sm mt-0.5" style={{ color: m.color + 'cc' }}>{m.role}</p>
            </div>
          ))}
        </div>

        {/* Contact form */}
        <div id="contact"
          className="mt-20 p-8 rounded-2xl border border-white/[0.06] bg-white/[0.02] transition-all duration-700 delay-300"
          style={{ opacity: visible ? 1 : 0, transform: visible ? 'none' : 'translateY(30px)' }}
        >
          <h3 className="font-syne font-bold text-2xl mb-2">Request a Demo</h3>
          <p className="text-white/50 mb-8 text-sm">
            Interested in the system? Drop your details and we&apos;ll be in touch.
          </p>

          {sent ? (
            /* ── Success state ── */
            <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
              <div className="w-14 h-14 rounded-full bg-brand-teal/15 border border-brand-teal/30 flex items-center justify-center text-2xl">
                ✓
              </div>
              <p className="font-syne font-bold text-xl text-white">Message sent!</p>
              <p className="text-white/40 text-sm max-w-xs">
                Thanks for reaching out. We&apos;ll get back to you shortly.
              </p>
              <button
                onClick={() => { setSent(false); setFormData({ name: '', email: '', org: '', message: '' }); }}
                className="mt-2 text-xs text-brand-teal underline underline-offset-4"
              >
                Send another message
              </button>
            </div>
          ) : (
            /* ── Form ── */
            <form
              className="grid md:grid-cols-2 gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!formData.name || !formData.email) return;
                setSending(true);
                // Simulate async send (replace with real API call when ready)
                setTimeout(() => { setSending(false); setSent(true); }, 1200);
              }}
            >
              {[
                { key: 'name' as const,    placeholder: 'Your Name *',      type: 'text'  },
                { key: 'email' as const,   placeholder: 'Email Address *',  type: 'email' },
                { key: 'org' as const,     placeholder: 'Organisation',     type: 'text'  },
                { key: 'message' as const, placeholder: 'Message',          type: 'text'  },
              ].map(({ key, placeholder, type }) => {
                const isTextarea = key === 'message';
                const base = 'px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white text-sm ' +
                             'placeholder:text-white/25 focus:outline-none focus:border-brand-teal/50 transition-colors duration-200';
                return isTextarea ? (
                  <textarea
                    key={key}
                    aria-label={placeholder.replace(' *', '')}
                    placeholder={placeholder}
                    value={formData[key]}
                    onChange={(e) => setFormData(p => ({ ...p, [key]: e.target.value }))}
                    className={`${base} md:col-span-2 resize-none h-28`}
                  />
                ) : (
                  <input
                    key={key}
                    type={type}
                    aria-label={placeholder.replace(' *', '')}
                    placeholder={placeholder}
                    value={formData[key]}
                    onChange={(e) => setFormData(p => ({ ...p, [key]: e.target.value }))}
                    className={base}
                    required={key === 'name' || key === 'email'}
                  />
                );
              })}
              <button
                type="submit"
                disabled={sending}
                className="md:col-span-2 py-3.5 rounded-xl bg-brand-teal text-brand-dark font-semibold text-sm
                  hover:bg-brand-teal/90 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {sending ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
