"use client";

import { useState } from "react";
import { site } from "@/content/site";

/** Template "Start a new game" form — opens the visitor's mail app (no backend, nothing faked). */
export default function MailComposer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `Portfolio signal${name ? ` from ${name}` : ""}`;
    const body = `${message}\n\n— ${name || "A visitor"}${email ? `\nReply-To: ${email}` : ""}`;
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field = "w-full border-[3px] border-[#15111F] bg-[#FFF7E6] px-3 py-2.5 text-[16px] text-[#15111F] placeholder:text-[#15111F]/45";
  const label = "block font-[family-name:var(--font-jetbrains)] text-[12px] uppercase tracking-[0.06em] text-[#15111F]/80 mb-1.5";

  return (
    <form onSubmit={submit} className="px-box bg-[#F3DFBC] p-5 md:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="mail-name" className={label}>Your name</label>
          <input id="mail-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ada Lovelace" className={field} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="mail-email" className={label}>Your email (for reply-to)</label>
          <input id="mail-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={field} autoComplete="email" />
        </div>
      </div>
      <div className="mt-4">
        <label htmlFor="mail-message" className={label}>What do you want to talk about?</label>
        <textarea id="mail-message" value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="A project, an internship, or just comparing notes…" className={field} required />
      </div>
      <button type="submit" className="px-box mt-5 bg-[#15111F] px-6 py-3 font-[family-name:var(--font-pixelify)] text-[18px] text-[#FFF7E6] transition-transform hover:-translate-y-0.5 active:translate-y-0.5">
        Press start ▸
      </button>
      <p className="mt-3 text-[13px] text-[#15111F]/80">Opens your mail app addressed to {site.email} — nothing is stored or sent anywhere else.</p>
    </form>
  );
}
