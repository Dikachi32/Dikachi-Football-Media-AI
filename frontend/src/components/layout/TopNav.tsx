import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, ChevronDown, LogOut, Settings, User, X, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@store/auth.store';
import { useNotifications } from '@hooks/useNotifications';
import { cn } from '@utils/cn';
import { Badge } from '@components/ui/Badge';
import { Button } from '@components/ui/Button';
import { ROUTES } from '@utils/constants';
import { formatRelativeTime } from '@utils/format';

const NOTIF_ICONS: Record<string, string> = {
  generation_complete: '✅',
  generation_failed:   '❌',
  generation_started:  '⚙️',
  match_update:        '⚽',
  credits_low:         '⚡',
  info:                'ℹ️',
};

export default function TopNav() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const {
    notifications,
    unreadCount,
    markAllRead,
    markRead,
    clearAll,
    removeNotification,
  } = useNotifications();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.AUTH.LOGIN);
  };

  const planBadgeVariant =
    user?.plan === 'pro' || user?.plan === 'agency' ? 'pro' : 'default';

  return (
    <header className="h-16 border-b border-white/8 bg-brand-primary/80 backdrop-blur-sm sticky top-0 z-30 flex items-center px-6 gap-4">

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className={cn(
          'flex items-center gap-2 h-9 rounded-input border transition-all duration-150 bg-surface-raised px-3',
          searchFocused ? 'border-brand-accent/40' : 'border-white/8'
        )}>
          <Search className="w-4 h-4 text-white/30 shrink-0" />
          <input
            type="text"
            placeholder="Search teams, players, matches..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="flex-1 bg-transparent font-body text-sm text-white placeholder:text-white/25 focus:outline-none min-w-0"
          />
          <kbd className="hidden sm:inline-flex items-center gap-0.5 font-mono text-2xs text-white/20 bg-white/5 border border-white/8 rounded px-1.5 py-0.5">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right items */}
      <div className="flex items-center gap-2 ml-auto">

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-accent" />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-80 rounded-modal bg-surface-raised border border-white/8 shadow-card z-50 overflow-hidden"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-white/8">
                    <div className="flex items-center gap-2">
                      <p className="font-heading font-semibold text-white text-sm">
                        Notifications
                      </p>
                      {unreadCount > 0 && (
                        <Badge variant="accent">{unreadCount}</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="flex items-center gap-1 text-xs text-white/40 hover:text-white/70 transition-colors"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                      {notifications.length > 0 && (
                        <button
                          onClick={clearAll}
                          className="ml-2 w-6 h-6 rounded-lg flex items-center justify-center text-white/30 hover:text-white/60 hover:bg-white/5 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* List */}
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Bell className="w-8 h-8 text-white/10 mb-2" />
                        <p className="font-body text-sm text-white/30">No notifications yet</p>
                        <p className="font-mono text-xs text-white/20 mt-1">
                          Generate content to see updates here
                        </p>
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => markRead(notif.id)}
                          className={cn(
                            'flex items-start gap-3 px-4 py-3 border-b border-white/5 cursor-pointer hover:bg-white/3 transition-colors group',
                            !notif.read && 'bg-white/2'
                          )}
                        >
                          <span className="text-base shrink-0 mt-0.5">
                            {NOTIF_ICONS[notif.type] ?? 'ℹ️'}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="font-body text-sm text-white/80 leading-snug">
                              {notif.message}
                            </p>
                            <p className="font-mono text-xs text-white/30 mt-0.5">
                              {formatRelativeTime(notif.timestamp)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {!notif.read && (
                              <div className="w-1.5 h-1.5 rounded-full bg-brand-accent" />
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeNotification(notif.id);
                              }}
                              className="w-5 h-5 rounded flex items-center justify-center text-white/20 hover:text-white/60 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Profile dropdown */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
            className="flex items-center gap-2.5 h-9 pl-1 pr-2.5 rounded-xl hover:bg-white/5 transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-brand-accent flex items-center justify-center shrink-0">
              <span className="font-heading font-bold text-white text-xs">
                {user?.name?.[0]?.toUpperCase() ?? 'U'}
              </span>
            </div>
            <div className="hidden md:block text-left">
              <p className="font-body text-sm font-medium text-white leading-tight truncate max-w-[120px]">
                {user?.name}
              </p>
            </div>
            <ChevronDown className={cn('w-3.5 h-3.5 text-white/40 transition-transform duration-150', profileOpen && 'rotate-180')} />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-56 rounded-modal bg-surface-raised border border-white/8 shadow-card z-50 overflow-hidden"
                >
                  <div className="px-4 py-3 border-b border-white/8">
                    <p className="font-body text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="font-body text-xs text-white/40 truncate mt-0.5">{user?.email}</p>
                    <div className="mt-2">
                      <Badge variant={planBadgeVariant} dot>
                        {user?.plan?.toUpperCase()} PLAN
                      </Badge>
                    </div>
                  </div>

                  <div className="p-1.5">
                    {[
                      { label: 'Profile', icon: <User className="w-4 h-4" />, href: ROUTES.SETTINGS },
                      { label: 'Settings', icon: <Settings className="w-4 h-4" />, href: ROUTES.SETTINGS },
                    ].map((item) => (
                      <button
                        key={item.label}
                        onClick={() => { navigate(item.href); setProfileOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-colors font-body text-sm"
                      >
                        {item.icon} {item.label}
                      </button>
                    ))}
                    <div className="border-t border-white/8 mt-1 pt-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-brand-error/80 hover:text-brand-error hover:bg-brand-error/5 transition-colors font-body text-sm"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}