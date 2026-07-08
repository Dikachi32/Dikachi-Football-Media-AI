import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap } from 'lucide-react';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';
import { Button } from '@components/ui/Button';
import type { Team } from '@/types';

interface TeamCardProps {
  team: Team;
  onGenerate?: (team: Team) => void;
  className?: string;
}

export function TeamCard({ team, onGenerate, className }: TeamCardProps) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'bg-surface-raised rounded-card border border-white/8',
        'hover:border-white/15 transition-all duration-200 overflow-hidden',
        className
      )}
    >
      {/* Top accent */}
      <div className="h-1 bg-gradient-to-r from-brand-accent/40 to-transparent" />

      <div className="p-5">
        {/* Logo + name */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center shrink-0 overflow-hidden">
            {team.logo ? (
              <img
                src={team.logo}
                alt={team.name}
                className="w-10 h-10 object-contain"
              />
            ) : (
              <span className="font-heading font-bold text-white/40 text-lg">
                {team.name?.[0]}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <p className="font-heading font-semibold text-white text-sm truncate">
              {team.name}
            </p>
            {team.country && (
              <p className="font-body text-xs text-white/40">{team.country}</p>
            )}
          </div>
        </div>

        {/* Competition */}
        {team.competition && (
          <div className="flex items-center gap-1.5 mb-4 px-2.5 py-1.5 rounded-lg bg-white/3 border border-white/5">
            <span className="text-sm">{team.competition.flag ?? '🏆'}</span>
            <span className="font-mono text-xs text-white/40 truncate">
              {team.competition.name}
            </span>
          </div>
        )}

        {/* Form */}
        {team.recentForm && (
          <div className="flex items-center gap-1 mb-4">
            <span className="font-mono text-xs text-white/30 mr-1">Form</span>
            {team.recentForm.split(' ').map((result, i) => (
              <span
                key={i}
                className={cn(
                  'w-5 h-5 rounded text-xs font-mono font-bold flex items-center justify-center',
                  result === 'W' && 'bg-emerald-500/20 text-emerald-400',
                  result === 'D' && 'bg-amber-500/20 text-amber-400',
                  result === 'L' && 'bg-red-500/20 text-red-400'
                )}
              >
                {result}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link to={ROUTES.TEAM_DETAIL(team.id)} className="flex-1">
            <Button variant="secondary" size="sm" fullWidth rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              View Team
            </Button>
          </Link>
          {onGenerate && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Zap className="w-3.5 h-3.5" />}
              onClick={() => onGenerate(team)}
            >
              Generate
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}