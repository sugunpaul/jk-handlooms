"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export function ResetPasswordForm(){const [password,setPassword]=useState("");const [message,setMessage]=useState("");const [token,setToken]=useState<string|null>(null);
// The recovery link emailed by the API carries a one-time ?token=… parameter.
useEffect(()=>{setToken(new URLSearchParams(window.location.search).get("token"));},[]);
async function submit(e:React.FormEvent){e.preventDefault();if(!token)return;try{await api.resetPassword(token,password);setMessage("Your password has been updated.");}catch(error){setMessage(error instanceof Error?error.message:"Something went wrong. Please try again.");}}return <main className="section-shell grid min-h-[65vh] place-items-center py-16"><div className="w-full max-w-md"><h1 className="font-display text-5xl">Set a new password</h1>{token?<form onSubmit={submit} className="mt-8"><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="New password" className="h-12 w-full border border-border bg-card px-3"/><button className="button-primary mt-4 w-full">UPDATE PASSWORD</button></form>:<p className="mt-5 text-muted-foreground">Open the recovery link from your email to continue.</p>}{message&&<p className="mt-4 text-sm">{message}</p>}<Link href="/auth" className="mt-6 inline-block text-sm underline">Return to sign in</Link></div></main>}
