import { usePrefetch } from '@hooks/usePrefetch';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Search,
  Trophy,
  Calendar,
  Users,
  User,
  Image,
  Video,
  Mic,
  FileText,
  Package,
  Download,
  BarChart3,
  CreditCard,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
  Zap,
  Globe,
} from 'lucide-react';
import { cn } from '@utils/cn';
import { useAuthStore } from '@store/auth.store';
import { useUIStore } from '@store/ui.store';
import { formatCredits } from '@utils/format';
import { ROUTES } from '@utils/constants';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  adminOnly?: boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      {
        label: 'Dashboard',
        href: ROUTES.DASHBOARD,
        icon: <LayoutDashboard className="w-4 h-4" />,
      },
      {
        label: 'Research Center',
        href: ROUTES.RESEARCH,
        icon: <Search className="w-4 h-4" />,
      },
    ],
  },
  {
    label: 'Football',
    items: [
      {
        label: 'Competitions',
        href: ROUTES.COMPETITIONS,
        icon: <Trophy className="w-4 h-4" />,
      },
      {
        label: 'Matches',
        href: ROUTES.MATCHES,
        icon: <Calendar className="w-4 h-4" />,
      },
      {
        label: 'Teams',
        href: ROUTES.TEAMS,
        icon: <Users className="w-4 h-4" />,
      },
      {
        label: 'Players',
        href: ROUTES.PLAYERS,
        icon: <User className="w-4 h-4" />,
      },
    ],
  },
  {
    label: 'Create',
    items: [
      {
        label: 'Poster Studio',
        href: ROUTES.STUDIOS.POSTER,
        icon: <Image className="w-4 h-4" />,
      },
      {
        label: 'Video Studio',
        href: ROUTES.STUDIOS.VIDEO,
        icon: <Video className="w-4 h-4" />,
      },
      {
        label: 'Voice Studio',
        href: ROUTES.STUDIOS.VOICE,
        icon: <Mic className="w-4 h-4" />,
      },
      {
        label: 'Content Studio',
        href: ROUTES.STUDIOS.CONTENT,
        icon: <FileText className="w-4 h-4" />,
      },
      {
        label: 'Media Pack',
        href: ROUTES.STUDIOS.MEDIA_PACK,
        icon: <Package className="w-4 h-4" />,
        badge: 'PRO',
      },
      {
        label: 'Publishing',
        href: ROUTES.STUDIOS.PUBLISHING,
        icon: <Globe className="w-4 h-4" />,
        badge: 'SOON',
      },
    ],
  },
  {
    label: 'Manage',
    items: [
      {
        label: 'Downloads',
        href: ROUTES.DOWNLOADS,
        icon: <Download className="w-4 h-4" />,
      },
      {
        label: 'Analytics',
        href: ROUTES.ANALYTICS,
        icon: <BarChart3 className="w-4 h-4" />,
      },
      {
        label: 'Billing',
        href: ROUTES.BILLING,
        icon: <CreditCard className="w-4 h-4" />,
      },
      {
        label: 'Settings',
        href: ROUTES.SETTINGS,
        icon: <Settings className="w-4 h-4" />,
      },
      {
        label: 'Admin',
        href: ROUTES.ADMIN,
        icon: <Shield className="w-4 h-4" />,
        adminOnly: true,
      },
    ],
  },
];

