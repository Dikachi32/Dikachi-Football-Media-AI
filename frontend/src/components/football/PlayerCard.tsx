import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, User } from 'lucide-react';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';
import { Button } from '@components/ui/Button';
import type { Player } from '@/types';

interface PlayerCardProps {
  player: Player;
  onGenerate?: (player: Player) => void;
  className?: string;
}

const POSITION_COLORS: Record<string, string> = {
  Goalkeeper: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Defender: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  Midfielder: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Attacker: 'text-red-400 bg-red-400/10 border-red-400/20',
};

export function PlayerCard({ player, onGenerate, className }: PlayerCardProps) {
  const posColor =
    POSITION_COLORS[player.position ?? ''] ??
    'text-white/50 bg-white/5 border-white/10';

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
      {/* Photo area */}
      <div className="relative h-20 bg-gradient-to-br from-surface-overlay to-brand-primary overflow-hidden">
        {player.photo ? (
          <img
            src={player.photo}
            alt={player.name}
            className="absolute bottom-0 right-4 h-full object-contain"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <User className="w-8 h-8 text-white/10" />
          </div>
        )}
        {player.number && (
          <span className="absolute top-2 left-3 font-heading font-bold text-white/20 text-3xl leading-none">
            #{player.number}
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="font-heading font-semibold text-white text-sm truncate mb-1">
          {player.name}
        </p>

        <div className="flex items-center gap-2 mb-3">
          {player.position && (
            <span
              className={cn(
                'font-mono text-xs px-2 py-0.5 rounded-full border',
                posColor
              )}
            >
              {player.position}
            </span>
          )}
          {player.nationality && (
            <span className="font-body text-xs text-white/30">
              {player.nationality}
            </span>
          )}
        </div>

        {player.team && (
          <div className="flex items-center gap-1.5 mb-3">
            {player.team.logo && (
              <img
                src={player.team.logo}
                alt={player.team.name}
                className="w-4 h-4 object-contain"
              />
            )}
            <span className="font-body text-xs text-white/40 truncate">
              {player.team.name}
            </span>
          </div>
        )}

        {/* Stats snippet */}
        {player.statistics && (
          <div className="grid grid-cols-3 gap-1 mb-3">
            {[
              { label: 'Goals', value: (player.statistics as Record<string,number>).goals ?? 0 },
              { label: 'Assists', value: (player.statistics as Record<string,number>).assists ?? 0 },
              { label: 'Rating', value: (player.statistics as Record<string,number>).rating ?? '-' },
            ].map((s) => (
              <div
                key={s.label}
                className="text-center py-1.5 rounded-lg bg-white/3 border border-white/5"
              >
                <p className="font-heading font-bold text-white text-sm">{s.value}</p>
                <p className="font-mono text-2xs text-white/30">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Link to={ROUTES.PLAYER_DETAIL(player.id)} className="flex-1">
            <Button variant="secondary" size="sm" fullWidth rightIcon={<ArrowRight className="w-3.5 h-3.5" />}>
              Profile
            </Button>
          </Link>
          {onGenerate && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Zap className="w-3.5 h-3.5" />}
              onClick={() => onGenerate(player)}
            >
              Generate
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}