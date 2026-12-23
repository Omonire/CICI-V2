'use client';
import { useState } from 'react';
import { Plus, CalendarCheck2 } from 'lucide-react';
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

type Appt = { id:string; patientId:string; patientName:string; doctorName?:string; appointmentDate:string; appointmentTime?:string; type:string; status:string; reason?:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };
const v=(s:string)=> s==='completed'?'green': s==='cancelled'?'red': s==='checked_in'?'amber':'brand';
const NEXT: Record<string,{label:string;to:string}[]> = { scheduled:[{label:'Check in',to:'checked_in'},{label:'Cancel',to:'cancelled'}], checked_in:[{label:'Complete',to:'completed'}], completed:[], cancelled:[], no_show:[] };

export default function AppointmentsPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({patientId:'',patientName:'',doctorName:'',appointmentDate:new Date().toISOString().slice(0,10),appointmentTime:'09:00',type:'consultation',reason:''});
  const appts=useApi<{data:Appt[];meta:any}>(()=>apiGet('/api/appointments?page=1&pageSize=50'),[],true);
  const patients=useApi<{data:Patient[]}>(()=>apiGet('/api/patients?page=1&pageSize=200'),[],true);
  const items=appts.data?.data??[]; const ps=patients.data?.data??[];
  const pick=(id:string)=>{ const p=ps.find(x=>x.id===id); setForm((f:any)=>({...f,patientId:id, patientName:p?`${p.firstName} ${p.lastName}`:''})); };
  const save=async()=>{ setSaving(true); try{ await apiPost('/api/appointments',{...form}); success('Appointment booked'); setOpen(false); appts.refetch(); } catch(e:any){ error('Could not book appointment', e.message);} finally{setSaving(false);} };
  const move=async(id:string,status:string)=>{ try{ await apiPut(`/api/appointments/${id}/status`,{status}); success('Appointment updated'); appts.refetch(); } catch(e:any){ error('Update failed', e.message);} };

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Appointments" description="Book, check in, and track patient appointments." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>Book appointment</Button>} />
      <Card><CardContent className="p-4">
        {appts.loading? <SkeletonTable rows={6} cols={6}/> : items.length===0 ? <EmptyState icon={<CalendarCheck2 className="h-5 w-5"/>} title="No appointments" description="Book a patient appointment." action={{label:'Book appointment', onClick:()=>setOpen(true)}} /> : (
          <Table><THead><TR><TH>Patient</TH><TH>Date</TH><TH>Time</TH><TH>Doctor</TH><TH>Status</TH><TH></TH></TR></THead>
            <TBody>{items.map(it=>(<TR key={it.id}><TD className="font-medium">{it.patientName}</TD><TD>{it.appointmentDate}</TD><TD>{it.appointmentTime||'—'}</TD><TD>{it.doctorName||'—'}</TD><TD><Badge variant={v(it.status) as any}>{it.status.replace('_',' ')}</Badge></TD><TD><div className="flex gap-2">{(NEXT[it.status]||[]).map(a=><button key={a.to} onClick={()=>move(it.id,a.to)} className="text-[12px] font-medium text-purple-700 hover:underline">{a.label}</button>)}</div></TD></TR>))}</TBody></Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onClose={()=>setOpen(false)} title="Book appointment" footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving||!form.patientId||!form.appointmentDate}>{saving?'Saving...':'Book'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient *"><select className="input-field" value={form.patientId} onChange={e=>pick(e.target.value)}><option value="">Select patient...</option>{ps.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}</select></L>
          <div className="grid grid-cols-2 gap-3">
            <L label="Date *"><Input type="date" value={form.appointmentDate} onChange={e=>setForm((f:any)=>({...f,appointmentDate:e.target.value}))} /></L>
            <L label="Time"><Input type="time" value={form.appointmentTime} onChange={e=>setForm((f:any)=>({...f,appointmentTime:e.target.value}))} /></L>
          </div>
          <L label="Doctor"><Input value={form.doctorName} onChange={e=>setForm((f:any)=>({...f,doctorName:e.target.value}))} placeholder="Doctor name (optional)" /></L>
          <L label="Reason"><Input value={form.reason} onChange={e=>setForm((f:any)=>({...f,reason:e.target.value}))} /></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
