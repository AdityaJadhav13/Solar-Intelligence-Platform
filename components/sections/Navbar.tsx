'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const links = [
  { label: 'Problem',  href: '#problem'  },
  { label: 'How',      href: '#how'      },
  { label: 'Hardware', href: '#hardware' },
  { label: 'Team',     href: '#team'     },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-brand-dark/80 backdrop-blur-md border-b border-white/[0.06]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <span className="font-syne font-bold text-white tracking-tight text-sm">
          I2C_<span className="text-brand-teal">ESPirits</span>
        </span>

        <ul className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="text-xs font-medium tracking-widest uppercase text-white/50 hover:text-brand-teal transition-colors duration-200"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="#contact"
          className="hidden md:block text-xs font-semibold tracking-wider uppercase px-4 py-2 rounded-full border border-brand-teal/40 text-brand-teal hover:bg-brand-teal/10 transition-all duration-200"
        >
          Request Demo
        </Link>
      </div>
    </nav>
  );
}
