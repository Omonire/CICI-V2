'use client';
import { useState } from 'react';
import { Plus, FlaskConical } from 'lucide-react';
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

type Lab = { id:string; patientId:string; patientName:string; testName:string; priority?:string; status:string; result?:string; resultFlag?:string; clinicalNotes?:string; createdAt:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };
const NEXT: Record<string,{label:string;to:string}[]> = { requested:[{label:'Collect sample',to:'sample_collected'}], sample_collected:[{label:'Start analysis',to:'in_progress'}], in_progress:[{label:'Mark result ready',to:'result_ready'}], result_ready:[{label:'Verify',to:'verified'}], verified:[], cancelled:[] };
const v = (s:string)=> s==='verified'?'green': s==='cancelled'?'red': s==='in_progress'?'amber': s==='result_ready'?'brand':'slate';

export default function LabPage(){
  const {success,error}=useToast(); const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({patientId:'',patientName:'',testName:'',priority:'normal',clinicalNotes:''});
  const labs = useApi<{data:Lab[];meta:any}>(()=>apiGet('/api/lab?page=1&pageSize=50'),[],true);
  const patients = useApi<{data:Patient[]}>(()=>apiGet('/api/patients?page=1&pageSize=200'),[],true);
  const items=labs.data?.data??[]; const ps=patients.data?.data??[];
  const pick=(id:string)=>{ const p=ps.find(x=>x.id===id); setForm((f:any)=>({...f,patientId:id, patientName:p?`${p.firstName} ${p.lastName}`:''})); };
  const save=async()=>{ setSaving(true); try{ await apiPost('/api/lab',{...form}); success('Lab request created'); setOpen(false); setForm({patientId:'',patientName:'',testName:'',priority:'normal',clinicalNotes:''}); labs.refetch(); } catch(e:any){ error('Could not create request', e.message);} finally{setSaving(false);} };
  const move=async(id:string,status:string)=>{ try{ const body:any={status}; if(status==='result_ready'){ const result=window.prompt('Enter result summary (optional):',''); if(result!==null) body.result=result; } await apiPut(`/api/lab/${id}/status`,body); success('Lab status updated'); labs.refetch(); } catch(e:any){ error('Update failed', e.message);} };
  const set=(k:string)=>(e:any)=>setForm((f:any)=>({...f,[k]:e.target.value}));
  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Laboratory" description="Request tests, track samples, and record/verify results." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>New lab request</Button>} />
      <Card><CardContent className="p-4">
        {labs.loading? <SkeletonTable rows={6} cols={6}/> : items.length===0 ? <EmptyState icon={<FlaskConical className="h-5 w-5"/>} title="No lab requests" description="Create a lab request for a patient." action={{label:'New lab request', onClick:()=>setOpen(true)}} /> : (
          <Table><THead><TR><TH>Patient</TH><TH>Test</TH><TH>Priority</TH><TH>Status</TH><TH>Result</TH><TH>Action</TH></TR></THead>
            <TBody>{items.map(it=>(<TR key={it.id}><TD className="font-medium">{it.patientName}</TD><TD>{it.testName}</TD><TD className="capitalize">{it.priority||'normal'}</TD><TD><Badge variant={v(it.status) as any}>{it.status.replace(/_/g,' ')}</Badge></TD><TD className="text-slate-600 max-w-[200px] truncate">{it.result||'—'}</TD><TD><div className="flex gap-2 flex-wrap">{(NEXT[it.status]||[]).map(a=><button key={a.to} onClick={()=>move(it.id,a.to)} className="text-[12px] font-medium text-purple-700 hover:underline">{a.label}</button>)}</div></TD></TR>))}</TBody></Table>
        )}
      </CardContent></Card>
      <Dialog open={open} onClose={()=>setOpen(false)} title="New lab request" description="Order a lab test for a patient." footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving||!form.patientId||!form.testName}>{saving?'Saving...':'Create request'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient *"><select className="input-field" value={form.patientId} onChange={e=>pick(e.target.value)}><option value="">Select patient...</option>{ps.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}</select></L>
          <L label="Test name *"><Input value={form.testName} onChange={set('testName')} placeholder="e.g. Full Blood Count" /></L>
          <L label="Priority"><select className="input-field" value={form.priority} onChange={set('priority')}><option value="normal">Normal</option><option value="urgent">Urgent</option><option value="stat">STAT</option></select></L>
          <L label="Clinical notes"><textarea className="input-field min-h-[60px]" value={form.clinicalNotes} onChange={set('clinicalNotes')} /></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
