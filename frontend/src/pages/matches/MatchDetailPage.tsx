import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, Zap, Image, FileText, Mic, Video,
  Package, MapPin, User, BarChart3, Calendar,
} from 'lucide-react';
import { useMatch } from '@hooks/useFootballData';
import { LivePulse } from '@components/football/LivePulse';
import { FormGuide } from '@components/football/FormGuide';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { PageLoader } from '@components/ui/PageLoader';
import { ROUTES } from '@utils/constants';

const GENERATE_ACTIONS = [
  { label: 'Write Script', icon: <FileText className="w-4 h-4" />, href: ROUTES.STUDIOS.CONTENT, color: 'text-blue-400', credits: 1 },
  { label: 'Match Poster', icon: <Image className="w-4 h-4" />, href: ROUTES.STUDIOS.POSTER, color: 'text-pink-400', credits: 5 },
  { label: 'Voiceover', icon: <Mic className="w-4 h-4" />, href: ROUTES.STUDIOS.VOICE, color: 'text-purple-400', credits: 10 },
  { label: 'Video', icon: <Video className="w-4 h-4" />, href: ROUTES.STUDIOS.VIDEO, color: 'text-amber-400', credits: 25 },
  { label: 'Media Pack', icon: <Package className="w-4 h-4" />, href: ROUTES.STUDIOS.MEDIA_PACK, color: 'text-sky-400', credits: 50 },
];

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: match, isLoading } = useMatch(parseInt(id ?? '0'));

  if (isLoading) return <PageLoader />;
  if (!match) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <p className="font-heading font-semibold text-white/60 text-lg mb-4">
          Match not found
        </p>
        <Button onClick={() => navigate(ROUTES.MATCHES)} variant="secondary">
          ← Back to Matches
        </Button>
      </div>
    );
  }

  const isLive = ['live', 'halftime', 'extra_time', 'penalties'].includes(match.status);
  const isFinished = match.status === 'finished';
  const hasScore = isLive || isFinished;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">

      {/* Back */}
      <button
        onClick={() => navigate(ROUTES.MATCHES)}
        className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors font-body text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Matches
      </button>

      {/* Match Hero */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-card border border-white/8 p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #0D1422 0%, #1B2430 100%)' }}
      >
        {/* Background pitch */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(ellipse at center, rgba(255,255,255,0.6) 0%, transparent 70%)',
            backgroundSize: '120% 60%',
            backgroundPosition: 'center center',
            backgroundRepeat: 'no-repeat',
          }}
        />

        <div className="relative z-10">
          {/* Competition + Status */}
          <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
            <div className="flex items-center gap-2">
              {match.competition && (
                <>
                  <span className="text-xl">{match.competition.flag ?? '🏆'}</span>
                  <span className="font-mono text-sm text-white/50">
                    {match.competition.name}
                  </span>
                  {match.round && (
                    <span className="font-mono text-xs text-white/25">· {match.round}</span>
                  )}
                </>
              )}
            </div>
            {isLive ? (
              <LivePulse elapsed={match.elapsed} />
            ) : isFinished ? (
              <Badge variant="default">FULL TIME</Badge>
            ) : (
              match.matchDate && (
                <Badge variant="accent">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(match.matchDate).toLocaleDateString('en-GB', {
                    weekday: 'short', day: 'numeric', month: 'short',
                  })}
                </Badge>
              )
            )}
          </div>

          {/* Teams + Score */}
          <div className="flex items-center justify-between gap-4">
            {/* Home */}
            <div className="flex-1 flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center overflow-hidden">
                {match.homeTeam?.logo ? (
                  <img
                    src={match.homeTeam.logo}
                    alt={match.homeTeam.name}
                    className="w-14 h-14 object-contain"
                  />
                ) : (
                  <span className="font-heading font-bold text-white/30 text-2xl">
                    {match.homeTeam?.name?.[0]}
                  </span>
                )}
              </div>
              <p className="font-heading font-bold text-white text-lg leading-tight">
                {match.homeTeam?.name}
              </p>
              <p className="font-mono text-xs text-white/30">HOME</p>
            </div>

            {/* Score */}
            <div className="shrink-0 text-center px-4">
              {hasScore ? (
                <div className="flex items-center gap-3">
                  <span className="font-heading font-bold text-5xl text-white">
                    {match.homeScore ?? 0}
                  </span>
                  <span className="font-mono text-2xl text-white/20">:</span>
                  <span className="font-heading font-bold text-5xl text-white">
                    {match.awayScore ?? 0}
                  </span>
                </div>
              ) : (
                <div>
                  <p className="font-mono text-3xl text-white/30">VS</p>
                  {match.matchDate && (
                    <p className="font-mono text-sm text-brand-accent mt-1">
                      {new Date(match.matchDate).toLocaleTimeString([], {
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  )}
                </div>
              )}
              {match.homeScoreHT !== undefined && match.awayScoreHT !== undefined && isFinished && (
                <p className="font-mono text-xs text-white/30 mt-2">
                  HT: {match.homeScoreHT} – {match.awayScoreHT}
                </p>
              )}
            </div>

            {/* Away */}
            <div className="flex-1 flex flex-col items-center gap-3 text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/8 flex items-center justify-center overflow-hidden">
                {match.awayTeam?.logo ? (
                  <img
                    src={match.awayTeam.logo}
                    alt={match.awayTeam.name}
                    className="w-14 h-14 object-contain"
                  />
                ) : (
                  <span className="font-heading font-bold text-white/30 text-2xl">
                    {match.awayTeam?.name?.[0]}
                  </span>
                )}
              </div>
              <p className="font-heading font-bold text-white text-lg leading-tight">
                {match.awayTeam?.name}
              </p>
              <p className="font-mono text-xs text-white/30">AWAY</p>
            </div>
          </div>

          {/* Venue + Referee */}
          <div className="flex items-center justify-center gap-4 mt-6 flex-wrap">
            {match.venue && (
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-white/30" />
                <span className="font-body text-sm text-white/40">{match.venue}</span>
              </div>
            )}
            {match.referee && (
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-white/30" />
                <span className="font-body text-sm text-white/40">{match.referee}</span>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* ── Generate Content For This Match ─────────────────────────────── */}
      <Card>
        <CardHeader
          title="Generate Content For This Match"
          description="Create professional football content from this fixture instantly"
          icon={<Zap className="w-4 h-4" />}
        />
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {GENERATE_ACTIONS.map((action) => (
            <button
              key={action.label}
              onClick={() =>
                navigate(`${action.href}?matchId=${match.id}`)
              }
              className="group flex flex-col items-center gap-2.5 p-4 rounded-xl bg-white/3 border border-white/8 hover:bg-white/6 hover:border-white/15 transition-all text-center"
            >
              <div className={`${action.color} group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <p className="font-body text-sm font-medium text-white/70 group-hover:text-white transition-colors">
                {action.label}
              </p>
              <div className="flex items-center gap-1">
                <Zap className="w-3 h-3 text-white/20" />
                <span className="font-mono text-xs text-white/25">
                  {action.credits}cr
                </span>
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* ── Match Stats (if available) ───────────────────────────────────── */}
      {match.statistics && (
        <Card>
          <CardHeader
            title="Match Statistics"
            icon={<BarChart3 className="w-4 h-4" />}
          />
          <MatchStatsBars statistics={match.statistics as Record<string, unknown>[]} />
        </Card>
      )}

      {/* ── Lineups (if available) ───────────────────────────────────────── */}
      {match.lineups && (
        <Card>
          <CardHeader title="Lineups" icon={<User className="w-4 h-4" />} />
          <p className="text-white/40 text-sm">
            Lineup data available — use Poster Studio to generate a lineup graphic.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            leftIcon={<Image className="w-4 h-4" />}
            onClick={() => navigate(`${ROUTES.STUDIOS.POSTER}?matchId=${match.id}&template=lineup`)}
          >
            Generate Lineup Graphic
          </Button>
        </Card>
      )}
    </div>
  );
}

function MatchStatsBars({
  statistics,
}: {
  statistics: Record<string, unknown>[];
}) {
  if (!statistics?.length) return null;

  const homeStats = (statistics[0] as { statistics?: { type: string; value: unknown }[] })?.statistics ?? [];
  const awayStats = (statistics[1] as { statistics?: { type: string; value: unknown }[] })?.statistics ?? [];

  const KEY_STATS = [
    'Ball Possession', 'Total Shots', 'Shots on Goal',
    'Corner Kicks', 'Fouls', 'Yellow Cards',
  ];

  return (
    <div className="space-y-4">
      {KEY_STATS.map((statName) => {
        const home = homeStats.find((s) => s.type === statName)?.value;
        const away = awayStats.find((s) => s.type === statName)?.value;
        if (home === undefined && away === undefined) return null;

        const h = parseFloat(String(home ?? '0').replace('%', '')) || 0;
        const a = parseFloat(String(away ?? '0').replace('%', '')) || 0;
        const total = h + a || 1;

        return (
          <div key={statName}>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-mono text-xs text-white font-semibold">{h}{String(home).includes('%') ? '%' : ''}</span>
              <span className="font-mono text-xs text-white/40">{statName}</span>
              <span className="font-mono text-xs text-white font-semibold">{a}{String(away).includes('%') ? '%' : ''}</span>
            </div>
            <div className="flex h-1.5 rounded-full overflow-hidden bg-white/8">
              <div
                className="bg-brand-accent rounded-full transition-all duration-700"
                style={{ width: `${(h / total) * 100}%` }}
              />
              <div
                className="bg-red-400 rounded-full transition-all duration-700"
                style={{ width: `${(a / total) * 100}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}