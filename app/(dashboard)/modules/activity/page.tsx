'use client';
import { Shield } from 'lucide-react';
import { apiGet } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { formatDateTime } from '@/lib/format';

type Log = { id:string; action:string; userId?:string|null; entityType?:string|null; entityId?:string|null; details?:string|null; createdAt:string };

export default function ActivityPage(){
  const {data, loading} = useApi<{data:Log[];meta:any}>(()=>apiGet('/api/activity?page=1&pageSize=100'),[],true);
  const items=data?.data??[];
  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Activity Log" description="A full audit trail of actions taken in the console." />
      <Card><CardContent className="p-4">
        {loading ? <SkeletonTable rows={8} cols={4}/> : items.length===0 ? <EmptyState icon={<Shield className="h-5 w-5"/>} title="No activity yet" description="Actions will be recorded here." /> : (
          <Table><THead><TR><TH>Time</TH><TH>Action</TH><TH>Entity</TH><TH>Details</TH></TR></THead>
            <TBody>{items.map(it=>(<TR key={it.id}><TD className="font-mono text-[12px] text-slate-500 whitespace-nowrap">{formatDateTime(it.createdAt)}</TD><TD className="font-medium text-slate-900">{it.action}</TD><TD><Badge variant="slate">{it.entityType||'system'}</Badge></TD><TD className="text-slate-600">{it.details||'—'}</TD></TR>))}</TBody></Table>
        )}
      </CardContent></Card>
    </div>
  );
}
