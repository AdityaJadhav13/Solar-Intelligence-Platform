import { cn } from '@/lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: boolean;
}

export default function GlassCard({ children, className, glow }: GlassCardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/[0.06] bg-white/[0.03] backdrop-blur-sm',
        glow && 'shadow-[0_0_30px_rgba(0,191,165,0.12)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
