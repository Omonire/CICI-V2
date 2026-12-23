'use client';
import { useState } from 'react';
import { Plus, Stethoscope } from 'lucide-react';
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
import { EmptyState } from '@/components/ui/empty-state';

type Visit = { id:string; visitNumber:string; patientId:string; patientName:string; status:string; reason?:string };
type Encounter = { id:string; visitId:string; patientId:string; doctorName?:string; chiefComplaint?:string; diagnosis?:string; treatmentPlan?:string; status:string; createdAt:string };

export default function ConsultationsPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({visitId:'',patientId:'',chiefComplaint:'',symptoms:'',diagnosis:'',treatmentPlan:'',notes:''});
  const queue = useApi<{data:Visit[]}>(()=>apiGet('/api/visits/queue/doctor'),[],true);
  const encounters = useApi<{data:Encounter[];meta:any}>(()=>apiGet('/api/encounters?page=1&pageSize=30'),[],true);
  const q = queue.data?.data ?? [];
  const items = encounters.data?.data ?? [];
  const pickVisit=(id:string)=>{ const vis=q.find(x=>x.id===id); setForm((f:any)=>({...f,visitId:id,patientId:vis?.patientId||'', chiefComplaint: vis?.reason||f.chiefComplaint})); };
  const save=async()=>{ setSaving(true); try{ const payload={...form}; Object.keys(payload).forEach(k=>{if(payload[k]==='')payload[k]=null;}); payload.visitId=form.visitId; payload.patientId=form.patientId; await apiPost('/api/encounters',payload); success('Consultation saved','Visit marked completed.'); setOpen(false); setForm({visitId:'',patientId:'',chiefComplaint:'',symptoms:'',diagnosis:'',treatmentPlan:'',notes:''}); queue.refetch(); encounters.refetch(); } catch(e:any){ error('Could not save consultation', e.message);} finally{setSaving(false);} };
  const set=(k:string)=>(e:any)=>setForm((f:any)=>({...f,[k]:e.target.value}));
  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Consultations" description="See the doctor queue, record diagnosis and complete visits." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>New consultation</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Doctor queue</h3>
          {queue.loading? <SkeletonTable rows={4} cols={3}/> : q.length===0 ? <p className="text-[13px] text-slate-500 py-6 text-center">No patients ready for doctor.</p> : (
            <Table><THead><TR><TH>Visit</TH><TH>Patient</TH><TH>Status</TH><TH></TH></TR></THead>
              <TBody>{q.map(it=>(<TR key={it.id}><TD className="font-mono text-[12px] text-purple-700">{it.visitNumber}</TD><TD><div className="font-medium">{it.patientName}</div><div className="text-[11px] text-slate-400 truncate max-w-[200px]">{it.reason||''}</div></TD><TD><Badge variant={it.status==='in_consultation'?'amber':'brand'}>{it.status.replace(/_/g,' ')}</Badge></TD><TD><button className="text-[12px] font-medium text-purple-700 hover:underline" onClick={()=>{pickVisit(it.id); setOpen(true);}}>Consult</button></TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Recent consultations</h3>
          {encounters.loading? <SkeletonTable rows={4} cols={3}/> : items.length===0 ? <EmptyState icon={<Stethoscope className="h-5 w-5"/>} title="No consultations yet" description="Completed consultations will appear here." /> : (
            <Table><THead><TR><TH>Doctor</TH><TH>Diagnosis</TH><TH>Status</TH></TR></THead>
              <TBody>{items.map(it=>(<TR key={it.id}><TD>{it.doctorName||'—'}</TD><TD className="text-slate-700 max-w-[220px] truncate">{it.diagnosis||it.chiefComplaint||'—'}</TD><TD><Badge variant={it.status==='completed'?'green':'amber'}>{it.status}</Badge></TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
      </div>

      <Dialog open={open} onClose={()=>setOpen(false)} title="Record consultation" description="Record findings and complete the visit."
        footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving || !form.visitId}>{saving?'Saving...':'Save & complete visit'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient from queue *"><select className="input-field" value={form.visitId} onChange={e=>pickVisit(e.target.value)}><option value="">Select visit...</option>{q.map(it=><option key={it.id} value={it.id}>{it.visitNumber} — {it.patientName}</option>)}</select></L>
          <L label="Chief complaint"><Input value={form.chiefComplaint} onChange={set('chiefComplaint')} /></L>
          <L label="Symptoms"><textarea className="input-field min-h-[60px]" value={form.symptoms} onChange={set('symptoms')} /></L>
          <L label="Diagnosis"><Input value={form.diagnosis} onChange={set('diagnosis')} /></L>
          <L label="Treatment plan"><textarea className="input-field min-h-[60px]" value={form.treatmentPlan} onChange={set('treatmentPlan')} /></L>
          <L label="Notes"><textarea className="input-field min-h-[50px]" value={form.notes} onChange={set('notes')} /></L>
          {q.length===0 && <p className="text-[12px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">No patients in the doctor queue. Move a visit to “Ready for doctor”.</p>}
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
