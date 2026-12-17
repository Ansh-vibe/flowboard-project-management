"use client";
import { useCallback,useEffect,useState } from "react";
import Link from "next/link";
import { useParams,useRouter } from "next/navigation";
import { api, STATUSES, STATUS_LABEL } from "@/lib/api";
type Member={role:string;user:{id:string;email:string}};
type Comment={id:string;body:string;createdAt:string;user:{email:string}};
type Task={id:string;title:string;description:string;status:string;priority:string;labels:string[];dueDate:string|null;assignee:{id:string;email:string}|null;comments:Comment[]};
type Project={id:string;name:string;description:string;color:string;progress:number;taskCount:number;doneCount:number;members:Member[];tasks:Task[]};
export default function Board(){
 const {id}=useParams<{id:string}>();const router=useRouter();
 const [project,setProject]=useState<Project|null>(null);const [err,setErr]=useState("");const [q,setQ]=useState("");const [priority,setPriority]=useState("");
 const load=useCallback(async()=>{try{const d=await api<{project:Project}>(`/projects/${id}`);setProject(d.project);}catch(e){setErr(e instanceof Error?e.message:"Failed");}},[id]);
 useEffect(()=>{if(!localStorage.getItem("flowboard_token")){router.push("/login");return;}queueMicrotask(()=>{void load();});},[load,router]);
 async function act(fn:()=>Promise<unknown>){try{await fn();load();}catch(e){setErr(e instanceof Error?e.message:"Failed");}}
 if(!project) return <main className="mx-auto max-w-6xl px-6 py-10">{err?<p className="rounded-xl bg-red-50 p-4 text-red-700">{err} <Link href="/dashboard" className="underline">Back to workspace</Link></p>:<p>Loading board…</p>}</main>;
 const tasks=project.tasks.filter(t=>(!q||t.title.toLowerCase().includes(q.toLowerCase())||t.labels.join(" ").includes(q.toLowerCase()))&&(!priority||t.priority===priority));
 return <main className="mx-auto max-w-7xl px-6 py-8">
 <Link href="/dashboard" className="text-sm font-medium">← Workspace</Link>
 <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
  <div><span className="inline-block h-3 w-12 rounded-full" style={{background:project.color}}/>
  <h1 className="font-serif text-4xl">{project.name}</h1><p className="mt-1 text-slate-600">{project.description}</p>
  <p className="mt-2 text-sm font-medium">{project.progress}% complete · {project.doneCount}/{project.taskCount} tasks done</p></div>
  <div className="flex gap-2"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search tasks…" className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm"/>
  <select value={priority} onChange={e=>setPriority(e.target.value)} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm"><option value="">All priorities</option>{["LOW","MEDIUM","HIGH","URGENT"].map(p=><option key={p}>{p}</option>)}</select></div>
 </div>
 {err&&<p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
 <section className="mt-6 grid gap-4 rounded-3xl bg-white p-5 shadow lg:grid-cols-2">
  <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await api(`/projects/${id}/tasks`,{method:"POST",body:JSON.stringify({title:f.get("title"),description:f.get("description"),priority:f.get("priority"),labels:String(f.get("labels")??"").split(",").map(s=>s.trim()).filter(Boolean),dueDate:f.get("dueDate")?new Date(String(f.get("dueDate"))).toISOString():null,assigneeId:f.get("assigneeId")||null})});e.currentTarget.reset();});}} className="grid gap-2 md:grid-cols-2">
   <input name="title" required placeholder="New task title" className="rounded-xl border border-slate-200 px-3 py-2"/>
   <input name="description" placeholder="Description" className="rounded-xl border border-slate-200 px-3 py-2"/>
   <select name="priority" className="rounded-xl border border-slate-200 px-3 py-2">{["LOW","MEDIUM","HIGH","URGENT"].map(p=><option key={p}>{p}</option>)}</select>
   <select name="assigneeId" className="rounded-xl border border-slate-200 px-3 py-2"><option value="">Unassigned</option>{project.members.map(m=><option key={m.user.id} value={m.user.id}>{m.user.email}</option>)}</select>
   <input name="labels" placeholder="Labels, comma separated" className="rounded-xl border border-slate-200 px-3 py-2"/>
   <input name="dueDate" type="date" className="rounded-xl border border-slate-200 px-3 py-2"/>
   <button className="rounded-full bg-violet-700 py-2 font-medium text-white md:col-span-2">Add task</button></form>
  <div>
   <p className="text-sm font-bold">Members</p>
   <div className="mt-2 flex flex-wrap gap-2">{project.members.map(m=><span key={m.user.id} className="rounded-full bg-violet-50 px-3 py-1 text-xs">{m.user.email} · {m.role}</span>)}</div>
   <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await api(`/projects/${id}/members`,{method:"POST",body:JSON.stringify({email:f.get("email")})});e.currentTarget.reset();});}} className="mt-4 flex gap-2">
    <input name="email" type="email" required placeholder="Invite existing user by email" className="flex-1 rounded-xl border border-slate-200 px-3 py-2"/>
    <button className="rounded-full bg-black px-5 text-sm font-medium text-white">Invite</button></form>
   <p className="mt-2 text-xs text-slate-500">Only the project owner can invite. Invited users need a Flowboard account first.</p>
  </div>
 </section>
 <section className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
 {STATUSES.map(status=><div key={status} className="rounded-3xl bg-violet-50/70 p-4"
   onDragOver={e=>e.preventDefault()}
   onDrop={e=>{const taskId=e.dataTransfer.getData("text/plain");if(taskId)act(()=>api(`/tasks/${taskId}/move`,{method:"POST",body:JSON.stringify({status})}));}}>
  <h2 className="font-bold">{STATUS_LABEL[status]} <span className="text-slate-400">({tasks.filter(t=>t.status===status).length})</span></h2>
  {tasks.filter(t=>t.status===status).map(t=><article key={t.id} draggable onDragStart={e=>e.dataTransfer.setData("text/plain",t.id)} className="mt-3 rounded-2xl bg-white p-4 shadow-sm">
   <p className="font-bold">{t.title}</p>{t.description&&<p className="mt-1 text-sm text-slate-600">{t.description}</p>}
   <p className="mt-2 text-xs text-slate-500">{t.priority}{t.assignee?` · ${t.assignee.email}`:""}{t.dueDate?` · due ${new Date(t.dueDate).toLocaleDateString()}`:""}</p>
   {t.labels.length>0&&<div className="mt-2 flex flex-wrap gap-1">{t.labels.map(l=><span key={l} className="rounded-full bg-violet-100 px-2 py-0.5 text-xs text-violet-700">{l}</span>)}</div>}
   <div className="mt-3 flex flex-wrap gap-1">
    {STATUSES.filter(s=>s!==status).map(s=><button key={s} onClick={()=>act(()=>api(`/tasks/${t.id}/move`,{method:"POST",body:JSON.stringify({status:s})}))} className="rounded-full border border-slate-200 px-2 py-1 text-xs">→ {STATUS_LABEL[s]}</button>)}
    <button onClick={()=>{const title=prompt("Task title",t.title);if(title)act(()=>api(`/tasks/${t.id}`,{method:"PUT",body:JSON.stringify({title})}));}} className="rounded-full border border-slate-200 px-2 py-1 text-xs">Edit</button>
    <button onClick={()=>{if(confirm("Delete task?"))act(()=>api(`/tasks/${t.id}`,{method:"DELETE"}));}} className="rounded-full border border-red-200 px-2 py-1 text-xs text-red-600">Delete</button>
   </div>
   {t.comments.map(c=><p key={c.id} className="mt-2 rounded-xl bg-slate-50 p-2 text-xs"><b>{c.user.email}:</b> {c.body}</p>)}
   <form onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);act(async()=>{await api(`/tasks/${t.id}/comments`,{method:"POST",body:JSON.stringify({body:f.get("body")})});e.currentTarget.reset();});}} className="mt-2 flex gap-1">
    <input name="body" required placeholder="Add comment…" className="flex-1 rounded-full border border-slate-200 px-3 py-1 text-xs"/>
    <button className="rounded-full bg-violet-700 px-3 py-1 text-xs text-white">Post</button></form>
  </article>)}
 </div>)}
 </section></main>;}
