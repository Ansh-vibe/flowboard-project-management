"use client";
import { useCallback,useEffect,useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, STATUS_LABEL } from "@/lib/api";
type Project={id:string;name:string;description:string;color:string;dueDate:string|null;progress:number;taskCount:number;myRole:string};
type MyTask={id:string;title:string;status:string;priority:string;dueDate:string|null;project:{id:string;name:string;color:string}};
type Demo={id:string;name:string;email:string;company:string;message:string;createdAt:string};
export default function Dashboard(){
 const router=useRouter();
 const [projects,setProjects]=useState<Project[]>([]);const [myTasks,setMyTasks]=useState<MyTask[]>([]);
 const [demos,setDemos]=useState<Demo[]>([]);const [err,setErr]=useState("");const [q,setQ]=useState("");
 const user=typeof window!=="undefined"?JSON.parse(localStorage.getItem("flowboard_user")??"null"):null;
 const load=useCallback(async()=>{try{
   const [p,t]=await Promise.all([api<{data:Project[]}>("/projects"),api<{data:MyTask[]}>(`/my-tasks${q?`?q=${encodeURIComponent(q)}`:""}`)]);
   setProjects(p.data);setMyTasks(t.data);
   if(user?.role==="ADMIN"){const d=await api<{data:Demo[]}>("/demo-requests");setDemos(d.data);}
 }catch(e){setErr(e instanceof Error?e.message:"Failed to load");}},[q,user?.role]);
 useEffect(()=>{if(!localStorage.getItem("flowboard_token")){router.push("/login");return;}queueMicrotask(()=>{void load();});},[load,router]);
 async function create(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);
  try{await api("/projects",{method:"POST",body:JSON.stringify({name:f.get("name"),description:f.get("description"),color:f.get("color"),dueDate:f.get("dueDate")?new Date(String(f.get("dueDate"))).toISOString():null})});e.currentTarget.reset();load();}
  catch(x){setErr(x instanceof Error?x.message:"Failed");}}
 async function remove(id:string){if(!confirm("Delete this project and all its tasks?"))return;await api(`/projects/${id}`,{method:"DELETE"});load();}
 return <main className="mx-auto max-w-6xl px-6 py-8">
 <header className="flex items-center justify-between"><Link href="/" className="font-bold">Flowboard</Link>
 <div className="flex items-center gap-4 text-sm"><span>{user?.email} {user?.role==="ADMIN"?"(Admin)":""}</span>
 <button className="rounded-full bg-black px-4 py-2 text-white" onClick={()=>{localStorage.clear();router.push("/");}}>Sign out</button></div></header>
 <h1 className="mt-8 font-serif text-4xl">Your workspace</h1>
 {err&&<p className="mt-3 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
 <form onSubmit={create} className="mt-6 grid gap-3 rounded-3xl bg-white p-6 shadow md:grid-cols-[1fr_1fr_auto_auto_auto]">
  <input name="name" required placeholder="Project name" className="rounded-xl border border-slate-200 px-4 py-3"/>
  <input name="description" placeholder="Description" className="rounded-xl border border-slate-200 px-4 py-3"/>
  <input name="color" type="color" defaultValue="#7c3aed" className="h-12 w-14 rounded-xl border border-slate-200"/>
  <input name="dueDate" type="date" className="rounded-xl border border-slate-200 px-3 py-3"/>
  <button className="rounded-full bg-violet-700 px-6 font-medium text-white">Create project</button></form>
 <section className="mt-8 grid gap-5 md:grid-cols-3">
 {projects.map(p=><article key={p.id} className="rounded-3xl bg-white p-6 shadow">
  <span className="inline-block h-3 w-10 rounded-full" style={{background:p.color}}/>
  <h2 className="mt-3 text-lg font-bold">{p.name}</h2><p className="mt-1 line-clamp-2 text-sm text-slate-600">{p.description||"No description"}</p>
  <p className="mt-3 text-xs text-slate-500">{p.myRole} · {p.taskCount} tasks{p.dueDate?` · due ${new Date(p.dueDate).toLocaleDateString()}`:""}</p>
  <div className="mt-3 h-2 rounded-full bg-violet-100"><div className="h-2 rounded-full bg-violet-700" style={{width:`${p.progress}%`}}/></div>
  <p className="mt-1 text-sm font-medium">{p.progress}% complete</p>
  <div className="mt-4 flex gap-2"><Link href={`/projects/${p.id}`} className="rounded-full bg-black px-4 py-2 text-sm text-white">Open board</Link>
  {p.myRole==="OWNER"&&<button onClick={()=>remove(p.id)} className="rounded-full border border-red-200 px-4 py-2 text-sm text-red-600">Delete</button>}</div>
 </article>)}
 {projects.length===0&&<p className="text-slate-500">No projects yet — create your first one above.</p>}
 </section>
 <section className="mt-12 rounded-3xl bg-white p-6 shadow">
  <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-2xl">My tasks</h2>
  <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search my tasks…" className="rounded-full border border-slate-200 px-4 py-2 text-sm"/></div>
  {myTasks.map(t=><Link key={t.id} href={`/projects/${t.project.id}`} className="mt-3 flex items-center justify-between rounded-2xl border border-slate-100 px-4 py-3 text-sm">
   <span><b>{t.title}</b> <span className="text-slate-500">· {t.project.name}</span></span>
   <span>{STATUS_LABEL[t.status]} · {t.priority}{t.dueDate?` · ${new Date(t.dueDate).toLocaleDateString()}`:""}</span></Link>)}
  {myTasks.length===0&&<p className="mt-3 text-sm text-slate-500">Nothing assigned to you yet.</p>}
 </section>
 {user?.role==="ADMIN"&&<section className="mt-8 rounded-3xl bg-white p-6 shadow"><h2 className="font-serif text-2xl">Demo requests</h2>
 {demos.map(d=><article key={d.id} className="mt-3 rounded-2xl border border-slate-100 p-4 text-sm"><b>{d.name}</b> · {d.email} {d.company&&`· ${d.company}`}<p className="mt-1 text-slate-600">{d.message}</p><p className="text-xs text-slate-400">{new Date(d.createdAt).toLocaleString()}</p></article>)}
 {demos.length===0&&<p className="mt-3 text-sm text-slate-500">No demo requests yet.</p>}</section>}
 </main>;}
