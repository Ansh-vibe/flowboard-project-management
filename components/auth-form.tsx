"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
export function AuthForm({mode}:{mode:"login"|"register"}){
 const router=useRouter();const [err,setErr]=useState("");const [busy,setBusy]=useState(false);
 async function submit(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);setErr("");const f=new FormData(e.currentTarget);
  try{const data=await api<{accessToken:string;user:{email:string;role:string}}>(`/auth/${mode}`,{method:"POST",body:JSON.stringify({email:f.get("email"),password:f.get("password")})});
   localStorage.setItem("flowboard_token",data.accessToken);localStorage.setItem("flowboard_user",JSON.stringify(data.user));router.push("/dashboard");}
  catch(x){setErr(x instanceof Error?x.message:"Failed");}finally{setBusy(false);}}
 return <main className="grid min-h-screen place-items-center bg-gradient-to-b from-violet-200 to-white px-6">
 <form onSubmit={submit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl shadow-violet-200">
 <Link href="/" className="font-bold">← Flowboard</Link>
 <h1 className="mt-4 font-serif text-3xl">{mode==="login"?"Welcome back":"Create your workspace"}</h1>
 <label className="mt-6 block text-sm font-medium">Email<input name="email" type="email" required className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
 <label className="mt-4 block text-sm font-medium">Password<input name="password" type="password" required minLength={8} className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3"/></label>
 {err&&<p className="mt-3 text-sm text-red-600">{err}</p>}
 <button disabled={busy} className="mt-6 w-full rounded-full bg-black py-3 font-medium text-white disabled:opacity-50">{busy?"Please wait…":mode==="login"?"Sign in":"Create account"}</button>
 <p className="mt-4 text-center text-sm text-slate-500">{mode==="login"?<>New here? <Link className="font-medium text-violet-700" href="/register">Create account</Link></>:<>Already have an account? <Link className="font-medium text-violet-700" href="/login">Sign in</Link></>}</p>
 </form></main>;}
