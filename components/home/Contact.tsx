"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { CVModal } from "@/components/home/CVModal";
import { CVSheet } from "@/components/home/CVSheet";

const links = [
  { label: "Email", value: personalInfo.email, href: `mailto:${personalInfo.email}` },
  { label: "LinkedIn", value: "Mateo Garrido", href: personalInfo.linkedin },
  { label: "GitHub", value: "@mateogdr", href: personalInfo.github },
];

type FormState = "idle" | "loading" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  message: string;
}

export function Contact() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [cvOpen, setCvOpen] = useState(false);
  const [form, setForm] = useState<FormData>({ name: "", email: "", message: "" });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormState("loading");

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    if (res.ok) {
      setFormState("success");
    } else {
      setFormState("error");
    }
  };

  const inputClass =
    "w-full rounded-2xl bg-ground px-4 py-3.5 text-[17px] text-ink shadow-inset placeholder:text-muted focus:bg-paper focus:outline-none focus:ring-2 focus:ring-accent";
  const labelClass = "mb-2 block text-[15px] text-muted";

  return (
    <section id="contact" className="shell pt-28 md:pt-40">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col">
          <h2 className="h-section">Let&apos;s work together</h2>
          <p className="mt-6 max-w-[50ch] text-pretty text-lg leading-relaxed text-muted md:text-xl md:leading-relaxed">
            I&apos;m looking for internships and junior roles in data engineering, data science and machine learning. Based in
            Madrid and open to on-site, hybrid or remote roles.
          </p>
          <div id="cv" className="mt-14 grid scroll-mt-28 items-center gap-12 sm:grid-cols-[250px_1fr] lg:mt-auto lg:pt-14">
            <CVSheet onOpen={() => setCvOpen(true)} />
            <div>
              <Button href="/cv.pdf" external>
                Download CV
              </Button>
              <p className="mt-3 text-[15px] text-muted">Last updated: Nov 2026</p>
              <dl className="mt-8 space-y-4">
                {links.map((l) => (
                  <div key={l.label}>
                    <dt className="text-[15px] text-muted">{l.label}</dt>
                    <dd>
                      <a
                        href={l.href}
                        {...(l.href.startsWith("mailto") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                        className="text-lg font-medium tracking-snug text-ink underline decoration-ink/20 underline-offset-[5px] transition-colors hover:decoration-ink"
                      >
                        {l.value}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {formState === "success" ? (
          <div role="status" className="card flex min-h-[420px] flex-col justify-center p-8 md:p-10">
            <h3 className="text-3xl font-medium tracking-snug text-ink">Message sent</h3>
            <p className="mt-3 text-lg text-muted">Thanks for reaching out. I&apos;ll get back to you within 24 hours.</p>
            <Button
              className="mt-7 self-start"
              onClick={() => {
                setFormState("idle");
                setForm({ name: "", email: "", message: "" });
              }}
            >
              Send another message
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card flex flex-col gap-5 p-6 md:p-10">
            {formState === "error" && (
              <div role="alert" className="rounded-2xl bg-[#ffe9e6] px-4 py-3 text-[15px] text-ink">
                Your message wasn&apos;t sent. Email me directly at{" "}
                <a href={`mailto:${personalInfo.email}`} className="font-medium underline underline-offset-2">
                  {personalInfo.email}
                </a>
              </div>
            )}
            <div>
              <label htmlFor="name" className={labelClass}>
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                value={form.name}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                className={inputClass}
              />
            </div>
            <div className="flex flex-1 flex-col">
              <label htmlFor="message" className={labelClass}>
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={7}
                placeholder="Tell me about the role or project"
                value={form.message}
                onChange={handleChange}
                className={`${inputClass} flex-1 resize-none`}
              />
            </div>
            <Button type="submit" size="lg" disabled={formState === "loading"} className="w-full">
              {formState === "loading" ? "Sending" : "Send message"}
            </Button>
          </form>
        )}
      </div>
      <AnimatePresence>{cvOpen && <CVModal onClose={() => setCvOpen(false)} />}</AnimatePresence>
    </section>
  );
}
