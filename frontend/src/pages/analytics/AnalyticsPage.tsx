import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from 'recharts';
import {
  Zap, Package, TrendingUp, Image as ImageIcon,
  FileText, Mic, Video, Award,
} from 'lucide-react';
import { useAnalyticsSummary } from '@hooks/useAnalytics';
import { useAuthStore } from '@store/auth.store';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { cn } from '@utils/cn';

const TYPE_LABELS: Record<string, string> = {
  script: 'Scripts',
  social_post: 'Social Posts',
  analysis: 'Analyses',
  report: 'Reports',
  poster: 'Posters',
  thumbnail: 'Thumbnails',
  wallpaper: 'Wallpapers',
  lineup: 'Lineups',
  player_motm: 'MOTM Graphics',
  result_card: 'Result Cards',
  voiceover: 'Voiceovers',
  video: 'Videos',
  media_pack: 'Media Packs',
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  script: <FileText className="w-4 h-4" />,
  poster: <ImageIcon className="w-4 h-4" />,
  voiceover: <Mic className="w-4 h-4" />,
  video: <Video className="w-4 h-4" />,
  media_pack: <Package className="w-4 h-4" />,
};

export default function AnalyticsPage() {
  const { data: summary, isLoading } = useAnalyticsSummary();
  const { user } = useAuthStore();

  const chartData = (summary?.last30Days ?? []).map((d) => ({
    date: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    assets: d.count,
  }));

  const byTypeEntries = Object.entries(summary?.byType ?? {}).sort((a, b) => b[1] - a[1]);
  const maxTypeCount = Math.max(...byTypeEntries.map(([, v]) => v), 1);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Analytics</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Your Production Stats
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Track your football content output and credit usage.
        </p>
      </div>

      {/* Top stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Assets',
            value: summary?.totalAssets ?? 0,
            icon: <Package className="w-4 h-4" />,
            color: 'text-sky-400',
            bg: 'bg-sky-500/10',
          },
          {
            label: 'Credits Used',
            value: summary?.creditsUsed ?? 0,
            icon: <Zap className="w-4 h-4" />,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
          },
          {
            label: 'Credits Remaining',
            value: user?.credits ?? 0,
            icon: <TrendingUp className="w-4 h-4" />,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
          },
          {
            label: 'Most Generated',
            value: TYPE_LABELS[summary?.topAssetType ?? ''] ?? 'None yet',
            icon: <Award className="w-4 h-4" />,
            color: 'text-purple-400',
            bg: 'bg-purple-500/10',
            isText: true,
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', stat.bg, stat.color)}>
              {stat.icon}
            </div>
            <p className={cn(
              'font-heading font-bold text-white mb-1',
              stat.isText ? 'text-base' : 'text-2xl'
            )}>
              {stat.value}
            </p>
            <p className="font-mono text-xs text-white/40">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* ── Activity Chart ──────────────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Content Generation Activity"
              description="Assets generated over the last 30 days"
              icon={<TrendingUp className="w-4 h-4" />}
            />
            {isLoading ? (
              <div className="h-72 rounded-xl bg-white/3 animate-pulse" />
            ) : chartData.length > 0 ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorAssets" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis
                      dataKey="date"
                      stroke="rgba(255,255,255,0.2)"
                      fontSize={11}
                      fontFamily="JetBrains Mono"
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="rgba(255,255,255,0.2)"
                      fontSize={11}
                      fontFamily="JetBrains Mono"
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#1B2430',
                        border: '1px solid rgba(255,255,255,0.08)',
                        borderRadius: '12px',
                        fontFamily: 'Inter',
                        fontSize: '12px',
                      }}
                      labelStyle={{ color: '#F8FAFC' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="assets"
                      stroke="#3B82F6"
                      strokeWidth={2}
                      fill="url(#colorAssets)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-72 flex flex-col items-center justify-center text-center">
                <TrendingUp className="w-8 h-8 text-white/10 mb-3" />
                <p className="font-body text-sm text-white/30">
                  No activity yet. Start generating content to see your stats.
                </p>
              </div>
            )}
          </Card>
        </div>

        {/* ── Breakdown by Type ────────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader
              title="Content Breakdown"
              description="By asset type"
              icon={<Package className="w-4 h-4" />}
            />
            {byTypeEntries.length > 0 ? (
              <div className="space-y-4">
                {byTypeEntries.map(([type, count]) => (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-white/40">
                          {TYPE_ICONS[type] ?? <FileText className="w-4 h-4" />}
                        </span>
                        <span className="font-body text-sm text-white/70">
                          {TYPE_LABELS[type] ?? type}
                        </span>
                      </div>
                      <span className="font-heading font-bold text-white text-sm">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-brand-accent transition-all duration-700"
                        style={{ width: `${(count / maxTypeCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <p className="font-body text-sm text-white/30">
                  No content generated yet
                </p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* ── Plan usage ────────────────────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="Plan & Credit Usage"
          icon={<Zap className="w-4 h-4" />}
          action={<Badge variant={user?.plan === 'free' ? 'default' : 'pro'}>{user?.plan?.toUpperCase()}</Badge>}
        />
        <div className="flex items-center gap-6 flex-wrap">
          <div>
            <p className="font-heading font-bold text-white text-3xl">
              {user?.credits ?? 0}
            </p>
            <p className="font-mono text-xs text-white/40 mt-1">Credits Remaining</p>
          </div>
          <div className="flex-1 min-w-[200px]">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs text-white/40">Usage this period</span>
              <span className="font-mono text-xs text-white/40">
                {summary?.creditsUsed ?? 0} used
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/8 overflow-hidden">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-brand-accent to-sky-400 transition-all duration-700"
                style={{
                  width: `${Math.min(
                    ((summary?.creditsUsed ?? 0) / ((summary?.creditsUsed ?? 0) + (user?.credits ?? 1))) * 100,
                    100
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}