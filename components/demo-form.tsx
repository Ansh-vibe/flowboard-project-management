"use client";
import { useState } from "react";
import { api } from "@/lib/api";
export function DemoForm(){const [msg,setMsg]=useState("");const [err,setErr]=useState("");
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setErr("");const f=new FormData(e.currentTarget);
  try{await api("/demo-requests",{method:"POST",body:JSON.stringify({name:f.get("name"),email:f.get("email"),company:f.get("company"),message:f.get("message")})});setMsg("Demo request saved. We will reach out soon.");e.currentTarget.reset();}
  catch(x){setErr(x instanceof Error?x.message:"Failed");}}
 return <form onSubmit={submit} className="mx-auto grid max-w-xl gap-3 rounded-3xl bg-white p-6 text-left shadow-xl shadow-violet-200">
  <h3 className="text-lg font-bold">Request a demo</h3>
  <input name="name" required placeholder="Your name" className="rounded-xl border border-slate-200 px-4 py-3"/>
  <input name="email" required type="email" placeholder="Work email" className="rounded-xl border border-slate-200 px-4 py-3"/>
  <input name="company" placeholder="Company" className="rounded-xl border border-slate-200 px-4 py-3"/>
  <textarea name="message" placeholder="What does your team need?" className="rounded-xl border border-slate-200 px-4 py-3"/>
  {msg&&<p className="text-sm text-emerald-600">{msg}</p>}{err&&<p className="text-sm text-red-600">{err}</p>}
  <button className="rounded-full bg-black py-3 font-medium text-white">Request demo</button></form>;}
