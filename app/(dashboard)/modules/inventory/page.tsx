'use client';
import { apiGet } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { PageHeader } from '@/components/ui/page-header';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

export default function Page(){
  const {data,loading} = useApi<any>(()=>apiGet('/api/pharmacy/medicines?page=1&pageSize=100'),[],true);
  const items = (data?.data ?? data ?? []) as any[];
  const cols = ['name','category','stock','reorderLevel'];
  return (<div className="space-y-6 page-animate">
    <PageHeader title="Inventory" description="Track stock levels. (Medicine stock is managed in Pharmacy; this view summarizes it.)" />
    <Card><CardContent className="p-4">
      {loading ? <SkeletonTable rows={6} cols={4}/> : items.length===0 ? <EmptyState title="Nothing here yet" description="Data will appear as the system is used." /> : (
        <Table><THead><TR><TH>name</TH><TH>category</TH><TH>stock</TH><TH>reorderLevel</TH></TR></THead>
          <TBody>{items.map((it:any)=>(<TR key={it.id || Math.random()}><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).name ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).category ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).stock ?? '—')}</TD><TD className='text-slate-700 max-w-[220px] truncate'>{String((it as any).reorderLevel ?? '—')}</TD></TR>))}</TBody></Table>
      )}
    </CardContent></Card>
  </div>);
}
