'use client';
import { useState } from 'react';
import { Plus, Receipt } from 'lucide-react';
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

type Invoice = { id:string; invoiceNumber:string; patientId:string; patientName:string; description:string; totalAmount:number; amountPaid:number; status:string; paymentMethod?:string; createdAt:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };
const v = (s:string)=> s==='paid'?'green': s==='cancelled'?'red': s==='partially_paid'?'amber':'slate';

export default function BillingPage(){
  const {success,error}=useToast();
  const [open,setOpen]=useState(false); const [payOpen,setPayOpen]=useState<Invoice|null>(null); const [saving,setSaving]=useState(false);
  const [form,setForm]=useState<any>({patientId:'',patientName:'',description:'',totalAmount:''});
  const [pay,setPay]=useState<any>({amount:'',paymentMethod:'cash'});
  const invs=useApi<{data:Invoice[];meta:any}>(()=>apiGet('/api/billing/invoices?page=1&pageSize=50'),[],true);
  const patients=useApi<{data:Patient[]}>(()=>apiGet('/api/patients?page=1&pageSize=200'),[],true);
  const items=invs.data?.data??[]; const ps=patients.data?.data??[];
  const pick=(id:string)=>{ const p=ps.find(x=>x.id===id); setForm((f:any)=>({...f,patientId:id, patientName:p?`${p.firstName} ${p.lastName}`:''})); };
  const save=async()=>{ setSaving(true); try{ await apiPost('/api/billing/invoices',{...form, totalAmount:Number(form.totalAmount)}); success('Invoice created'); setOpen(false); setForm({patientId:'',patientName:'',description:'',totalAmount:''}); invs.refetch(); } catch(e:any){ error('Could not create invoice', e.message);} finally{setSaving(false);} };
  const doPay=async()=>{ if(!payOpen) return; setSaving(true); try{ await apiPost(`/api/billing/invoices/${payOpen.id}/pay`,{amount:Number(pay.amount), paymentMethod:pay.paymentMethod}); success('Payment recorded'); setPayOpen(null); setPay({amount:'',paymentMethod:'cash'}); invs.refetch(); } catch(e:any){ error('Payment failed', e.message);} finally{setSaving(false);} };

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Billing & Invoices" description="Create invoices and record payments (Cash / POS / Transfer)." actions={<Button onClick={()=>setOpen(true)}><Plus className="h-4 w-4 mr-1.5"/>New invoice</Button>} />
      <Card><CardContent className="p-4">
        {invs.loading? <SkeletonTable rows={6} cols={7}/> : items.length===0 ? <EmptyState icon={<Receipt className="h-5 w-5"/>} title="No invoices" description="Create an invoice for a patient." action={{label:'New invoice', onClick:()=>setOpen(true)}} /> : (
          <Table><THead><TR><TH>Invoice #</TH><TH>Patient</TH><TH>Description</TH><TH>Total</TH><TH>Paid</TH><TH>Status</TH><TH></TH></TR></THead>
            <TBody>{items.map(it=>{ const bal = Number(it.totalAmount)-Number(it.amountPaid); return (<TR key={it.id}>
              <TD className="font-mono text-[12px] text-purple-700">{it.invoiceNumber}</TD>
              <TD className="font-medium">{it.patientName}</TD>
              <TD className="text-slate-600 max-w-[220px] truncate">{it.description}</TD>
              <TD>₦{Number(it.totalAmount).toLocaleString()}</TD>
              <TD>₦{Number(it.amountPaid).toLocaleString()}</TD>
              <TD><Badge variant={v(it.status) as any}>{it.status.replace('_',' ')}</Badge></TD>
              <TD>{it.status!=='paid' && it.status!=='cancelled' && <button className="text-[12px] font-medium text-purple-700 hover:underline" onClick={()=>{setPayOpen(it); setPay({amount: bal>0?String(bal):'', paymentMethod:'cash'});}}>Record payment</button>}</TD>
            </TR>); })}</TBody></Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onClose={()=>setOpen(false)} title="New invoice" description="Create a patient invoice." footer={<><Button variant="ghost" onClick={()=>setOpen(false)}>Cancel</Button><Button onClick={save} disabled={saving||!form.patientId||!form.description||!form.totalAmount}>{saving?'Saving...':'Create invoice'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient *"><select className="input-field" value={form.patientId} onChange={e=>pick(e.target.value)}><option value="">Select patient...</option>{ps.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}</select></L>
          <L label="Description *"><Input value={form.description} onChange={e=>setForm((f:any)=>({...f,description:e.target.value}))} placeholder="Consultation, lab tests, drugs..." /></L>
          <L label="Total amount (₦) *"><Input type="number" min="0" value={form.totalAmount} onChange={e=>setForm((f:any)=>({...f,totalAmount:e.target.value}))} /></L>
        </div>
      </Dialog>

      <Dialog open={!!payOpen} onClose={()=>setPayOpen(null)} title="Record payment" description={payOpen?`${payOpen.invoiceNumber} — ${payOpen.patientName}`:''} footer={<><Button variant="ghost" onClick={()=>setPayOpen(null)}>Cancel</Button><Button onClick={doPay} disabled={saving||!(Number(pay.amount)>0)}>{saving?'Saving...':'Record payment'}</Button></>}>
        <div className="space-y-3">
          {payOpen && <div className="rounded-lg bg-slate-50 border border-slate-100 px-3 py-2 text-[13px] text-slate-600">Balance due: <span className="font-semibold text-slate-900">₦{(Number(payOpen.totalAmount)-Number(payOpen.amountPaid)).toLocaleString()}</span></div>}
          <L label="Amount (₦) *"><Input type="number" min="0" value={pay.amount} onChange={e=>setPay((f:any)=>({...f,amount:e.target.value}))} /></L>
          <L label="Method *"><select className="input-field" value={pay.paymentMethod} onChange={e=>setPay((f:any)=>({...f,paymentMethod:e.target.value}))}><option value="cash">Cash</option><option value="pos">POS</option><option value="transfer">Transfer</option></select></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children}:{label:string;children:any}){return <label className="block"><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
