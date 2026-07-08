import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Zap, Users, Calendar, BarChart3, FileText, Image } from 'lucide-react';
import { useTeam, usePlayers, useMatches } from '@hooks/useFootballData';
import { FormGuide } from '@components/football/FormGuide';
import { MatchCard } from '@components/football/MatchCard';
import { PlayerCard } from '@components/football/PlayerCard';
import { Button } from '@components/ui/Button';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import PageLoader from '@components/ui/PageLoader';
import { ROUTES } from '@utils/constants';
import type { Match, Player } from '@/types';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  { id: 'squad', label: 'Squad', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'matches', label: 'Matches', icon: <Calendar className="w-3.5 h-3.5" /> },
];

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const teamId = parseInt(id ?? '0');
  const { data: team, isLoading } = useTeam(teamId);
  const { data: playersData } = usePlayers({ teamId });
  const { data: matchesData } = useMatches({ teamId, limit: 6 });

  const players = (playersData as { data: Player[] } | undefined)?.data ?? [];
  const matches = (matchesData as { data: Match[] } | undefined)?.data ?? [];

  if (isLoading) return <PageLoader />;
  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center min-h-96 text-center">
        <p className="font-heading font-semibold text-white/60 text-lg mb-4">Team not found</p>
        <Button onClick={() => navigate(ROUTES.TEAMS)} variant="secondary">← Back to Teams</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      <button
        onClick={() => navigate(ROUTES.TEAMS)}
        className="flex items-center gap-2 text-white/40 hover:text-white/70 transition-colors font-body text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Teams
      </button>

      {/* Team Hero */}
      <div
        className="relative overflow-hidden rounded-card border border-white/8 p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #0D1422 0%, #1B2430 100%)' }}
      >
        <div className="flex items-start justify-between flex-wrap gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
              {team.logo ? (
                <img src={team.logo} alt={team.name} className="w-16 h-16 object-contain" />
              ) : (
                <span className="font-heading font-bold text-white/30 text-3xl">{team.name?.[0]}</span>
              )}
            </div>
            <div>
              <h1 className="font-heading font-bold text-white text-2xl md:text-3xl mb-2">
                {team.name}
              </h1>
              <div className="flex items-center gap-2 flex-wrap">
                {team.country && <Badge variant="default">{team.country}</Badge>}
                {team.competition && (
                  <Badge variant="accent">
                    {team.competition.flag} {team.competition.name}
                  </Badge>
                )}
                {team.founded && (
                  <span className="font-mono text-xs text-white/30">
                    Est. {team.founded}
                  </span>
                )}
              </div>
              {team.recentForm && (
                <div className="mt-3">
                  <FormGuide form={team.recentForm} />
                </div>
              )}
            </div>
          </div>

          {/* Quick generate */}
          <div className="flex flex-col gap-2">
            <Button
              variant="primary"
              size="sm"
              leftIcon={<FileText className="w-4 h-4" />}
              onClick={() => navigate(`${ROUTES.STUDIOS.CONTENT}?teamId=${team.id}`)}
            >
              Write Team Script
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Image className="w-4 h-4" />}
              onClick={() => navigate(`${ROUTES.STUDIOS.POSTER}?teamId=${team.id}`)}
            >
              Team Poster
            </Button>
          </div>
        </div>

        {/* Stadium */}
        {team.stadium && (
          <div className="mt-6 pt-4 border-t border-white/8 flex items-center gap-3">
            <span className="font-mono text-xs text-white/30 uppercase tracking-widest">Stadium</span>
            <span className="font-body text-sm text-white/60">{team.stadium}</span>
            {team.stadiumCapacity && (
              <span className="font-mono text-xs text-white/25">
                · Capacity {team.stadiumCapacity.toLocaleString()}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-raised border border-white/8 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body transition-all ${
              activeTab === tab.id
                ? 'bg-brand-accent text-white'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Matches Played', value: (team.statistics as Record<string,unknown>)?.played ?? '-' },
            { label: 'Wins', value: (team.statistics as Record<string,unknown>)?.wins ?? '-' },
            { label: 'Goals Scored', value: (team.statistics as Record<string,unknown>)?.goalsFor ?? '-' },
          ].map((s) => (
            <Card key={s.label} className="text-center py-6">
              <p className="font-heading font-bold text-white text-3xl mb-1">{String(s.value)}</p>
              <p className="font-mono text-xs text-white/40 uppercase tracking-widest">{s.label}</p>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'squad' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {players.length > 0
            ? players.map((p) => (
                <PlayerCard
                  key={p.id}
                  player={p}
                  onGenerate={() => navigate(`${ROUTES.STUDIOS.CONTENT}?playerId=${p.id}`)}
                />
              ))
            : (
              <div className="col-span-full text-center py-12">
                <p className="text-white/30 text-sm">No squad data available</p>
              </div>
            )}
        </div>
      )}

      {activeTab === 'matches' && (
        <div className="space-y-3">
          {matches.length > 0
            ? matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  showCompetition
                  onGenerate={(m) => navigate(`${ROUTES.STUDIOS.CONTENT}?matchId=${m.id}`)}
                />
              ))
            : (
              <div className="text-center py-12">
                <p className="text-white/30 text-sm">No recent matches available</p>
              </div>
            )}
        </div>
      )}
    </div>
  );
}