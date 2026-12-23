'use client';
import { useState } from 'react';
import { Plus, HeartPulse } from 'lucide-react';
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
type Vital = { id:string; visitId:string; patientId:string; temperature?:string; bloodPressure?:string; pulse?:string; respiratoryRate?:string; weight?:string; oxygenSaturation?:string; notes?:string; createdAt:string };

export default function NursingPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({visitId:'',patientId:'',temperature:'',bloodPressure:'',pulse:'',respiratoryRate:'',weight:'',height:'',oxygenSaturation:'',notes:''});
  const queue = useApi<{data:Visit[]}>(()=>apiGet('/api/visits/queue/nursing'),[],true);
  const vitals = useApi<{data:Vital[];meta:any}>(()=>apiGet('/api/vitals?page=1&pageSize=30'),[],true);
  const q = queue.data?.data ?? [];
  const v = vitals.data?.data ?? [];
  const pickVisit = (id:string)=>{ const vis=q.find(x=>x.id===id); setForm((f:any)=>({...f,visitId:id,patientId:vis?.patientId||''})); };
  const save = async()=>{ setSaving(true); try{ const payload={...form}; Object.keys(payload).forEach(k=>{if(payload[k]==='')payload[k]=null;}); payload.visitId=form.visitId; payload.patientId=form.patientId; await apiPost('/api/vitals',payload); success('Vitals recorded','Visit moved forward.'); setOpen(false); setForm({visitId:'',patientId:'',temperature:'',bloodPressure:'',pulse:'',respiratoryRate:'',weight:'',height:'',oxygenSaturation:'',notes:''}); queue.refetch(); vitals.refetch(); } catch(e:any){ error('Could not save vitals', e.message);} finally{setSaving(false);} };
  const set=(k:string)=>(e:any)=>setForm((f:any)=>({...f,[k]:e.target.value}));
  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Nursing & Vitals" description="Record vitals for patients in the nursing queue and move them to the doctor." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>Record vitals</Button>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Nursing queue</h3>
          {queue.loading? <SkeletonTable rows={4} cols={3}/> : q.length===0 ? <p className="text-[13px] text-slate-500 py-6 text-center">No patients waiting for vitals.</p> : (
            <Table><THead><TR><TH>Visit</TH><TH>Patient</TH><TH>Status</TH><TH></TH></TR></THead>
              <TBody>{q.map(it=>(<TR key={it.id}><TD className="font-mono text-[12px] text-purple-700">{it.visitNumber}</TD><TD className="font-medium">{it.patientName}</TD><TD><Badge variant="amber">Vitals pending</Badge></TD><TD><button className="text-[12px] font-medium text-purple-700 hover:underline" onClick={()=>{pickVisit(it.id); setOpen(true);}}>Record</button></TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Recent vitals</h3>
          {vitals.loading? <SkeletonTable rows={4} cols={4}/> : v.length===0 ? <EmptyState icon={<HeartPulse className="h-5 w-5"/>} title="No vitals recorded" description="Vitals you record will appear here." /> : (
            <Table><THead><TR><TH>BP</TH><TH>Temp</TH><TH>Pulse</TH><TH>SpO2</TH></TR></THead>
              <TBody>{v.map(it=>(<TR key={it.id}><TD>{it.bloodPressure||'—'}</TD><TD>{it.temperature||'—'}</TD><TD>{it.pulse||'—'}</TD><TD>{it.oxygenSaturation||'—'}</TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
      </div>

      <Dialog open={open} onClose={()=>setOpen(false)} title="Record vitals" description="Capture vitals and move the visit forward."
        footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving || !form.visitId}>{saving?'Saving...':'Save vitals'}</Button></>}>
        <div className="space-y-3">
          <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">Patient in queue *</span>
            <select className="input-field" value={form.visitId} onChange={e=>pickVisit(e.target.value)}><option value="">Select visit...</option>{q.map(it=><option key={it.id} value={it.id}>{it.visitNumber} — {it.patientName}</option>)}</select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <L label="Temperature (°C)"><Input value={form.temperature} onChange={set('temperature')} placeholder="36.8" /></L>
            <L label="Blood pressure"><Input value={form.bloodPressure} onChange={set('bloodPressure')} placeholder="120/80" /></L>
            <L label="Pulse (bpm)"><Input value={form.pulse} onChange={set('pulse')} placeholder="72" /></L>
            <L label="Resp. rate"><Input value={form.respiratoryRate} onChange={set('respiratoryRate')} placeholder="16" /></L>
            <L label="Weight (kg)"><Input value={form.weight} onChange={set('weight')} /></L>
            <L label="Height (cm)"><Input value={form.height} onChange={set('height')} /></L>
            <L label="SpO2 (%)"><Input value={form.oxygenSaturation} onChange={set('oxygenSaturation')} placeholder="98" /></L>
          </div>
          <L label="Notes"><textarea className="input-field min-h-[60px]" value={form.notes} onChange={set('notes')} /></L>
          {q.length===0 && <p className="text-[12px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">No patients in the nursing queue. Move a visit to “Vitals pending” from Visits.</p>}
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
