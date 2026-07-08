import { motion } from 'framer-motion';
import { cn } from '@utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconColor?: string;
  trend?: { value: number; label: string };
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconColor = 'text-brand-accent',
  trend,
  className,
}: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'bg-surface-raised rounded-card border border-white/8 p-5',
        className
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={cn('p-2 rounded-xl bg-white/5', iconColor)}>
          {icon}
        </div>
        {trend && (
          <span
            className={cn(
              'font-mono text-xs px-2 py-0.5 rounded-full',
              trend.value >= 0
                ? 'text-emerald-400 bg-emerald-400/10'
                : 'text-red-400 bg-red-400/10'
            )}
          >
            {trend.value >= 0 ? '+' : ''}{trend.value}%
          </span>
        )}
      </div>
      <p className="font-heading font-bold text-white text-2xl mb-1">{value}</p>
      <p className="font-body text-xs text-white/40">{label}</p>
    </motion.div>
  );
}