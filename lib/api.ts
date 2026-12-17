export const API_URL=process.env.NEXT_PUBLIC_API_URL??"http://localhost:4003";
export function token(){return typeof window==="undefined"?null:localStorage.getItem("flowboard_token");}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const res=await fetch(`${API_URL}/api${path}`,{...options,headers:{"Content-Type":"application/json",...(token()?{Authorization:`Bearer ${token()}`}:{}),...(options.headers??{})}});
 const data=await res.json().catch(()=>({}));
 if(!res.ok) throw new Error(data?.error?.message??`Request failed (${res.status})`);
 return data as T;
}
export const STATUSES=["TODO","IN_PROGRESS","REVIEW","DONE"] as const;
export const STATUS_LABEL:Record<string,string>={TODO:"To Do",IN_PROGRESS:"In Progress",REVIEW:"Review",DONE:"Done"};
export function progressLabel(done:number,total:number){return total===0?"No tasks yet":`${done}/${total} done`;}
