import { useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, BarChart, Bar,
} from 'recharts';
import {
  Shield, Users, Package, Zap, DollarSign,
  Search, Trash2, MoreVertical, CheckCircle2, XCircle,
} from 'lucide-react';
import { useAdminOverview, useAdminUsers, useAdminAssets, useToggleUserStatus, useDeleteAssetAdmin, useUpdateUserAdmin } from '@hooks/useAdmin';
import { Card, CardHeader } from '@components/ui/Card';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { Input } from '@components/ui/Input';
import { cn } from '@utils/cn';
import { formatDate, formatRelativeTime } from '@utils/format';
import type { User, GeneratedAsset } from '@/types';

const TABS = [
  { id: 'overview', label: 'Overview', icon: <Shield className="w-3.5 h-3.5" /> },
  { id: 'users', label: 'Users', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'assets', label: 'Assets', icon: <Package className="w-3.5 h-3.5" /> },
];

const PLAN_COLORS: Record<string, string> = {
  free: '#64748B',
  creator: '#3B82F6',
  pro: '#A855F7',
  agency: '#F59E0B',
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center">
          <Shield className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <p className="label-mono mb-0.5">Admin Dashboard</p>
          <h1 className="font-heading font-bold text-white text-2xl">
            Platform Management
          </h1>
        </div>
        <Badge variant="error" className="ml-auto">ADMIN ONLY</Badge>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-surface-raised border border-white/8 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-body transition-all',
              activeTab === tab.id
                ? 'bg-brand-accent text-white'
                : 'text-white/50 hover:text-white/80'
            )}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'users' && <UsersTab />}
      {activeTab === 'assets' && <AssetsTab />}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// OVERVIEW TAB
// ─────────────────────────────────────────────────────────────────────────────

