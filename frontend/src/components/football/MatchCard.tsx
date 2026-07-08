import { motion } from 'framer-motion';
import { Calendar, MapPin, Zap, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@utils/cn';
import { formatDate } from '@utils/format';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { ROUTES } from '@utils/constants';
import type { Match } from '@/types';

interface MatchCardProps {
  match: Match;
  showCompetition?: boolean;
  onGenerate?: (match: Match) => void;
  className?: string;
}

export function MatchCard({
  match,
  showCompetition = true,
  onGenerate,
  className,
}: MatchCardProps) {
  const isLive =
    match.status === 'live' ||
    match.status === 'halftime' ||
    match.status === 'extra_time' ||
    match.status === 'penalties';
  const isFinished = match.status === 'finished';
  const isScheduled = match.status === 'scheduled';

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'bg-surface-raised rounded-card border transition-all duration-200',
        isLive
          ? 'border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.08)]'
          : 'border-white/8 hover:border-white/15',
        className
      )}
    >
      {/* Competition + Status bar */}
      <div className="flex items-center justify-between px-4 pt-3 pb-2">
        {showCompetition && match.competition && (
          <div className="flex items-center gap-1.5">
            <span className="text-sm">{match.competition.flag ?? '🏆'}</span>
            <span className="font-mono text-xs text-white/40 truncate max-w-[140px]">
              {match.competition.name}
            </span>
            {match.round && (
              <span className="font-mono text-xs text-white/25">· {match.round}</span>
            )}
          </div>
        )}

        <div className="ml-auto">
          {isLive && (
            <Badge variant="active" dot>
              <Radio className="w-3 h-3" />
              LIVE {match.elapsed ? `${match.elapsed}'` : ''}
            </Badge>
          )}
          {match.status === 'halftime' && (
            <Badge variant="warning">HALF TIME</Badge>
          )}
          {isFinished && (
            <Badge variant="default">FINAL</Badge>
          )}
          {isScheduled && (
            <Badge variant="default">
              {formatDate(match.date ?? match.matchDate ?? '')}
            </Badge>
          )}
          {match.status === 'postponed' && (
            <Badge variant="warning">POSTPONED</Badge>
          )}
        </div>
      </div>

      {/* Teams + Score */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-3">
          {/* Home Team */}
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <TeamLogo logo={match.homeTeam?.logo} name={match.homeTeam?.name} />
            <span
              className={cn(
                'font-heading font-semibold text-sm truncate',
                isLive || isFinished ? 'text-white' : 'text-white/80'
              )}
            >
              {match.homeTeam?.name ?? 'Home Team'}
            </span>
          </div>

          {/* Score / VS */}
          <div className="shrink-0 text-center min-w-[52px]">
            {isFinished || isLive || match.status === 'halftime' ? (
              <div className="flex items-center gap-1">
                <span
                  className={cn(
                    'font-heading font-bold text-xl w-6 text-center',
                    isLive ? 'text-emerald-400' : 'text-white'
                  )}
                >
                  {match.homeScore ?? 0}
                </span>
                <span className="font-mono text-xs text-white/30">:</span>
                <span
                  className={cn(
                    'font-heading font-bold text-xl w-6 text-center',
                    isLive ? 'text-emerald-400' : 'text-white'
                  )}
                >
                  {match.awayScore ?? 0}
                </span>
              </div>
            ) : (
              <span className="font-mono text-sm text-white/30">VS</span>
            )}
          </div>

          {/* Away Team */}
          <div className="flex-1 flex items-center gap-2.5 justify-end min-w-0">
            <span
              className={cn(
                'font-heading font-semibold text-sm truncate text-right',
                isLive || isFinished ? 'text-white' : 'text-white/80'
              )}
            >
              {match.awayTeam?.name ?? 'Away Team'}
            </span>
            <TeamLogo logo={match.awayTeam?.logo} name={match.awayTeam?.name} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/5">
        <div className="flex items-center gap-3">
          {match.venue && (
            <div className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-white/25 shrink-0" />
              <span className="font-body text-xs text-white/30 truncate max-w-[120px]">
                {match.venue}
              </span>
            </div>
          )}
          {isScheduled && match.date && (
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-white/25" />
              <span className="font-body text-xs text-white/30">
                {new Date(match.date).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link to={ROUTES.MATCH_DETAIL(match.id)}>
            <Button variant="ghost" size="xs">View</Button>
          </Link>
          {onGenerate && (
            <Button
              variant="secondary"
              size="xs"
              leftIcon={<Zap className="w-3 h-3" />}
              onClick={() => onGenerate(match)}
            >
              Generate
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function TeamLogo({ logo, name }: { logo?: string; name?: string }) {
  if (logo) {
    return (
      <img
        src={logo}
        alt={name}
        className="w-7 h-7 object-contain shrink-0"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none';
        }}
      />
    );
  }
  return (
    <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center shrink-0">
      <span className="font-heading font-bold text-white/30 text-xs">
        {name?.[0] ?? '?'}
      </span>
    </div>
  );
}