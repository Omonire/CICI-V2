'use client';

import { useMemo, useState } from 'react';
import { Plus, Search, Users } from 'lucide-react';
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

type Patient = {
  id: string; patientUid: string; firstName: string; lastName: string; middleName?: string|null;
  gender: string; dateOfBirth?: string|null; phone?: string|null; email?: string|null; address?: string|null;
  bloodGroup?: string|null; genotype?: string|null; allergies?: string|null; medicalHistory?: string|null;
  nextOfKinName?: string|null; nextOfKinPhone?: string|null; nextOfKinRelation?: string|null; status: string; createdAt: string;
};

const empty = { firstName:'', lastName:'', middleName:'', gender:'Male', dateOfBirth:'', phone:'', email:'', address:'', bloodGroup:'', genotype:'', allergies:'', medicalHistory:'', nextOfKinName:'', nextOfKinPhone:'', nextOfKinRelation:'' };

export default function PatientsPage() {
  const { success, error } = useToast();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState<any>(empty);
  const [saving, setSaving] = useState(false);
  const { data, loading, refetch } = useApi<{data: Patient[]; meta:any}>(() => apiGet(`/api/patients?q=${encodeURIComponent(q)}&page=1&pageSize=50`), [q], true);
  const items = data?.data ?? [];

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (p: Patient) => { setEditing(p); setForm({ ...empty, ...p, middleName:p.middleName??'', dateOfBirth:p.dateOfBirth??'', phone:p.phone??'', email:p.email??'', address:p.address??'', bloodGroup:p.bloodGroup??'', genotype:p.genotype??'', allergies:p.allergies??'', medicalHistory:p.medicalHistory??'', nextOfKinName:p.nextOfKinName??'', nextOfKinPhone:p.nextOfKinPhone??'', nextOfKinRelation:p.nextOfKinRelation??'' }); setOpen(true); };

  const save = async () => {
    setSaving(true);
    try {
      const payload = { ...form }; Object.keys(payload).forEach(k => { if (payload[k] === '') payload[k] = null; });
      payload.firstName = form.firstName; payload.lastName = form.lastName; payload.gender = form.gender;
      if (editing) { await apiPut(`/api/patients/${editing.id}`, payload); success('Patient updated'); }
      else { await apiPost('/api/patients', payload); success('Patient registered', 'CGMC ID assigned.'); }
      setOpen(false); refetch();
    } catch (e:any) { error('Could not save patient', e.message); } finally { setSaving(false); }
  };

  const set = (k:string) => (e:any) => setForm((f:any)=>({...f,[k]:e.target.value}));

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Patient Management" description="Register patients, assign CGMC IDs, and maintain demographics and medical history." actions={<Button onClick={openNew}><Plus className="h-4 w-4 mr-1.5"/>Register patient</Button>} />
      <Card><CardContent className="p-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-sm"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"/><Input className="pl-9" placeholder="Search name, CGMC ID, phone..." value={q} onChange={e=>setQ(e.target.value)} /></div>
          <div className="text-[12px] text-slate-500">{items.length} patient(s)</div>
        </div>
        {loading ? <SkeletonTable rows={6} cols={6} /> : items.length === 0 ? (
          <EmptyState icon={<Users className="h-5 w-5"/>} title="No patients yet" description="Register your first patient to generate a CGMC ID." action={{label:'Register patient', onClick: openNew}} />
        ) : (
          <Table>
            <THead><TR><TH>CGMC ID</TH><TH>Name</TH><TH>Gender</TH><TH>Phone</TH><TH>Blood</TH><TH>Status</TH><TH></TH></TR></THead>
            <TBody>
              {items.map(p => (
                <TR key={p.id}>
                  <TD className="font-mono text-[12px] text-purple-700">{p.patientUid}</TD>
                  <TD className="font-medium text-slate-900">{p.firstName} {p.middleName ? p.middleName+' ' : ''}{p.lastName}</TD>
                  <TD>{p.gender}</TD>
                  <TD>{p.phone || <span className="text-slate-400">—</span>}</TD>
                  <TD>{p.bloodGroup || <span className="text-slate-400">—</span>}</TD>
                  <TD><Badge variant={p.status==='active'?'green':'slate'}>{p.status}</Badge></TD>
                  <TD><button className="text-[12px] font-medium text-purple-700 hover:underline" onClick={()=>openEdit(p)}>Edit</button></TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onClose={()=>setOpen(false)} title={editing ? 'Edit patient' : 'Register patient'} description={editing ? `Update ${editing.patientUid}` : 'A CGMC ID will be assigned automatically.'}
        footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving || !form.firstName || !form.lastName || !form.gender}>{saving?'Saving...':(editing?'Save changes':'Register patient')}</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="First name *"><Input value={form.firstName} onChange={set('firstName')} /></Field>
          <Field label="Last name *"><Input value={form.lastName} onChange={set('lastName')} /></Field>
          <Field label="Middle name"><Input value={form.middleName} onChange={set('middleName')} /></Field>
          <Field label="Gender *"><select className="input-field" value={form.gender} onChange={set('gender')}><option>Male</option><option>Female</option><option>Other</option></select></Field>
          <Field label="Date of birth"><Input type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} /></Field>
          <Field label="Phone"><Input value={form.phone} onChange={set('phone')} /></Field>
          <Field label="Email"><Input type="email" value={form.email} onChange={set('email')} /></Field>
          <Field label="Blood group"><Input value={form.bloodGroup} onChange={set('bloodGroup')} placeholder="e.g. O+" /></Field>
          <Field label="Genotype"><Input value={form.genotype} onChange={set('genotype')} placeholder="e.g. AA" /></Field>
          <Field label="Address" className="sm:col-span-2"><Input value={form.address} onChange={set('address')} /></Field>
          <Field label="Allergies" className="sm:col-span-2"><Input value={form.allergies} onChange={set('allergies')} placeholder="Drug/food allergies" /></Field>
          <Field label="Medical history" className="sm:col-span-2"><textarea className="input-field min-h-[70px]" value={form.medicalHistory} onChange={set('medicalHistory')} /></Field>
          <Field label="Next of kin name"><Input value={form.nextOfKinName} onChange={set('nextOfKinName')} /></Field>
          <Field label="Next of kin phone"><Input value={form.nextOfKinPhone} onChange={set('nextOfKinPhone')} /></Field>
          <Field label="Relationship"><Input value={form.nextOfKinRelation} onChange={set('nextOfKinRelation')} /></Field>
        </div>
      </Dialog>
    </div>
  );
}

function Field({label, children, className=''}:{label:string;children:any;className?:string}) {
  return <label className={"block "+className}><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;
}
