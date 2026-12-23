'use client';
import { useState } from 'react';
import { Plus, Pill } from 'lucide-react';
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

type Med = { id:string; name:string; genericName?:string; category?:string; stock:number; unitPrice:number; unit?:string; reorderLevel:number; };
type Rx = { id:string; patientName:string; medicineName:string; dosage?:string; frequency?:string; quantity:number; status:string; createdAt:string; };
type Patient = { id:string; firstName:string; lastName:string; patientUid:string };
const NEXT: Record<string,{label:string;to:string}[]> = { pending:[{label:'Mark paid',to:'paid'},{label:'Cancel',to:'cancelled'}], paid:[{label:'Dispense',to:'dispensed'}], dispensed:[], cancelled:[] };
const v = (s:string)=> s==='dispensed'?'green': s==='cancelled'?'red': s==='paid'?'brand':'amber';

export default function PharmacyPage(){
  const {success,error}=useToast();
  const [openMed,setOpenMed]=useState(false); const [openRx,setOpenRx]=useState(false); const [saving,setSaving]=useState(false);
  const [medForm,setMedForm]=useState<any>({name:'',genericName:'',category:'',unit:'tab',stock:0,reorderLevel:10,unitPrice:0});
  const [rxForm,setRxForm]=useState<any>({patientId:'',patientName:'',medicineId:'',medicineName:'',dosage:'',frequency:'',duration:'',quantity:1,instructions:''});
  const meds=useApi<{data:Med[];meta:any}>(()=>apiGet('/api/pharmacy/medicines?page=1&pageSize=100'),[],true);
  const rxs=useApi<{data:Rx[];meta:any}>(()=>apiGet('/api/pharmacy/prescriptions?page=1&pageSize=50'),[],true);
  const patients=useApi<{data:Patient[]}>(()=>apiGet('/api/patients?page=1&pageSize=200'),[],true);
  const m=meds.data?.data??[]; const r=rxs.data?.data??[]; const ps=patients.data?.data??[];
  const pickP=(id:string)=>{ const p=ps.find(x=>x.id===id); setRxForm((f:any)=>({...f,patientId:id, patientName:p?`${p.firstName} ${p.lastName}`:''})); };
  const pickM=(id:string)=>{ const med=m.find(x=>x.id===id); setRxForm((f:any)=>({...f,medicineId:id, medicineName:med?.name||''})); };
  const saveMed=async()=>{ setSaving(true); try{ await apiPost('/api/pharmacy/medicines',{...medForm, stock:Number(medForm.stock), reorderLevel:Number(medForm.reorderLevel), unitPrice:Number(medForm.unitPrice)}); success('Medicine added'); setOpenMed(false); setMedForm({name:'',genericName:'',category:'',unit:'tab',stock:0,reorderLevel:10,unitPrice:0}); meds.refetch(); } catch(e:any){ error('Could not save medicine', e.message);} finally{setSaving(false);} };
  const saveRx=async()=>{ setSaving(true); try{ await apiPost('/api/pharmacy/prescriptions',{...rxForm, quantity:Number(rxForm.quantity||1)}); success('Prescription created'); setOpenRx(false); setRxForm({patientId:'',patientName:'',medicineId:'',medicineName:'',dosage:'',frequency:'',duration:'',quantity:1,instructions:''}); rxs.refetch(); } catch(e:any){ error('Could not create prescription', e.message);} finally{setSaving(false);} };
  const move=async(id:string,status:string)=>{ try{ await apiPut(`/api/pharmacy/prescriptions/${id}/status`,{status}); success('Prescription updated'); rxs.refetch(); meds.refetch(); } catch(e:any){ error('Update failed', e.message);} };

  return (
    <div className="space-y-6 page-animate">
      <PageHeader title="Pharmacy" description="Manage medicines and dispense prescriptions." actions={<div className="flex gap-2"><Button variant="outline" onClick={()=>setOpenMed(true)}><Plus className="h-4 w-4 mr-1.5"/>Add medicine</Button><Button onClick={()=>setOpenRx(true)}><Plus className="h-4 w-4 mr-1.5"/>New prescription</Button></div>} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Medicines / stock</h3>
          {meds.loading? <SkeletonTable rows={4} cols={4}/> : m.length===0 ? <EmptyState icon={<Pill className="h-5 w-5"/>} title="No medicines" description="Add medicines to your catalog." action={{label:'Add medicine', onClick:()=>setOpenMed(true)}} /> : (
            <Table><THead><TR><TH>Name</TH><TH>Stock</TH><TH>Price</TH><TH>Status</TH></TR></THead>
              <TBody>{m.map(it=>(<TR key={it.id}><TD><div className="font-medium">{it.name}</div><div className="text-[11px] text-slate-400">{it.genericName||it.category||''}</div></TD><TD>{it.stock} {it.unit||''}</TD><TD>₦{Number(it.unitPrice).toLocaleString()}</TD><TD><Badge variant={it.stock<=it.reorderLevel?'red':'green'}>{it.stock<=it.reorderLevel?'Low':'OK'}</Badge></TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
        <Card><CardContent className="p-4">
          <h3 className="text-[14px] font-semibold text-slate-900 mb-3">Prescriptions</h3>
          {rxs.loading? <SkeletonTable rows={4} cols={4}/> : r.length===0 ? <p className="text-[13px] text-slate-500 py-6 text-center">No prescriptions.</p> : (
            <Table><THead><TR><TH>Patient</TH><TH>Medicine</TH><TH>Status</TH><TH></TH></TR></THead>
              <TBody>{r.map(it=>(<TR key={it.id}><TD className="font-medium">{it.patientName}</TD><TD><div>{it.medicineName}</div><div className="text-[11px] text-slate-400">{it.dosage} {it.frequency}</div></TD><TD><Badge variant={v(it.status) as any}>{it.status}</Badge></TD><TD><div className="flex gap-2">{(NEXT[it.status]||[]).map(a=><button key={a.to} onClick={()=>move(it.id,a.to)} className="text-[12px] font-medium text-purple-700 hover:underline">{a.label}</button>)}</div></TD></TR>))}</TBody></Table>
          )}
        </CardContent></Card>
      </div>

      <Dialog open={openMed} onClose={()=>setOpenMed(false)} title="Add medicine" footer={<><Button variant="ghost" onClick={()=>setOpenMed(false)}>Cancel</Button><Button onClick={saveMed} disabled={saving||!medForm.name}>{saving?'Saving...':'Save'}</Button></>}>
        <div className="grid grid-cols-2 gap-3">
          <L label="Name *" className="col-span-2"><Input value={medForm.name} onChange={e=>setMedForm((f:any)=>({...f,name:e.target.value}))} /></L>
          <L label="Generic name"><Input value={medForm.genericName} onChange={e=>setMedForm((f:any)=>({...f,genericName:e.target.value}))} /></L>
          <L label="Category"><Input value={medForm.category} onChange={e=>setMedForm((f:any)=>({...f,category:e.target.value}))} /></L>
          <L label="Unit"><Input value={medForm.unit} onChange={e=>setMedForm((f:any)=>({...f,unit:e.target.value}))} placeholder="tab, cap, ml" /></L>
          <L label="Stock qty"><Input type="number" value={medForm.stock} onChange={e=>setMedForm((f:any)=>({...f,stock:e.target.value}))} /></L>
          <L label="Reorder level"><Input type="number" value={medForm.reorderLevel} onChange={e=>setMedForm((f:any)=>({...f,reorderLevel:e.target.value}))} /></L>
          <L label="Unit price (₦)"><Input type="number" value={medForm.unitPrice} onChange={e=>setMedForm((f:any)=>({...f,unitPrice:e.target.value}))} /></L>
        </div>
      </Dialog>

      <Dialog open={openRx} onClose={()=>setOpenRx(false)} title="New prescription" footer={<><Button variant="ghost" onClick={()=>setOpenRx(false)}>Cancel</Button><Button onClick={saveRx} disabled={saving||!rxForm.patientId||!rxForm.medicineName}>{saving?'Saving...':'Create'}</Button></>}>
        <div className="space-y-3">
          <L label="Patient *"><select className="input-field" value={rxForm.patientId} onChange={e=>pickP(e.target.value)}><option value="">Select patient...</option>{ps.map(p=><option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.patientUid})</option>)}</select></L>
          <L label="Medicine *"><select className="input-field" value={rxForm.medicineId} onChange={e=>pickM(e.target.value)}><option value="">Select medicine...</option>{m.map(x=><option key={x.id} value={x.id}>{x.name} ({x.stock} in stock)</option>)}</select></L>
          <div className="grid grid-cols-2 gap-3">
            <L label="Dosage"><Input value={rxForm.dosage} onChange={e=>setRxForm((f:any)=>({...f,dosage:e.target.value}))} placeholder="500mg" /></L>
            <L label="Frequency"><Input value={rxForm.frequency} onChange={e=>setRxForm((f:any)=>({...f,frequency:e.target.value}))} placeholder="TDS" /></L>
            <L label="Duration"><Input value={rxForm.duration} onChange={e=>setRxForm((f:any)=>({...f,duration:e.target.value}))} placeholder="5 days" /></L>
            <L label="Quantity"><Input type="number" value={rxForm.quantity} onChange={e=>setRxForm((f:any)=>({...f,quantity:e.target.value}))} /></L>
          </div>
          <L label="Instructions"><Input value={rxForm.instructions} onChange={e=>setRxForm((f:any)=>({...f,instructions:e.target.value}))} placeholder="After meals" /></L>
        </div>
      </Dialog>
    </div>
  );
}
function L({label,children,className=''}:{label:string;children:any;className?:string}){return <label className={"block "+className}><span className="mb-1 block text-[12px] font-medium text-slate-600">{label}</span>{children}</label>;}
