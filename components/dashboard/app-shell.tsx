'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  BarChart3,
  BedDouble,
  Bell,
  Boxes,
  CalendarCheck2,
  CalendarClock,
  CalendarDays,
  FlaskConical,
  FolderHeart,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Pill,
  Receipt,
  Search,
  Shield,
  ShieldCheck,
  Stethoscope,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/components/auth/auth-context';
import { useBranding } from '@/components/branding-provider';
import { useTheme } from '@/components/theme-provider';
import { useToast } from '@/components/ui/toast';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { navForRole, canAccessModule } from '@/lib/navigation';
import { ROLE_LABELS, type User } from '@/lib/types';

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  CalendarClock,
  HeartPulse,
  Stethoscope,
  FlaskConical,
  Pill,
  BedDouble,
  Receipt,
  Boxes,
  FolderHeart,
  CalendarDays,
  CalendarCheck2,
  BarChart3,
  Bell,
  Shield,
  ShieldCheck,
};

function Sidebar({
  user,
  mobileOpen,
  onClose,
}: {
  user: User;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const branding = useBranding();
  const { success } = useToast();
  const { theme } = useTheme();
  const isPurple = theme === 'purple';
  const isDark = theme === 'dark';
  const groups = navForRole(user.role);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const sidebarBg = isPurple ? 'bg-purple-600' : 'bg-slate-900';
  const sectionText = isPurple ? 'text-purple-200' : 'text-slate-500';
  const linkActive = isPurple ? 'bg-white/20 text-white' : 'bg-purple-600/15 text-purple-300';
  const linkInactive = isPurple
    ? 'text-purple-200 hover:bg-white/10 hover:text-white'
    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200';
  const iconInactive = isPurple ? 'text-purple-300' : 'text-slate-500';
  const borderColor = isPurple ? 'border-purple-500' : 'border-slate-800';
  const userBg = isPurple ? 'bg-white/20 text-purple-100' : 'bg-purple-600/20 text-purple-300';
  const userName = isPurple ? 'text-white' : 'text-slate-200';
  const userRole = isPurple ? 'text-purple-200' : 'text-slate-500';
  const signOutClass = isPurple
    ? 'text-purple-200 hover:bg-white/10 hover:text-white'
    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200';

  const navContent = (
    <>
      <div className={cn('flex h-16 items-center gap-2.5 border-b-[0.5px] px-5', borderColor)}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-purple-600">
          <HeartPulse className="h-4 w-4" />
        </div>
        <div>
          <p className={cn('text-[15px] font-semibold leading-tight', userName)}>{branding.appName}</p>
          <p className={cn('text-[10px] uppercase tracking-wider', userRole)}>Hospital console</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((group) => (
          <div key={group.section} className="mb-5">
            <p className={cn('mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.12em]', sectionText)}>
              {group.section}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon] ?? LayoutDashboard;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors',
                        active ? linkActive : linkInactive
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4',
                          active ? (isPurple ? 'text-white' : 'text-purple-400') : iconInactive
                        )}
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn('border-t-[0.5px] px-3 py-3', borderColor)}>
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold', userBg)}>
            {user.name
              ? user.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase()
              : 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className={cn('truncate text-[13px] font-medium', userName)}>{user.name ?? user.email}</p>
            <p className={cn('truncate text-[11px] capitalize', userRole)}>{ROLE_LABELS[user.role] ?? user.role}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className={cn('mt-1 w-full justify-start', signOutClass)}
          onClick={() => {
            void logout().then(() => {
              success('Signed out', 'Your session has ended.');
              router.replace('/login');
            });
          }}
        >
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </div>
    </>
  );

  return (
    <>
      <aside className={cn('fixed inset-y-0 left-0 z-40 hidden lg:flex w-60 flex-col text-slate-300 print:hidden', sidebarBg)}>
        {navContent}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onClose} />
          <aside className={cn('absolute inset-y-0 left-0 flex w-60 flex-col text-slate-300', sidebarBg)}>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

function QuickSearch() {
  const [query, setQuery] = useState('');
  const groups = navForRole('superadmin');
  const matches = groups
    .flatMap((g) => g.items)
    .filter((i) => i.label.toLowerCase().includes(query.trim().toLowerCase()))
    .slice(0, 6);

  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Find a module..."
        className="input-field h-9 pl-9 text-[13px]"
        aria-label="Find a module"
      />
      {query.trim() && (
        <div className="absolute top-full z-40 mt-1.5 w-full overflow-hidden rounded-lg border-[0.5px] border-slate-200 bg-white shadow-card-hover animate-toast-in">
          {matches.length === 0 ? (
            <p className="px-4 py-4 text-center text-[13px] text-slate-500">No modules found</p>
          ) : (
            matches.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setQuery('')}
                className="block px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const { theme } = useTheme();
  const branding = useBranding();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isDark = theme === 'dark';
  const isPurple = theme === 'purple';

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    } else if (!loading && user) {
      setReady(true);
    }
  }, [loading, user, router]);

  if (loading || !ready) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="flex flex-col items-center gap-3">
          <Spinner className="h-6 w-6 text-purple-500" />
          <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
            Checking session...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  // Role-based access guard for module routes.
  const moduleMatch = pathname?.match(/^\/modules\/([^\/]+)/);
  const moduleSlug = moduleMatch ? decodeURIComponent(moduleMatch[1]) : null;
  if (moduleSlug && moduleSlug !== '[slug]' && !canAccessModule(moduleSlug, user.role)) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
        <Sidebar user={user} mobileOpen={false} onClose={() => {}} />
        <div className="lg:ml-60 flex min-h-screen flex-col">
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
                <h2 className="text-[16px] font-semibold text-rose-800">Access denied</h2>
                <p className="mt-1 text-[13px] text-rose-700">
                  Your role ({user.role}) is not permitted to view this module.
                </p>
                <a href="/dashboard" className="mt-3 inline-block text-[13px] font-medium text-purple-700 hover:underline">
                  Back to dashboard
                </a>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const headerBg = isDark
    ? 'bg-slate-900/80'
    : isPurple
      ? 'bg-purple-600/80'
      : 'bg-white/80';
  const headerBorder = isDark
    ? 'border-slate-700'
    : isPurple
      ? 'border-purple-500'
      : 'border-slate-200';
  const headerText = isPurple ? 'text-white' : isDark ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <Sidebar user={user} mobileOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <div className="lg:ml-60 flex min-h-screen flex-col print:ml-0">
        <header
          className={cn(
            'sticky top-0 z-30 flex h-16 items-center gap-3 border-b-[0.5px] px-4 backdrop-blur print:hidden sm:gap-4 sm:px-6',
            headerBg,
            headerBorder
          )}
        >
          <button
            onClick={() => setMobileMenuOpen(true)}
            className={cn('rounded-lg p-2 lg:hidden', headerText, 'hover:bg-slate-100/10')}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="hidden sm:block">
            <QuickSearch />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <span className={cn('hidden text-[12px] font-medium md:inline', headerText)}>
              {branding.orgName}
            </span>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
              {process.env.NEXT_PUBLIC_DEMO_MODE !== 'false' && (
                <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[12px] leading-relaxed text-amber-900">
                  <strong>DEMO MODE:</strong> Sample data only. Changes are saved in this browser and are not shared with other devices. Do not enter real patient information.
                </div>
              )}
              {children}
            </div>
        </main>
      </div>
    </div>
  );
}
