'use client';

import { useMemo, useState } from 'react';
import { Plus, CalendarClock } from 'lucide-react';
import { apiGet, apiPost, apiPut } from '@/lib/api';
import { useApi } from '@/lib/use-api';
import { useToast } from '@/components/ui/toast';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, THead, TBody, TR, TH, TD } from '@/components/ui/table';
import { Dialog } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { SkeletonTable } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/empty-state';

type Visit = { id:string; visitNumber:string; patientId:string; patientName:string; patientUid?:string; visitType:string; status:string; reason?:string; createdAt:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };

const STATUS_LABELS: Record<string,string> = { registered:'Registered', vitals_pending:'Vitals pending', vitals_completed:'Vitals done', ready_for_doctor:'Ready for doctor', in_consultation:'In consultation', completed:'Completed', cancelled:'Cancelled' };
const statusVariant = (s:string) => s==='completed'?'green': s==='cancelled'?'red': s==='in_consultation'?'amber': s==='ready_for_doctor'?'brand':'slate';

const NEXT: Record<string, {label:string; to:string}[]> = {
  registered:[{label:'Send to nursing', to:'vitals_pending'},{label:'Cancel',to:'cancelled'}],
  vitals_pending:[{label:'Mark vitals done', to:'vitals_completed'},{label:'Cancel',to:'cancelled'}],
  vitals_completed:[{label:'Ready for doctor', to:'ready_for_doctor'}],
  ready_for_doctor:[{label:'Start consultation', to:'in_consultation'}],
  in_consultation:[{label:'Complete visit', to:'completed'},{label:'Back to vitals', to:'vitals_pending'}],
  completed:[], cancelled:[]
};

export default function VisitsPage() {
  const { success, error } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ patientId:'', visitType:'outpatient', reason:'' });
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const visits = useApi<{data:Visit[]; meta:any}>(() => apiGet(`/api/visits?${statusFilter?`status=${statusFilter}&`:''}page=1&pageSize=50`), [statusFilter], true);
  const patients = useApi<{data:Patient[]}>(() => apiGet('/api/patients?page=1&pageSize=200'), [], true);
  const items = visits.data?.data ?? [];
  const patientList = patients.data?.data ?? [];

  const create = async () => {
    setSaving(true);
    try {
      await apiPost('/api/visits', { ...form, reason: form.reason || null });
      success('Visit created', 'Patient is now in the queue.');
      setOpen(false); setForm({ patientId:'', visitType:'outpatient', reason:'' }); visits.refetch();
    } catch (e:any) { error('Could not create visit', e.message); } finally { setSaving(false); }
  };

  const move = async (id:string, status:string) => {
    try { await apiPut(`/api/visits/${id}/status`, { status }); success('Visit updated', STATUS_LABELS[status] || status); visits.refetch(); }
    catch (e:any) { error('Status update failed', e.message); }
  };

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Visits & Queue" description="Create visits and move patients through the care workflow." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>New visit</Button>} />
      <div className="flex gap-2 flex-wrap">
        {['', 'registered','vitals_pending','ready_for_doctor','in_consultation','completed'].map(s => (
          <button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-1.5 rounded-lg text-[12px] font-medium border ${statusFilter===s?'bg-purple-600 text-white border-purple-600':'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}>{s?STATUS_LABELS[s]:'All'}</button>
        ))}
      </div>
      <Card><CardContent className="p-4">
        {visits.loading ? <SkeletonTable rows={6} cols={6} /> : items.length === 0 ? (
          <EmptyState icon={<CalendarClock className="h-5 w-5"/>} title="No visits" description="Create a visit to place a patient in the queue." action={{label:'New visit', onClick:()=>setOpen(true)}} />
        ) : (
          <Table>
            <THead><TR><TH>Visit #</TH><TH>Patient</TH><TH>Type</TH><TH>Reason</TH><TH>Status</TH><TH>Next action</TH></TR></THead>
            <TBody>
              {items.map(v => (
                <TR key={v.id}>
                  <TD className="font-mono text-[12px] text-purple-700">{v.visitNumber}</TD>
                  <TD><div className="font-medium text-slate-900">{v.patientName}</div><div className="text-[11px] text-slate-400 font-mono">{v.patientUid}</div></TD>
                  <TD className="capitalize">{v.visitType}</TD>
                  <TD className="text-slate-600 max-w-[240px] truncate">{v.reason || '—'}</TD>
                  <TD><Badge variant={statusVariant(v.status) as any}>{STATUS_LABELS[v.status] || v.status}</Badge></TD>
                  <TD><div className="flex gap-2 flex-wrap">{(NEXT[v.status]||[]).map(a => (<button key={a.to} onClick={()=>move(v.id,a.to)} className="text-[12px] font-medium text-purple-700 hover:underline">{a.label}</button>))}{(NEXT[v.status]||[]).length===0 && <span className="text-[12px] text-slate-400">—</span>}</div></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onClose={()=>setOpen(false)} title="New visit" description="Register a patient visit and place them in the queue."
        footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={create} disabled={saving || !form.patientId}>{saving?'Creating...':'Create visit'}</Button></>}>
        <div className="space-y-3">
          <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">Patient *</span>
            <select className="input-field" value={form.patientId} onChange={e=>setForm(f=>({...f,patientId:e.target.value}))}>
              <option value="">Select patient...</option>
              {patientList.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}
            </select>
          </label>
          <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">Visit type</span>
            <select className="input-field" value={form.visitType} onChange={e=>setForm(f=>({...f,visitType:e.target.value}))}>
              <option value="outpatient">Outpatient</option><option value="emergency">Emergency</option><option value="follow_up">Follow-up</option>
            </select>
          </label>
          <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">Reason</span>
            <textarea className="input-field min-h-[70px]" value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))} placeholder="Reason for visit / chief complaint" />
          </label>
          {patientList.length===0 && <p className="text-[12px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">No patients found. Register a patient first.</p>}
        </div>
      </Dialog>
    </div>
  );
}
