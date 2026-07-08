import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Calendar, Search,
  Download, Zap,
} from 'lucide-react';
import { cn } from '@utils/cn';
import { ROUTES } from '@utils/constants';

const NAV_ITEMS = [
  {
    label: 'Home',
    href: ROUTES.DASHBOARD,
    icon: <LayoutDashboard className="w-5 h-5" />,
    exact: true,
  },
  {
    label: 'Research',
    href: ROUTES.RESEARCH,
    icon: <Search className="w-5 h-5" />,
  },
  {
    label: 'Generate',
    href: ROUTES.STUDIOS.CONTENT,
    icon: <Zap className="w-5 h-5" />,
    featured: true,
  },
  {
    label: 'Matches',
    href: ROUTES.MATCHES,
    icon: <Calendar className="w-5 h-5" />,
  },
  {
    label: 'Downloads',
    href: ROUTES.DOWNLOADS,
    icon: <Download className="w-5 h-5" />,
  },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        background: 'rgba(11,15,25,0.95)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex items-center justify-around px-2 pt-2 pb-1">
        {NAV_ITEMS.map((item) => {
          const isActive = item.exact
            ? location.pathname === item.href
            : location.pathname.startsWith(item.href);

          if (item.featured) {
            return (
              <NavLink
                key={item.href}
                to={item.href}
                className="flex flex-col items-center -mt-5"
              >
                <div
                  className={cn(
                    'w-14 h-14 rounded-2xl flex items-center justify-center shadow-glow transition-all duration-150',
                    isActive
                      ? 'bg-brand-accent scale-105'
                      : 'bg-brand-accent/90 hover:bg-brand-accent'
                  )}
                >
                  <span className="text-white">{item.icon}</span>
                </div>
                <span className="font-mono text-2xs text-white/50 mt-1">
                  {item.label}
                </span>
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.href}
              to={item.href}
              className="flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-all"
            >
              <span
                className={cn(
                  'transition-colors duration-150',
                  isActive ? 'text-brand-accent' : 'text-white/35'
                )}
              >
                {item.icon}
              </span>
              <span
                className={cn(
                  'font-mono text-2xs transition-colors duration-150',
                  isActive ? 'text-brand-accent' : 'text-white/30'
                )}
              >
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-brand-accent" />
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}