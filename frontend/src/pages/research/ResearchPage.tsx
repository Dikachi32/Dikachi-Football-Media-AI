import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, Trophy, Users, User, BarChart3,
  Zap, ArrowRight, Globe, Shield, TrendingUp,
  FileText, Mic, Image, Package,
} from 'lucide-react';
import { useCompetitions } from '@hooks/useFootballData';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { Badge } from '@components/ui/Badge';
import { ROUTES } from '@utils/constants';

// ─── Research Mode Cards ───────────────────────────────────────────────────────

const RESEARCH_MODES = [
  {
    id: 'match',
    label: 'Match Research',
    description: 'Deep dive into any match — stats, lineups, H2H, tactical analysis',
    icon: <BarChart3 className="w-6 h-6" />,
    color: 'from-blue-500/15 to-blue-600/5',
    border: 'border-blue-500/20',
    iconBg: 'bg-blue-500/10 text-blue-400',
    href: ROUTES.MATCHES,
    outputs: ['Match Analysis', 'Tactical Report', 'H2H Stats', 'Match Preview'],
  },
  {
    id: 'team',
    label: 'Team Research',
    description: 'Squad analysis, form guide, standings position, recent performances',
    icon: <Shield className="w-6 h-6" />,
    color: 'from-emerald-500/15 to-emerald-600/5',
    border: 'border-emerald-500/20',
    iconBg: 'bg-emerald-500/10 text-emerald-400',
    href: ROUTES.TEAMS,
    outputs: ['Team Analysis', 'Squad Report', 'Form Guide', 'Standings Data'],
  },
  {
    id: 'player',
    label: 'Player Research',
    description: 'Individual stats, career data, recent form, position analysis',
    icon: <User className="w-6 h-6" />,
    color: 'from-purple-500/15 to-purple-600/5',
    border: 'border-purple-500/20',
    iconBg: 'bg-purple-500/10 text-purple-400',
    href: ROUTES.PLAYERS,
    outputs: ['Player Profile', 'Performance Stats', 'Career Data', 'Player Spotlight'],
  },
  {
    id: 'competition',
    label: 'League Research',
    description: 'Standings, top scorers, fixtures, league-wide statistics',
    icon: <Trophy className="w-6 h-6" />,
    color: 'from-amber-500/15 to-amber-600/5',
    border: 'border-amber-500/20',
    iconBg: 'bg-amber-500/10 text-amber-400',
    href: ROUTES.COMPETITIONS,
    outputs: ['League Standings', 'Top Scorers', 'League Preview', 'Season Analysis'],
  },
];

// ─── What research produces ────────────────────────────────────────────────────

const RESEARCH_OUTPUTS = [
  { icon: <FileText className="w-4 h-4" />, label: 'Match Scripts', color: 'text-blue-400' },
  { icon: <Image className="w-4 h-4" />,    label: 'Match Posters', color: 'text-pink-400' },
  { icon: <Mic className="w-4 h-4" />,      label: 'Voiceovers',    color: 'text-purple-400' },
  { icon: <Package className="w-4 h-4" />,  label: 'Media Packs',   color: 'text-sky-400' },
  { icon: <Users className="w-4 h-4" />,    label: 'Team Analysis', color: 'text-emerald-400' },
  { icon: <BarChart3 className="w-4 h-4" />,label: 'Tactical Reports',color:'text-amber-400' },
];

// ─── Component ────────────────────────────────────────────────────────────────

const stagger = {
  container: { animate: { transition: { staggerChildren: 0.07 } } },
  item: { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } },
};

