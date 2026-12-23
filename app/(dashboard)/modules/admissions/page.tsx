'use client';
import { useState } from 'react';
import { Plus, BedDouble } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '@/lib/api';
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
import { EmptyState } from '@/components/ui/empty-state';

type Admission = { id:string; patientName:string; ward?:string; bed?:string; status:string; reason?:string; diagnosis?:string; createdAt:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };
const v=(s:string)=> s==='active'?'green': s==='discharged'?'slate': s==='cancelled'?'red':'amber';
const NEXT: Record<string,{label:string;to:string}[]> = { requested:[{label:'Admit (active)',to:'active'},{label:'Cancel',to:'cancelled'}], active:[{label:'Discharge',to:'discharged'}], discharged:[], cancelled:[] };

export default function AdmissionsPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({patientId:'',patientName:'',ward:'',bed:'',reason:'',diagnosis:''});
  const list=useApi<{data:Admission[];meta:any}>(()=>apiGet('/api/admissions?page=1&pageSize=50'),[],true);
  const patients=useApi<{data:Patient[]}>(()=>apiGet('/api/patients?page=1&pageSize=200'),[],true);
  const items=list.data?.data??[]; const ps=patients.data?.data??[];
  const pick=(id:string)=>{ const p=ps.find(x=>x.id===id); setForm((f:any)=>({...f,patientId:id, patientName:p?`${p.firstName} ${p.lastName}`:''})); };
  const save=async()=>{ setSaving(true); try{ await apiPost('/api/admissions',{...form}); success('Admission requested'); setOpen(false); list.refetch(); } catch(e:any){ error('Could not save', e.message);} finally{setSaving(false);} };
  const move=async(id:string,status:string)=>{ try{ await apiPut(`/api/admissions/${id}/status`,{status}); success('Admission updated'); list.refetch(); } catch(e:any){ error('Update failed', e.message);} };

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Admissions" description="Manage ward/bed admissions and discharges." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>New admission</Button>} />
      <Card><CardContent className="p-4">
        {list.loading? <SkeletonTable rows={6} cols={6}/> : items.length===0 ? <EmptyState icon={<BedDouble className="h-5 w-5"/>} title="No admissions" description="Request an admission for a patient." action={{label:'New admission', onClick:()=>setOpen(true)}} /> : (
          <Table><THead><TR><TH>Patient</TH><TH>Ward</TH><TH>Bed</TH><TH>Reason</TH><TH>Status</TH><TH></TH></TR></THead>
            <TBody>{items.map(it=>(<TR key={it.id}><TD className="font-medium">{it.patientName}</TD><TD>{it.ward||'—'}</TD><TD>{it.bed||'—'}</TD><TD className="text-slate-600 max-w-[220px] truncate">{it.reason||it.diagnosis||'—'}</TD><TD><Badge variant={v(it.status) as any}>{it.status}</Badge></TD><TD><div className="flex gap-2">{(NEXT[it.status]||[]).map(a=><button key={a.to} onClick={()=>move(it.id,a.to)} className="text-[12px] font-medium text-purple-700 hover:underline">{a.label}</button>)}</div></TD></TR>))}</TBody></Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onClose={()=>setOpen(false)} title="New admission" footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving||!form.patientId}>{saving?'Saving...':'Save'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient *"><select className="input-field" value={form.patientId} onChange={e=>pick(e.target.value)}><option value="">Select patient...</option>{ps.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}</select></L>
          <div className="grid grid-cols-2 gap-3"><L label="Ward"><Input value={form.ward} onChange={e=>setForm((f:any)=>({...f,ward:e.target.value}))} placeholder="e.g. Ward A" /></L><L label="Bed"><Input value={form.bed} onChange={e=>setForm((f:any)=>({...f,bed:e.target.value}))} placeholder="e.g. A-03" /></L></div>
          <L label="Reason"><Input value={form.reason} onChange={e=>setForm((f:any)=>({...f,reason:e.target.value}))} /></L>
          <L label="Diagnosis"><Input value={form.diagnosis} onChange={e=>setForm((f:any)=>({...f,diagnosis:e.target.value}))} /></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
