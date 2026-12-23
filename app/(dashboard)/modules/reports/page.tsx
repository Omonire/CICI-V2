'use client';
import { apiGet } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export default function Page(){
  const {data,loading} = useApi<any>(()=>apiGet('/api/visits?page=1&pageSize=50'),[],true);
  const items = (data?.data ?? data ?? []) as any[];
  const cols = ['visitNumber','patientName','visitType','status'];
  return (<div className="space-y-6 page-animate">
    <PageHeader title="Reports" description="Operational summary of recent visits." />
    <Card><CardContent className="p-4">
      {loading ? <SkeletonTable rows={6} cols={4}/> : items.length===0 ? <EmptyState title="Nothing here yet" description="Data will appear as the system is used." /> : (
        <Table><THead><TR><TH>visitNumber</TH><TH>patientName</TH><TH>visitType</TH><TH>status</TH></TR></THead>
          <TBody>{items.map((it:any)=>(<TR key={it.id || Math.random()}><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).visitNumber ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).patientName ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).visitType ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).status ?? '—')}</TD></TR>))}</TBody></Table>
      )}
    </CardContent></Card>
  </div>);
}