export default function ResearchPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const { data: competitions, isLoading } = useCompetitions();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`${ROUTES.MATCHES}?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-card border border-white/8 p-8"
        style={{ background: 'linear-gradient(135deg, #0D1422 0%, #1B2430 100%)' }}
      >
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-brand-accent/15 border border-brand-accent/25 flex items-center justify-center">
              <Search className="w-4 h-4 text-brand-accent" />
            </div>
            <span className="font-mono text-xs text-brand-accent uppercase tracking-widest">
              Research Center
            </span>
          </div>
          <h1 className="font-heading font-bold text-white text-3xl md:text-4xl mb-3">
            Football Intelligence Hub
          </h1>
          <p className="text-white/50 text-base max-w-xl mb-6">
            Research any match, team, player or competition and instantly convert
            that data into professional football content.
          </p>

          {/* Global search */}
          <form onSubmit={handleSearch} className="flex items-center gap-3 max-w-xl">
            <div className="flex-1">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search teams, players, competitions..."
                leftIcon={<Search className="w-4 h-4" />}
                fullWidth
              />
            </div>
            <Button type="submit" leftIcon={<Search className="w-4 h-4" />}>
              Research
            </Button>
          </form>
        </div>
      </motion.div>

      {/* ── Research Mode Cards ──────────────────────────────────────────── */}
      <div>
        <p className="label-mono mb-4">Research Modes</p>
        <motion.div
          variants={stagger.container}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {RESEARCH_MODES.map((mode) => (
            <motion.div key={mode.id} variants={stagger.item}>
              <div
                onClick={() => navigate(mode.href)}
                className={cn_research(mode)}
              >
                {/* Icon + label */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${mode.iconBg} ${mode.border}`}>
                    {mode.icon}
                  </div>
                  <ArrowRight className="w-4 h-4 text-white/25 group-hover:text-brand-accent transition-colors" />
                </div>

                <h3 className="font-heading font-semibold text-white text-base mb-2">
                  {mode.label}
                </h3>
                <p className="font-body text-sm text-white/40 mb-4 leading-relaxed">
                  {mode.description}
                </p>

                {/* Outputs */}
                <div className="flex flex-wrap gap-1.5">
                  {mode.outputs.map((o) => (
                    <span
                      key={o}
                      className="font-mono text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/8 text-white/40"
                    >
                      {o}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── Research → Content Pipeline ──────────────────────────────────── */}
      <Card>
        <div className="flex items-center gap-2 mb-6">
          <Zap className="w-4 h-4 text-brand-accent" />
          <p className="label-mono text-brand-accent">Research → Content Pipeline</p>
        </div>
        <p className="font-heading font-semibold text-white text-lg mb-2">
          Every piece of research becomes football content
        </p>
        <p className="text-white/40 text-sm mb-6 max-w-2xl">
          Select a match or team, run the research agent, then generate any of these
          content formats instantly — powered by OpenAI and Claude.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {RESEARCH_OUTPUTS.map((o) => (
            <div
              key={o.label}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/3 border border-white/5 text-center"
            >
              <span className={o.color}>{o.icon}</span>
              <span className="font-mono text-xs text-white/40">{o.label}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* ── Competitions Quick Access ─────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="label-mono mb-1">Start Research By Competition</p>
            <h2 className="font-heading font-semibold text-white text-lg">
              Choose a league or tournament
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
            onClick={() => navigate(ROUTES.COMPETITIONS)}
          >
            All competitions
          </Button>
        </div>

        {isLoading ? (
          <CompetitionsGridSkeleton />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
            {competitions?.slice(0, 7).map((comp) => (
              <motion.div
                key={comp.id}
                whileHover={{ y: -2, scale: 1.02 }}
                transition={{ duration: 0.15 }}
                onClick={() =>
                  navigate(`${ROUTES.COMPETITIONS}?id=${comp.id}`)
                }
                className="flex flex-col items-center gap-2 p-4 rounded-card bg-surface-raised border border-white/8 hover:border-white/15 cursor-pointer transition-all"
              >
                <span className="text-3xl">{comp.flag ?? '🏆'}</span>
                <p className="font-mono text-xs text-white/60 text-center leading-tight">
                  {comp.name}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function cn_research(mode: { color: string; border: string }) {
  return `group relative flex flex-col p-6 rounded-card border cursor-pointer transition-all duration-200 bg-gradient-to-br ${mode.color} ${mode.border} hover:scale-[1.01] hover:shadow-card`;
}

function CompetitionsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {Array.from({ length: 7 }).map((_, i) => (
        <div
          key={i}
          className="h-24 rounded-card bg-surface-raised border border-white/5 animate-pulse"
        />
      ))}
    </div>
  );
}