export default function Sidebar() {
  const location = useLocation();
  const { user } = useAuthStore();
  const { sidebarCollapsed, toggleSidebarCollapsed } = useUIStore();
  const {
    prefetchCompetitions,
    prefetchTodaysMatches,
  } = usePrefetch();

  // Map routes to their prefetch functions — called on mouse hover
  const PREFETCH_MAP: Record<string, () => void> = {
    [ROUTES.COMPETITIONS]: prefetchCompetitions,
    [ROUTES.MATCHES]:      prefetchTodaysMatches,
    [ROUTES.RESEARCH]:     prefetchCompetitions,
  };

  const isActive = (href: string) =>
    href === ROUTES.DASHBOARD
      ? location.pathname === href
      : location.pathname.startsWith(href);

  return (
    <motion.aside
      animate={{ width: sidebarCollapsed ? 64 : 280 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-screen bg-brand-primary border-r border-white/8
                 flex flex-col z-40 overflow-hidden"
    >
      {/* ── Logo ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-white/8 shrink-0">
        <AnimatePresence mode="wait">
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-accent flex items-center justify-center shrink-0">
                <span className="font-heading font-bold text-white text-sm">D</span>
              </div>
              <div className="min-w-0">
                <p className="font-heading font-bold text-white text-sm leading-tight truncate">
                  DFM AI
                </p>
                <p className="font-mono text-2xs text-white/40 uppercase tracking-widest truncate">
                  Football Media
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {sidebarCollapsed && (
          <div className="w-8 h-8 rounded-lg bg-brand-accent flex items-center justify-center mx-auto">
            <span className="font-heading font-bold text-white text-sm">D</span>
          </div>
        )}

        {!sidebarCollapsed && (
          <button
            onClick={toggleSidebarCollapsed}
            className="w-6 h-6 rounded-lg flex items-center justify-center text-white/40
                     hover:text-white hover:bg-white/5 transition-colors shrink-0"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Collapsed expand button */}
      {sidebarCollapsed && (
        <button
          onClick={toggleSidebarCollapsed}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-surface-raised border border-white/8
                   flex items-center justify-center text-white/40 hover:text-white z-50"
        >
          <ChevronRight className="w-3 h-3" />
        </button>
      )}

      {/* ── Navigation ───────────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {NAV_GROUPS.map((group) => {
          const visibleItems = group.items.filter(
            (item) => !item.adminOnly || user?.role === 'admin'
          );
          if (visibleItems.length === 0) return null;

          return (
            <div key={group.label} className="mb-6">
              {!sidebarCollapsed && (
                <p className="font-mono text-2xs uppercase tracking-widest text-white/25 px-3 mb-2">
                  {group.label}
                </p>
              )}

              {visibleItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  title={sidebarCollapsed ? item.label : undefined}
                  // Prefetch data on hover so the destination page feels instant
                  onMouseEnter={() => PREFETCH_MAP[item.href]?.()}
                  className={cn(
                    'flex items-center gap-3 h-9 px-3 rounded-xl mb-0.5',
                    'font-body text-sm transition-all duration-150',
                    'group relative',
                    isActive(item.href)
                      ? 'bg-brand-accent/15 text-white border border-brand-accent/20'
                      : 'text-white/50 hover:text-white/80 hover:bg-white/5',
                    sidebarCollapsed && 'justify-center px-2'
                  )}
                >
                  <span
                    className={cn(
                      'shrink-0',
                      isActive(item.href) ? 'text-brand-accent' : ''
                    )}
                  >
                    {item.icon}
                  </span>

                  <AnimatePresence mode="wait">
                    {!sidebarCollapsed && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.1 }}
                        className="truncate flex-1"
                      >
                        {item.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {!sidebarCollapsed && item.badge && (
                    <span className="font-mono text-2xs px-1.5 py-0.5 rounded bg-brand-accent/20 text-brand-accent border border-brand-accent/20">
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          );
        })}
      </nav>

      {/* ── Credits widget ────────────────────────────────────────────────── */}
      <AnimatePresence>
        {!sidebarCollapsed && user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-3 border-t border-white/8 shrink-0"
          >
            <div className="rounded-xl bg-surface-raised border border-white/8 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-brand-accent" />
                  <span className="font-mono text-xs text-white/60 uppercase tracking-widest">
                    Credits
                  </span>
                </div>
                <span className="font-heading font-bold text-white text-sm">
                  {formatCredits(user.credits)}
                </span>
              </div>
              <div className="w-full bg-white/8 rounded-full h-1.5">
                <div
                  className="bg-brand-accent rounded-full h-1.5 transition-all duration-500"
                  style={{
                    width: `${Math.min((user.credits / 2000) * 100, 100)}%`,
                  }}
                />
              </div>
              <p className="font-mono text-2xs text-white/30 mt-1.5 capitalize">
                {user.plan} plan
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}