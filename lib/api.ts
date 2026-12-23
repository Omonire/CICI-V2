import type { ApiError } from './types';
import { demoRequest } from './demo-api';
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/+$/, '').replace(/\/api$/, '');
function resolvePath(path:string){return API_BASE?`${API_BASE}${path.startsWith('/')?path:`/${path}`}`:path;}
export class ApiRequestError extends Error {code:string;status:number;details?:unknown;constructor(status:number,code:string,message:string,details?:unknown){super(message);this.code=code;this.status=status;this.details=details;}}
interface RequestOptions extends Omit<RequestInit,'body'>{body?:unknown;timeoutMs?:number;}
export async function api<T>(path:string,options:RequestOptions={}):Promise<T>{
const {body,timeoutMs=60000,headers,...rest}=options;
if(DEMO_MODE&&typeof window!=='undefined'){try{return await demoRequest<T>(path,rest.method??'GET',body);}catch(e){throw new ApiRequestError(400,'DEMO_REQUEST_FAILED',e instanceof Error?e.message:'Demo request failed');}}
const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),timeoutMs),isForm=body instanceof FormData;
try{const res=await fetch(resolvePath(path),{...rest,credentials:'include',headers:{...(body!==undefined&&!isForm?{'Content-Type':'application/json'}:{}),...headers},body:body!==undefined?(isForm?body:JSON.stringify(body)):undefined,signal:controller.signal});const type=res.headers.get('content-type')??'';let payload:unknown=null;if(type.includes('application/json'))payload=await res.json();else if(res.status!==204)payload=await res.text();if(!res.ok){const err=payload as ApiError|null;throw new ApiRequestError(res.status,err?.error?.code??'REQUEST_FAILED',err?.error?.message??`Request failed with status ${res.status}`,err?.error?.details);}return payload as T;}catch(e){if(e instanceof ApiRequestError)throw e;if(e instanceof DOMException&&e.name==='AbortError')throw new ApiRequestError(408,'TIMEOUT','The request took too long. Please try again.');throw new ApiRequestError(0,'NETWORK_ERROR','Could not reach the server. Is the API running?');}finally{clearTimeout(timer);}}
export const apiGet=<T>(path:string,options?:RequestOptions)=>api<T>(path,{...options,method:'GET'});
export const apiPost=<T>(path:string,body?:unknown,options?:RequestOptions)=>api<T>(path,{...options,method:'POST',body});
export const apiPut=<T>(path:string,body?:unknown,options?:RequestOptions)=>api<T>(path,{...options,method:'PUT',body});
export const apiDelete=<T>(path:string,options?:RequestOptions)=>api<T>(path,{...options,method:'DELETE'});
export function fileQuery<T>(path:string,file:File,options:RequestOptions={}):Promise<T>{const form=new FormData();form.append('file',file);return api<T>(path,{...options,method:'POST',body:form});}
export async function downloadFile(url:string,fallbackName:string):Promise<void>{const res=await fetch(resolvePath(url),{credentials:'include'});if(!res.ok)throw new ApiRequestError(res.status,'DOWNLOAD_FAILED','Could not download the file');const blob=await res.blob(),match=res.headers.get('content-disposition')?.match(/filename="?([^";]+)"?/i),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=match?.[1]??fallbackName;document.body.appendChild(link);link.click();link.remove();URL.revokeObjectURL(link.href);}
