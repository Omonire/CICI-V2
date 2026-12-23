'use client';
import { apiGet } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export default function Page(){
  const {data,loading} = useApi<any>(()=>apiGet('/api/activity?page=1&pageSize=50'),[],true);
  const items = (data?.data ?? data ?? []) as any[];
  const cols = ['action','entityType','details','createdAt'];
  return (<div className="space-y-6 page-animate">
    <PageHeader title="Notifications" description="System notifications (derived from recent activity)." />
    <Card><CardContent className="p-4">
      {loading ? <SkeletonTable rows={6} cols={4}/> : items.length===0 ? <EmptyState title="Nothing here yet" description="Data will appear as the system is used." /> : (
        <Table><THead><TR><TH>action</TH><TH>entityType</TH><TH>details</TH><TH>createdAt</TH></TR></THead>
          <TBody>{items.map((it:any)=>(<TR key={it.id || Math.random()}><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).action ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).entityType ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).details ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).createdAt ?? '—')}</TD></TR>))}</TBody></Table>
      )}
    </CardContent></Card>
  </div>);
}