function OverviewTab() {
  const { data: overview, isLoading } = useAdminOverview();

  const newUsersChart = (overview?.newUsersLast30Days ?? []).map((d) => ({
    date: new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    users: d.count,
  }));

  const planEntries = Object.entries(overview?.usersByPlan ?? {});
  const assetEntries = Object.entries(overview?.assetsByType ?? {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([type, count]) => ({ type: type.replace(/_/g, ' '), count }));

  return (
    <div className="space-y-6">
      {/* Top stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: overview?.totalUsers ?? 0, icon: <Users className="w-4 h-4" />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Active Subscriptions', value: overview?.activeSubscriptions ?? 0, icon: <CheckCircle2 className="w-4 h-4" />, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Assets Generated', value: overview?.totalAssetsGenerated ?? 0, icon: <Package className="w-4 h-4" />, color: 'text-sky-400', bg: 'bg-sky-500/10' },
          { label: 'Est. Monthly Revenue', value: `$${overview?.revenueEstimateMonthly ?? 0}`, icon: <DollarSign className="w-4 h-4" />, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center mb-3', stat.bg, stat.color)}>
              {stat.icon}
            </div>
            <p className="font-heading font-bold text-white text-2xl mb-1">{stat.value}</p>
            <p className="font-mono text-xs text-white/40">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New users chart */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="New Users — Last 30 Days"
              icon={<Users className="w-4 h-4" />}
            />
            {isLoading ? (
              <div className="h-64 rounded-xl bg-white/3 animate-pulse" />
            ) : newUsersChart.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={newUsersChart}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ background: '#1B2430', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontFamily: 'Inter', fontSize: '12px' }}
                      labelStyle={{ color: '#F8FAFC' }}
                    />
                    <Area type="monotone" dataKey="users" stroke="#10B981" strokeWidth={2} fill="url(#colorUsers)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <p className="text-white/30 text-sm">No new users in the last 30 days</p>
              </div>
            )}
          </Card>
        </div>

        {/* Plan distribution */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader title="Users by Plan" icon={<Zap className="w-4 h-4" />} />
            <div className="space-y-3">
              {planEntries.map(([plan, count]) => {
                const total = overview?.totalUsers || 1;
                const pct = (count / total) * 100;
                return (
                  <div key={plan}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-xs text-white/60 uppercase">{plan}</span>
                      <span className="font-heading font-bold text-white text-sm">{count}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: PLAN_COLORS[plan] ?? '#3B82F6' }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>

      {/* Assets by type bar chart */}
      <Card>
        <CardHeader
          title="Platform-Wide Content Generation"
          description="Top asset types generated across all users"
          icon={<Package className="w-4 h-4" />}
        />
        {assetEntries.length > 0 ? (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={assetEntries}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="type" stroke="rgba(255,255,255,0.2)" fontSize={10} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} angle={-15} textAnchor="end" height={60} />
                <YAxis stroke="rgba(255,255,255,0.2)" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#1B2430', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', fontFamily: 'Inter', fontSize: '12px' }}
                  labelStyle={{ color: '#F8FAFC' }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-64 flex items-center justify-center">
            <p className="text-white/30 text-sm">No content generated yet</p>
          </div>
        )}
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// USERS TAB
// ─────────────────────────────────────────────────────────────────────────────

function UsersTab() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminUsers({ search: search || undefined, page, limit: 15 });
  const toggleStatus = useToggleUserStatus();
  const updateUser = useUpdateUserAdmin();

  const users = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 15);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="w-full sm:w-80">
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name or email..."
            leftIcon={<Search className="w-4 h-4" />}
            fullWidth
          />
        </div>
        <p className="font-mono text-xs text-white/40">{total} total users</p>
      </div>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                {['User', 'Plan', 'Credits', 'Role', 'Status', 'Joined', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-mono text-xs text-white/30 uppercase tracking-widest">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="px-4 py-3">
                      <div className="h-8 rounded-lg bg-white/3 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : (
                users.map((user) => (
                  <UserRow
                    key={user.id}
                    user={user}
                    onToggleStatus={() => toggleStatus.mutate({ id: user.id, active: !(user as User & { isActive?: boolean }).isActive })}
                    onPlanChange={(plan) => updateUser.mutate({ id: user.id, data: { plan } })}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-white/8">
            <p className="font-mono text-xs text-white/30">
              Page {page} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="xs" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="ghost" size="xs" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function UserRow({
  user, onToggleStatus, onPlanChange,
}: {
  user: User & { isActive?: boolean };
  onToggleStatus: () => void;
  onPlanChange: (plan: string) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isActive = user.isActive !== false;

  return (
    <tr className="border-b border-white/5 hover:bg-white/2 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-accent/15 flex items-center justify-center shrink-0">
            <span className="font-heading font-bold text-brand-accent text-xs">
              {user.name?.[0]?.toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-body text-sm text-white truncate">{user.name}</p>
            <p className="font-mono text-xs text-white/30 truncate">{user.email}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <select
          value={user.plan}
          onChange={(e) => onPlanChange(e.target.value)}
          className="bg-surface-overlay border border-white/8 rounded-lg text-xs font-mono text-white/70 px-2 py-1 focus:outline-none focus:border-brand-accent/40"
        >
          {['free', 'creator', 'pro', 'agency'].map((p) => (
            <option key={p} value={p}>{p.toUpperCase()}</option>
          ))}
        </select>
      </td>
      <td className="px-4 py-3">
        <span className="font-mono text-sm text-white">{user.credits}</span>
      </td>
      <td className="px-4 py-3">
        <Badge variant={user.role === 'admin' ? 'error' : 'default'}>
          {user.role?.toUpperCase()}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <Badge variant={isActive ? 'active' : 'error'} dot>
          {isActive ? 'Active' : 'Disabled'}
        </Badge>
      </td>
      <td className="px-4 py-3">
        <span className="font-mono text-xs text-white/40">{formatDate(user.createdAt)}</span>
      </td>
      <td className="px-4 py-3 text-right relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white/30 hover:text-white hover:bg-white/5 transition-colors"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-4 top-full mt-1 w-44 bg-surface-overlay border border-white/8 rounded-xl shadow-card z-50 p-1.5">
              <button
                onClick={() => { onToggleStatus(); setMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-body text-white/70 hover:bg-white/5 transition-colors"
              >
                {isActive ? <XCircle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                {isActive ? 'Deactivate' : 'Reactivate'}
              </button>
            </div>
          </>
        )}
      </td>
    </tr>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ASSETS TAB
// ─────────────────────────────────────────────────────────────────────────────

function AssetsTab() {
  const { data: assets, isLoading } = useAdminAssets(50);
  const deleteAsset = useDeleteAssetAdmin();

  return (
    <div className="space-y-4">
      <p className="font-mono text-xs text-white/40">
        {assets?.length ?? 0} most recent generations across all users
      </p>

      <Card padding="none">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                {['Asset', 'Type', 'User', 'Credits', 'Created', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-mono text-xs text-white/30 uppercase tracking-widest">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-4 py-3">
                      <div className="h-8 rounded-lg bg-white/3 animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : (
                (assets ?? []).map((asset: GeneratedAsset & { user?: User }) => (
                  <tr key={asset.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-body text-sm text-white truncate max-w-xs">{asset.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="default">{asset.type.replace(/_/g, ' ')}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-mono text-xs text-white/50">{asset.user?.email ?? '—'}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-white/40">{asset.creditsCost}cr</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-white/40">{formatRelativeTime(asset.createdAt)}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="xs"
                        leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-400" />}
                        onClick={() => deleteAsset.mutate(asset.id)}
                      >
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}