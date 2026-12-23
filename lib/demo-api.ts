import type { User, UserRole } from './types';
type Row = Record<string, any>;
type DemoState = {patients:Row[];visits:Row[];vitals:Row[];encounters:Row[];labs:Row[];medicines:Row[];prescriptions:Row[];invoices:Row[];appointments:Row[];admissions:Row[];staff:Row[];activity:Row[]};
const KEY='cici-v2-demo-state', SESSION='cici-v2-demo-user';
const accounts:Array<{email:string;password:string;name:string;role:UserRole}>=[
{email:'admin@cici-gyde.test',password:'Admin123!',name:'Cici-Gyde Demo Admin',role:'superadmin'},
{email:'doctor@cici-gyde.test',password:'Doctor123!',name:'Dr. Adaeze Okafor',role:'doctor'},
{email:'nurse@cici-gyde.test',password:'Nurse123!',name:'Nurse Grace Edo',role:'nurse'},
{email:'cashier@cici-gyde.test',password:'Cashier123!',name:'Cashier Emeka Nwosu',role:'cashier'}];
const now=()=>new Date().toISOString(), id=()=>globalThis.crypto?.randomUUID?.()??`demo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
const seed=():DemoState=>{
const patients=[{id:'p-001',patientUid:'CGMC-2026-0001',firstName:'Amara',lastName:'Okafor',gender:'Female',dateOfBirth:'1992-04-12',phone:'08030000001',bloodGroup:'O+',status:'active',createdAt:now()},{id:'p-002',patientUid:'CGMC-2026-0002',firstName:'David',lastName:'Eze',gender:'Male',dateOfBirth:'1986-09-03',phone:'08030000002',bloodGroup:'A+',status:'active',createdAt:now()},{id:'p-003',patientUid:'CGMC-2026-0003',firstName:'Ivie',lastName:'Aghahowa',gender:'Female',dateOfBirth:'2001-01-22',phone:'08030000003',bloodGroup:'B+',status:'active',createdAt:now()}];
return {patients,visits:[{id:'v-001',visitNumber:'VIS-2026-001',patientId:'p-001',patientName:'Amara Okafor',visitType:'outpatient',reason:'General check-up',status:'vitals_pending',createdAt:now()},{id:'v-002',visitNumber:'VIS-2026-002',patientId:'p-002',patientName:'David Eze',visitType:'outpatient',reason:'Headache',status:'ready_for_doctor',createdAt:now()}],
vitals:[{id:'vt-001',visitId:'v-002',patientId:'p-002',temperature:'36.8',bloodPressure:'120/80',pulse:'72',oxygenSaturation:'98',createdAt:now()}],
encounters:[{id:'e-001',visitId:'v-003',patientId:'p-003',doctorName:'Dr. Adaeze Okafor',chiefComplaint:'Routine review',diagnosis:'Demo review completed',status:'completed',createdAt:now()}],
labs:[{id:'l-001',patientId:'p-001',patientName:'Amara Okafor',testName:'Full blood count',priority:'normal',status:'pending',createdAt:now()}],
medicines:[{id:'m-001',name:'Paracetamol',genericName:'Paracetamol',category:'Analgesic',unit:'tablet',stock:240,reorderLevel:30,unitPrice:100},{id:'m-002',name:'Amoxicillin',genericName:'Amoxicillin',category:'Antibiotic',unit:'capsule',stock:120,reorderLevel:20,unitPrice:250}],
prescriptions:[{id:'rx-001',patientId:'p-001',patientName:'Amara Okafor',medicineId:'m-001',medicineName:'Paracetamol',dosage:'500mg',frequency:'Twice daily',duration:'3 days',quantity:6,status:'pending',createdAt:now()}],
invoices:[{id:'i-001',invoiceNumber:'INV-2026-001',patientId:'p-001',patientName:'Amara Okafor',description:'Consultation',totalAmount:12000,amountPaid:5000,status:'partial',createdAt:now()}],
appointments:[{id:'a-001',patientId:'p-002',patientName:'David Eze',doctorName:'Dr. Adaeze Okafor',appointmentDate:new Date().toISOString().slice(0,10),appointmentTime:'10:30',type:'consultation',reason:'Follow-up',status:'scheduled',createdAt:now()}],
admissions:[{id:'ad-001',patientId:'p-003',patientName:'Ivie Aghahowa',ward:'Ward A',bed:'A-03',reason:'Observation',status:'requested',createdAt:now()}],
staff:accounts.map((a,i)=>({id:`s-${i+1}`,name:a.name,email:a.email,role:a.role,status:'active'})),
activity:[{id:'act-001',action:'demo.seeded',entityType:'system',details:'Sample demonstration data loaded',createdAt:now()}]};};
function state():DemoState{if(typeof window==='undefined')return seed();try{const raw=window.localStorage.getItem(KEY);if(raw)return JSON.parse(raw) as DemoState;}catch{}const s=seed();window.localStorage.setItem(KEY,JSON.stringify(s));return s;}
function save(s:DemoState){window.localStorage.setItem(KEY,JSON.stringify(s));}
function user():User|null{try{return JSON.parse(window.localStorage.getItem(SESSION)||'null') as User|null;}catch{return null;}}
function record(s:DemoState,action:string,entityType:string,details?:string){s.activity.unshift({id:id(),action,entityType,details:details??null,createdAt:now()});}
function paged(rows:Row[],url:URL){const q=(url.searchParams.get('q')||'').toLowerCase();const filtered=q?rows.filter(x=>JSON.stringify(x).toLowerCase().includes(q)):rows;const n=Number(url.searchParams.get('page')||1),size=Number(url.searchParams.get('pageSize')||50);return {data:filtered.slice((n-1)*size,n*size),meta:{total:filtered.length,page:n,pageSize:size,totalPages:Math.ceil(filtered.length/size)}};}
export async function demoRequest<T>(path:string,method:string,body?:any):Promise<T>{
const url=new URL(path,'https://demo.local'),p=url.pathname.replace(/^\/api\/?/,'').replace(/\/$/,''),s=state();
if(p==='auth/login'&&method==='POST'){const a=accounts.find(x=>x.email.toLowerCase()===String(body?.email||'').toLowerCase()&&x.password===body?.password);if(!a)throw Error('Invalid demo email or password');const u:User={id:`demo-${a.role}`,email:a.email,name:a.name,role:a.role,status:'active',createdAt:now()};window.localStorage.setItem(SESSION,JSON.stringify(u));record(s,'login','user',u.email);save(s);return {user:u} as T;}
if(p==='auth/logout'){window.localStorage.removeItem(SESSION);return {success:true} as T;}
if(p==='auth/me'){const u=user();if(!u)throw Error('Not signed in');return {user:u} as T;}
if(!user())throw Error('Demo session expired. Please sign in again.');
if(p==='dashboard/overview')return {role:user()?.role,stats:{activeStaff:s.staff.length,patientsToday:s.patients.length,activeVisits:s.visits.filter(x=>!['completed','cancelled'].includes(x.status)).length,pendingBills:s.invoices.filter(x=>x.status!=='paid').length},activity:s.activity.slice(0,8)} as T;
const simple:Record<string,Row[]>={'patients':s.patients,'visits':s.visits,'vitals':s.vitals,'encounters':s.encounters,'lab':s.labs,'pharmacy/medicines':s.medicines,'pharmacy/prescriptions':s.prescriptions,'billing/invoices':s.invoices,'appointments':s.appointments,'admissions':s.admissions,'staff':s.staff,'activity':s.activity};
if(p==='visits/queue/nursing')return {data:s.visits.filter(x=>x.status==='vitals_pending')} as T;
if(p==='visits/queue/doctor')return {data:s.visits.filter(x=>['ready_for_doctor','in_consultation'].includes(x.status))} as T;
if(simple[p]&&method==='GET')return paged(simple[p],url) as T;
const parts=p.split('/'),collection=parts[0];
const target:Row[]|undefined=collection==='patients'?s.patients:collection==='visits'?s.visits:collection==='vitals'?s.vitals:collection==='encounters'?s.encounters:collection==='lab'?s.labs:collection==='appointments'?s.appointments:collection==='admissions'?s.admissions:collection==='staff'?s.staff:collection==='pharmacy'&&parts[1]==='medicines'?s.medicines:collection==='pharmacy'&&parts[1]==='prescriptions'?s.prescriptions:collection==='billing'?s.invoices:undefined;
if(method==='POST'&&collection==='billing'&&parts[1]==='invoices'&&parts[3]==='pay'){const item=s.invoices.find(x=>x.id===parts[2]);if(!item)throw Error('Invoice not found');item.amountPaid=Number(item.amountPaid||0)+Number(body?.amount||0);item.status=item.amountPaid>=item.totalAmount?'paid':'partial';record(s,'invoice.payment','billing',item.invoiceNumber);save(s);return {data:item} as T;}\nif(method==='POST'&&target){const item:Row={id:id(),...body,createdAt:now(),status:body?.status??'pending'};if(collection==='patients')item.patientUid=`CGMC-2026-${String(s.patients.length+1).padStart(4,'0')}`;if(collection==='visits'){const pt=s.patients.find(x=>x.id===body.patientId);item.visitNumber=`VIS-2026-${String(s.visits.length+1).padStart(3,'0')}`;item.patientName=pt?`${pt.firstName} ${pt.lastName}`:body.patientName;item.status='vitals_pending';}target.unshift(item);if(collection==='vitals'){const visit=s.visits.find(x=>x.id===body?.visitId);if(visit)visit.status='ready_for_doctor';}if(collection==='encounters'){const visit=s.visits.find(x=>x.id===body?.visitId);if(visit)visit.status='completed';}record(s,`${collection}.created`,collection,item.patientName??item.name??'Demo record');save(s);return {data:item} as T;}
if(method==='POST'&&collection==='billing'&&parts[1]==='invoices'&&parts[3]==='pay'){const item=s.invoices.find(x=>x.id===parts[2]);if(!item)throw Error('Invoice not found');item.amountPaid=Number(item.amountPaid||0)+Number(body?.amount||0);item.status=item.amountPaid>=item.totalAmount?'paid':'partial';record(s,'invoice.payment','billing',item.invoiceNumber);save(s);return {data:item} as T;}
if(method==='PUT'&&collection==='pharmacy'&&parts[1]==='prescriptions'&&parts[3]==='status'){const item=s.prescriptions.find(x=>x.id===parts[2]);if(!item)throw Error('Prescription not found');item.status=body.status;save(s);return {data:item} as T;}
if(method==='PUT'&&target&&parts[1]){const item=target.find(x=>x.id===parts[1]);if(!item)throw Error('Demo record not found');Object.assign(item,body);record(s,`${collection}.updated`,collection,item.patientName??item.name);save(s);return {data:item} as T;}
throw Error(`Demo mode does not support ${method} ${p}`);
}
