'use client';

import Link from 'next/link';
import { Activity, CalendarClock, HeartPulse, Receipt, Users } from 'lucide-react';
import { apiGet } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { useAuth } from '@/components/auth/auth-context';
import { StatCard } from '@/components/ui/stat-card';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SkeletonCards } from '@/components/ui/skeleton';
import { PageLoader } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { relativeTime } from '@/lib/format';
import { ROLE_LABELS } from '@/lib/types';

interface OverviewResponse {
  role: string;
  stats: {
    activeStaff: number;
    patientsToday: number;
    activeVisits: number;
    pendingBills: number;
  };
  activity: Array<{
    id: string;
    action: string;
    userId: string | null;
    entityType: string | null;
    createdAt: string;
  }>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const overview = useApi<OverviewResponse>(
    () => apiGet<OverviewResponse>('/api/dashboard/overview'),
    [],
    !!user
  );

  if (overview.loading && !overview.data) return <PageLoader label="Loading overview..." />;
  if (overview.error) {
    return <EmptyState title="Could not load the overview" description={overview.error} />;
  }

  const data = overview.data!;

  return (
    <div className="space-y-6 page-animate">
      <PageHeader
        title="Operations overview"
        description={
          user
            ? `Welcome back, ${user.name ?? user.email}. Signed in as ${ROLE_LABELS[user.role] ?? user.role}.`
            : 'A live view of hospital operations.'
        }
        actions={
          <Link
            href="/modules/patients"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-purple-600 px-4 text-sm font-medium text-white hover:bg-purple-700"
          >
            <Users className="h-4 w-4" /> Patient registry
          </Link>
        }
      />

      {overview.loading ? (
        <SkeletonCards count={4} />
      ) : (
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Patients today" value={data.stats.patientsToday} icon={<HeartPulse className="h-4 w-4" />} accent />
          <StatCard label="Active visits" value={data.stats.activeVisits} icon={<CalendarClock className="h-4 w-4" />} />
          <StatCard label="Pending bills" value={data.stats.pendingBills} icon={<Receipt className="h-4 w-4" />} />
          <StatCard label="Active staff" value={data.stats.activeStaff} icon={<Users className="h-4 w-4" />} />
        </div>
      )}

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest recorded actions in the console.</CardDescription>
          </CardHeader>
          <CardContent>
            {data.activity.length === 0 ? (
              <EmptyState
                icon={<Activity className="h-5 w-5" />}
                title="No activity yet"
                description="Sign-ins and operational actions will appear here."
              />
            ) : (
              <ul className="divide-y-[0.5px] divide-slate-100">
                {data.activity.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Badge variant="brand">{entry.entityType ?? 'system'}</Badge>
                      <span className="text-[13px] font-medium text-slate-800">{entry.action}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] text-slate-400">
                      {relativeTime(entry.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ready to build</CardTitle>
            <CardDescription>Core hospital modules scaffolded for your role.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-[13px] text-slate-600">
            <p>Authentication, role-based navigation and the design system are live.</p>
            <p>Select any module in the sidebar to view its planned workflows and capabilities before implementation.</p>
            <Link
              href="/modules/visits"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border-[0.5px] border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
            >
              Explore visit workflow
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
