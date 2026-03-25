import type { Metadata } from 'next';
import { Syne, DM_Sans } from 'next/font/google';
import './globals.css';
import LenisProvider from '@/components/providers/LenisProvider';

const syne = Syne({
  subsets: ['latin'],
  variable: '--font-syne',
  weight: ['400', '600', '700', '800'],
});

const dm = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm',
  weight: ['300', '400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'I2C_ESPirits — Solar Intelligence Platform',
  description:
    'Intelligent solar array reconfiguration that adapts in real-time to maximize power output. Built on ESP32 with I2C sensor mesh.',
  openGraph: {
    title: 'I2C_ESPirits — Solar Intelligence Platform',
    description: 'Real-time solar panel monitoring and reconfiguration.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${syne.variable} ${dm.variable}`}>
      <body>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
