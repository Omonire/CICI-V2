'use client';
import { useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { apiGet, apiPost } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { useToast } from '@/components/ui/toast';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Dialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { SkeletonTable } from '@/components/ui/skeleton';
import { ROLE_LABELS } from '@/lib/types';

type Staff = { id:string; email:string; name:string|null; role:string; status:string; createdAt:string };

export default function AdminPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({name:'',email:'',role:'receptionist',password:'ChangeMe123!'});
  const list=useApi<{data:Staff[]}>(()=>apiGet('/api/staff'),[],true);
  const items=list.data?.data??[];
  const save=async()=>{ setSaving(true); try{ await apiPost('/api/staff', form); success('Staff account created'); setOpen(false); setForm({name:'',email:'',role:'receptionist',password:'ChangeMe123!'}); list.refetch(); } catch(e:any){ error('Could not create staff', e.message);} finally{setSaving(false);} };
  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Staff & Settings" description="Manage staff accounts and roles." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>Add staff</Button>} />
      <Card><CardContent className="p-4">
        {list.loading? <SkeletonTable rows={6} cols={4}/> : (
          <Table><THead><TR><TH>Name</TH><TH>Email</TH><TH>Role</TH><TH>Status</TH></TR></THead>
            <TBody>{items.map(u=>(<TR key={u.id}><TD className="font-medium">{u.name||'—'}</TD><TD className="font-mono text-[12px] text-slate-600">{u.email}</TD><TD><Badge variant="brand">{(ROLE_LABELS as any)[u.role] || u.role}</Badge></TD><TD><Badge variant={u.status==='active'?'green':'slate'}>{u.status}</Badge></TD></TR>))}</TBody></Table>
        )}
      </CardContent></Card>
      <Dialog open={open} onClose={()=>setOpen(false)} title="Add staff account" footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving||!form.email||!form.name}>{saving?'Saving...':'Create account'}</Button></>}>
        <div className="space-y-3">
          <L label="Full name *"><Input value={form.name} onChange={e=>setForm((f:any)=>({...f,name:e.target.value}))} /></L>
          <L label="Email *"><Input type="email" value={form.email} onChange={e=>setForm((f:any)=>({...f,email:e.target.value}))} /></L>
          <L label="Role *"><select className="input-field" value={form.role} onChange={e=>setForm((f:any)=>({...f,role:e.target.value}))}>{Object.entries(ROLE_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></L>
          <L label="Temporary password"><Input value={form.password} onChange={e=>setForm((f:any)=>({...f,password:e.target.value}))} /></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
