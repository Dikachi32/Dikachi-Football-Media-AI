import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Image, Mic, Zap, User } from 'lucide-react';
import { usePlayer } from '@hooks/useFootballData';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import PageLoader from '@components/ui/PageLoader';
import { ROUTES } from '@utils/constants';

const POSITION_COLORS: Record<string, string> = {
  Goalkeeper: 'warning',
  Defender: 'accent',
  Midfielder: 'active',
  Attacker: 'error',
};

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: player, isLoading } = usePlayer(parseInt(id ?? '0'));

  if (isLoading) return <PageLoader />;
  if (!player) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <p className="font-heading font-semibold text-white/60 text-lg mb-4">Player not found</p>
        <Button onClick={() => navigate(ROUTES.PLAYERS)} variant="secondary">← Back to Players</Button>
      </div>
    );
  }

  const stats = player.statistics as Record<string, number> | undefined;
  const posVariant = (POSITION_COLORS[player.position ?? ''] ?? 'default') as
    'warning' | 'accent' | 'active' | 'error' | 'default';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">

      <button
        onClick={() => navigate(ROUTES.PLAYERS)}
        className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors font-body text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Players
      </button>

      {/* Player Hero */}
      <div
        className="relative overflow-hidden rounded-card border border-white/8"
        style={{ background: 'linear-gradient(135deg, #0D1422 0%, #1B2430 100%)' }}
      >
        <div className="flex flex-col md:flex-row">
          {/* Photo */}
          <div className="relative w-full md:w-48 h-56 md:h-auto shrink-0 bg-gradient-to-br from-surface-overlay to-brand-primary overflow-hidden">
            {player.photo ? (
              <img
                src={player.photo}
                alt={player.name}
                className="absolute bottom-0 left-1/2 -translate-x-1/2 md:left-0 md:translate-x-0 h-full object-contain"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <User className="w-16 h-16 text-white/10" />
              </div>
            )}
            {player.number && (
              <span className="absolute top-4 left-4 font-heading font-bold text-white/15 text-5xl leading-none">
                #{player.number}
              </span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 p-6 md:p-8">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
              <div>
                <p className="font-mono text-xs text-white/30 uppercase tracking-widest mb-1">
                  Player Profile
                </p>
                <h1 className="font-heading font-bold text-white text-2xl md:text-3xl">
                  {player.name}
                </h1>
              </div>
              {player.position && (
                <Badge variant={posVariant}>
                  {player.position}
                </Badge>
              )}
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Age', value: player.age ? `${player.age} yrs` : '-' },
                { label: 'Nationality', value: player.nationality ?? '-' },
                { label: 'Height', value: player.height ?? '-' },
                { label: 'Weight', value: player.weight ?? '-' },
              ].map((item) => (
                <div key={item.label} className="p-3 rounded-xl bg-white/5 border border-white/8">
                  <p className="font-mono text-2xs text-white/30 uppercase tracking-widest mb-1">
                    {item.label}
                  </p>
                  <p className="font-body text-sm font-medium text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Club */}
            {player.team && (
              <div
                className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5 mb-4 cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => navigate(ROUTES.TEAM_DETAIL(player.team!.id))}
              >
                {player.team.logo && (
                  <img src={player.team.logo} alt={player.team.name} className="w-8 h-8 object-contain" />
                )}
                <div>
                  <p className="font-body text-sm font-medium text-white">{player.team.name}</p>
                  <p className="font-mono text-xs text-white/30">Current Club</p>
                </div>
                {player.team.competition && (
                  <span className="ml-auto font-mono text-xs text-white/30">
                    {player.team.competition.flag} {player.team.competition.name}
                  </span>
                )}
              </div>
            )}

            {/* Generate actions */}
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                leftIcon={<FileText className="w-4 h-4" />}
                onClick={() => navigate(`${ROUTES.STUDIOS.CONTENT}?playerId=${player.id}`)}
              >
                Player Script
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Image className="w-4 h-4" />}
                onClick={() => navigate(`${ROUTES.STUDIOS.POSTER}?playerId=${player.id}&template=player_poster`)}
              >
                Player Poster
              </Button>
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Mic className="w-4 h-4" />}
                onClick={() => navigate(`${ROUTES.STUDIOS.VOICE}?playerId=${player.id}`)}
              >
                Voiceover
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Season Statistics */}
      {stats && Object.keys(stats).length > 0 && (
        <Card>
          <CardHeader
            title="Season Statistics"
            icon={<Zap className="w-4 h-4" />}
          />
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {[
              { label: 'Goals', value: stats.goals ?? 0 },
              { label: 'Assists', value: stats.assists ?? 0 },
              { label: 'Appearances', value: stats.appearances ?? 0 },
              { label: 'Rating', value: stats.rating ? Number(stats.rating).toFixed(1) : '-' },
              { label: 'Yellow', value: stats.yellowCards ?? 0 },
              { label: 'Red', value: stats.redCards ?? 0 },
            ].map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center py-4 rounded-xl bg-white/3 border border-white/5 text-center"
              >
                <p className="font-heading font-bold text-white text-2xl mb-1">
                  {s.value}
                </p>
                <p className="font-mono text-2xs text-white/30 uppercase tracking-widest">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}