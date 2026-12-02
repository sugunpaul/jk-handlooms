"use client";

export function ContactForm() {
  return <form className="space-y-5" onSubmit={e=>e.preventDefault()}><Field label="Name"/><Field label="Email" type="email"/><Field label="Phone" type="tel"/><label className="block text-xs font-semibold tracking-widest">MESSAGE<textarea className="mt-2 min-h-36 w-full border border-border bg-card p-3 outline-none focus:border-primary"/></label><button className="button-primary">SEND MESSAGE</button></form>;
}

function Field({label,type="text"}:{label:string;type?:string}){return <label className="block text-xs font-semibold tracking-widest">{label.toUpperCase()}<input type={type} className="mt-2 h-12 w-full border border-border bg-card px-3 outline-none focus:border-primary"/></label>}
