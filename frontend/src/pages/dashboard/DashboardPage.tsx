import { motion } from 'framer-motion';
import {
  Zap,
  TrendingUp,
  Image,
  Video,
  Mic,
  Package,
  FileText,
  Trophy,
  Calendar,
  ArrowRight,
  Flame,
  Clock,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@store/auth.store';
import { Card } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { ROUTES, CREDIT_COSTS, COMPETITIONS } from '@utils/constants';
import { formatCredits } from '@utils/format';

// ─── Quick Generate Actions ───────────────────────────────────────────────────

const QUICK_ACTIONS = [
  {
    label: 'Generate Poster',
    description: 'Match, player or wallpaper graphics',
    href: ROUTES.STUDIOS.POSTER,
    icon: <Image className="w-5 h-5" />,
    credits: CREDIT_COSTS.poster,
    color: 'from-blue-500/15 to-blue-600/5',
    border: 'border-blue-500/20',
    iconColor: 'text-blue-400',
  },
  {
    label: 'Write Script',
    description: 'YouTube, TikTok, Facebook scripts',
    href: ROUTES.STUDIOS.CONTENT,
    icon: <FileText className="w-5 h-5" />,
    credits: CREDIT_COSTS.script,
    color: 'from-emerald-500/15 to-emerald-600/5',
    border: 'border-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    label: 'Generate Voiceover',
    description: 'Sports commentary & narration',
    href: ROUTES.STUDIOS.VOICE,
    icon: <Mic className="w-5 h-5" />,
    credits: CREDIT_COSTS.voiceover,
    color: 'from-purple-500/15 to-purple-600/5',
    border: 'border-purple-500/20',
    iconColor: 'text-purple-400',
  },
  {
    label: 'Generate Video',
    description: 'Shorts, Reels & full videos',
    href: ROUTES.STUDIOS.VIDEO,
    icon: <Video className="w-5 h-5" />,
    credits: CREDIT_COSTS.video,
    color: 'from-amber-500/15 to-amber-600/5',
    border: 'border-amber-500/20',
    iconColor: 'text-amber-400',
  },
  {
    label: 'Full Media Pack',
    description: 'Poster + Script + Voice + Video',
    href: ROUTES.STUDIOS.MEDIA_PACK,
    icon: <Package className="w-5 h-5" />,
    credits: CREDIT_COSTS.media_pack,
    color: 'from-sky-500/15 to-sky-600/5',
    border: 'border-sky-500/20',
    iconColor: 'text-sky-400',
    featured: true,
  },
];

// ─── Stats ────────────────────────────────────────────────────────────────────

const STAT_CARDS = [
  { label: 'Posters Generated', value: '0', icon: <Image className="w-4 h-4" />, color: 'text-blue-400' },
  { label: 'Videos Created', value: '0', icon: <Video className="w-4 h-4" />, color: 'text-amber-400' },
  { label: 'Scripts Written', value: '0', icon: <FileText className="w-4 h-4" />, color: 'text-emerald-400' },
  { label: 'Voiceovers Made', value: '0', icon: <Mic className="w-4 h-4" />, color: 'text-purple-400' },
];

// ─── Featured Competitions ────────────────────────────────────────────────────

const FEATURED_COMPETITIONS = COMPETITIONS.slice(0, 6);

// ─── Component ────────────────────────────────────────────────────────────────

const stagger = {
  container: {
    animate: { transition: { staggerChildren: 0.06 } },
  },
  item: {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
  },
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const firstName = user?.name?.split(' ')[0] ?? 'Creator';
  const creditPct = Math.min(((user?.credits ?? 0) / 2000) * 100, 100);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">

      {/* ── Welcome Banner ──────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-card border border-white/8 p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #0F1829 0%, #1B2430 100%)' }}
      >
        {/* Background pitch lines */}
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '100% 40px',
          }}
        />
        {/* Accent glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-accent/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Flame className="w-4 h-4 text-brand-accent" />
              <span className="font-mono text-xs text-brand-accent uppercase tracking-widest">
                Matchday Ready
              </span>
            </div>
            <h1 className="font-heading font-bold text-white text-2xl md:text-3xl mb-2">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-white/50 text-sm max-w-md">
              Your football media operating system is ready. Select a match, competition,
              or player and generate professional content instantly.
            </p>
          </div>

          {/* Credits widget */}
          <div className="shrink-0 w-full md:w-64 bg-white/5 border border-white/8 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-brand-accent" />
                <span className="font-mono text-xs text-white/60 uppercase tracking-widest">
                  Credits
                </span>
              </div>
              <Badge variant={user?.plan === 'free' ? 'default' : 'pro'}>
                {user?.plan?.toUpperCase()}
              </Badge>
            </div>
            <p className="font-heading font-bold text-white text-3xl mb-2">
              {formatCredits(user?.credits ?? 0)}
            </p>
            <div className="w-full bg-white/8 rounded-full h-1.5 mb-3">
              <div
                className="bg-brand-accent rounded-full h-1.5 transition-all duration-700"
                style={{ width: `${creditPct}%` }}
              />
            </div>
            <Button
              variant="outline"
              size="sm"
              fullWidth
              onClick={() => navigate(ROUTES.BILLING)}
            >
              Get More Credits
            </Button>
          </div>
        </div>
      </motion.div>

      {/* ── Stats Row ──────────────────────────────────────────────────── */}
      <motion.div
        variants={stagger.container}
        initial="initial"
        animate="animate"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {STAT_CARDS.map((stat) => (
          <motion.div key={stat.label} variants={stagger.item}>
            <Card className="flex items-center gap-4">
              <div className={`shrink-0 ${stat.color}`}>{stat.icon}</div>
              <div className="min-w-0">
                <p className="font-heading font-bold text-white text-2xl">
                  {stat.value}
                </p>
                <p className="font-body text-xs text-white/40 truncate">
                  {stat.label}
                </p>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Quick Generate ─────────────────────────────────────────────── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="label-mono mb-1">Quick Generate</p>
            <h2 className="font-heading font-semibold text-white text-lg">
              What do you want to create today?
            </h2>
          </div>
          <Link
            to={ROUTES.STUDIOS.MEDIA_PACK}
            className="hidden md:flex items-center gap-1.5 text-sm text-brand-accent 
                     hover:text-blue-400 transition-colors font-body"
          >
            Full Media Pack
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <motion.div
          variants={stagger.container}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4"
        >
          {QUICK_ACTIONS.map((action) => (
            <motion.div key={action.label} variants={stagger.item}>
              <Link
                to={action.href}
                className={`
                  group relative flex flex-col p-5 rounded-card border transition-all duration-200
                  bg-gradient-to-br ${action.color} ${action.border}
                  hover:scale-[1.02] hover:shadow-card
                  ${action.featured ? 'ring-1 ring-sky-500/20 xl:col-span-1' : ''}
                `}
              >
                {action.featured && (
                  <span className="absolute top-3 right-3 font-mono text-2xs text-sky-400 
                                   bg-sky-400/10 border border-sky-400/20 px-2 py-0.5 rounded-full">
                    FEATURED
                  </span>
                )}
                <div className={`mb-3 ${action.iconColor}`}>{action.icon}</div>
                <p className="font-heading font-semibold text-white text-sm mb-1">
                  {action.label}
                </p>
                <p className="font-body text-xs text-white/40 mb-3 flex-1">
                  {action.description}
                </p>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3 text-white/30" />
                  <span className="font-mono text-2xs text-white/30">
                    {action.credits} credit{action.credits !== 1 ? 's' : ''}
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── Bottom grid ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Competitions Quick Access */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="label-mono mb-1">Competitions</p>
              <h2 className="font-heading font-semibold text-white text-base">
                Select a league to start
              </h2>
            </div>
            <Link
              to={ROUTES.COMPETITIONS}
              className="flex items-center gap-1.5 text-xs text-brand-accent 
                       hover:text-blue-400 transition-colors font-mono"
            >
              All competitions
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <Card padding="none">
            <div className="divide-y divide-white/5">
              {FEATURED_COMPETITIONS.map((comp) => (
                <Link
                  key={comp.id}
                  to={`${ROUTES.COMPETITIONS}?id=${comp.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-white/3 
                           transition-colors group"
                >
                  <span className="text-xl shrink-0">{comp.flag}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-medium text-white/80 
                                group-hover:text-white truncate transition-colors">
                      {comp.name}
                    </p>
                    <p className="font-body text-xs text-white/30">{comp.country}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-white/20 group-hover:text-brand-accent 
                                       transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          </Card>
        </div>

        {/* Upcoming Matches + Recent Activity */}
        <div className="space-y-6">
          {/* Upcoming Matches */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="label-mono mb-1">Upcoming Matches</p>
                <h2 className="font-heading font-semibold text-white text-base">
                  Create content for today's games
                </h2>
              </div>
              <Link
                to={ROUTES.MATCHES}
                className="flex items-center gap-1.5 text-xs text-brand-accent 
                         hover:text-blue-400 transition-colors font-mono"
              >
                All matches
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <Card>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 
                              flex items-center justify-center mb-3">
                  <Calendar className="w-5 h-5 text-white/30" />
                </div>
                <p className="font-body text-sm text-white/40 mb-3">
                  Connect your competitions to see today's matches here
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate(ROUTES.MATCHES)}
                >
                  Browse Matches
                </Button>
              </div>
            </Card>
          </div>

          {/* Recent Generations */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="label-mono mb-1">Recent Generations</p>
                <h2 className="font-heading font-semibold text-white text-base">
                  Your latest content
                </h2>
              </div>
              <Link
                to={ROUTES.DOWNLOADS}
                className="flex items-center gap-1.5 text-xs text-brand-accent 
                         hover:text-blue-400 transition-colors font-mono"
              >
                All downloads
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            <Card>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/8 
                              flex items-center justify-center mb-3">
                  <TrendingUp className="w-5 h-5 text-white/30" />
                </div>
                <p className="font-body text-sm text-white/40 mb-1">
                  Nothing generated yet
                </p>
                <p className="font-body text-xs text-white/25">
                  Your generated posters, scripts and videos will appear here
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* ── What Can You Create Banner ─────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="rounded-card border border-white/8 p-6 md:p-8"
        style={{ background: 'linear-gradient(135deg, #0F1829 0%, #141E2E 100%)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Trophy className="w-4 h-4 text-brand-accent" />
          <p className="label-mono text-brand-accent">Production Workflows</p>
        </div>
        <h2 className="font-heading font-bold text-white text-xl mb-2">
          One platform. Every football content format.
        </h2>
        <p className="text-white/40 text-sm mb-6 max-w-2xl">
          From match analysis to viral TikTok scripts, from lineup graphics to full 
          commentary voiceovers — everything your football media workflow demands.
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            'Match Preview', 'Match Report', 'Tactical Analysis', 'Player Analysis',
            'Lineup Graphic', 'Player MOTM', 'Result Graphic', 'Wallpaper',
            'TikTok Script', 'YouTube Script', 'Blog Article', 'Instagram Caption',
            'Sports Commentary', 'Match Voiceover', 'Highlights Video', 'Full Media Pack',
          ].map((tag) => (
            <span
              key={tag}
              className="font-mono text-xs px-2.5 py-1 rounded-full bg-white/5 
                       border border-white/8 text-white/40"
            >
              {tag}
            </span>
          ))}
        </div>
      </motion.div>

    </div>
  );
}