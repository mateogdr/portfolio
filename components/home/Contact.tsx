"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Github, Linkedin, Mail, CheckCircle } from "lucide-react";
import { personalInfo } from "@/lib/data";
import { Button } from "@/components/ui/Button";
import { FadeIn, StaggerContainer, StaggerItem } from "@/components/animations/FadeIn";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { StatusBadge } from "@/components/ui/Badge";

const socialLinks = [
  {
    label: "GitHub",
    value: "@mateogdr",
    href: personalInfo.github,
    icon: Github,
    description: "Code & open source",
  },
  {
    label: "LinkedIn",
    value: "Mateo Garrido",
    href: personalInfo.linkedin,
    icon: Linkedin,
    description: "Professional profile",
  },
  {
    label: "Email",
    value: personalInfo.email,
    href: `mailto:${personalInfo.email}`,
    icon: Mail,
    description: "Best way to reach me",
  },
];

type FormState = "idle" | "loading" | "success" | "error";

interface FormData {
  name: string;
  email: string;
  message: string;
}

export function Contact() {
  const [formState, setFormState] = useState<FormState>("idle");
  const [form, setForm] = useState<FormData>({ name: "", email: "", message: "" });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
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

  const inputClass = cn(
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-[17px] text-ink placeholder-subtle",
    "transition-all duration-150",
    "focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15",
  );

  return (
    <section id="contact" className="scroll-mt-12 bg-paper py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1024px] gap-12 px-5 lg:grid-cols-2 lg:gap-14">
        {/* Left: heading + socials */}
        <div>
          <FadeIn>
            <Eyebrow index="05">Contact</Eyebrow>
            <h2 className="mt-3 text-4xl font-semibold tracking-display text-ink sm:text-[56px] sm:leading-[1.07]">
              Let&apos;s work together.
            </h2>
            <p className="mt-4 text-[19px] font-light leading-relaxed text-muted">
              I&apos;m looking for internships and junior roles in data engineering, data science and machine learning. Based in Madrid and open to on-site, hybrid or remote roles.
            </p>
          </FadeIn>

          {/* Availability indicator */}
          <FadeIn delay={0.1}>
            <div className="mb-8 mt-6">
              <StatusBadge>Available for internships &amp; junior roles</StatusBadge>
            </div>
          </FadeIn>

          <StaggerContainer className="space-y-3">
            {socialLinks.map((link) => {
              const Icon = link.icon;
              return (
                <StaggerItem key={link.label}>
                  <a
                    href={link.href}
                    target={link.href.startsWith("mailto") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="group flex items-center gap-4 rounded-2xl bg-frost p-4 transition-colors hover:bg-pebble"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                      <Icon size={16} className="text-ink transition-colors group-hover:text-accent" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-[15px] font-semibold text-ink">
                        {link.label}
                      </p>
                      <p className="text-[13px] text-muted">{link.description}</p>
                    </div>
                    <p className="ml-auto text-[13px] text-accent sm:text-[15px]">{link.value}</p>
                  </a>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>

        {/* Right: contact form */}
        <FadeIn delay={0.15} className="h-full">
          <div className="flex h-full flex-col rounded-[28px] bg-frost p-6 sm:p-8">
            {formState === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                role="status"
                aria-live="polite"
                className="flex min-h-[320px] flex-1 flex-col items-center justify-center text-center"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-accent-wash">
                  <CheckCircle size={24} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-semibold text-ink">
                  Message sent!
                </h3>
                <p className="mt-2 text-[15px] text-muted">
                  Thanks for reaching out. I&apos;ll get back to you within 24
                  hours.
                </p>
                <button
                  onClick={() => {
                    setFormState("idle");
                    setForm({ name: "", email: "", message: "" });
                  }}
                  className="mt-6 text-[15px] text-accent hover:underline"
                >
                  Send another message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-1 flex-col gap-4">
                {formState === "error" && (
                  <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                    Something went wrong. Please try emailing directly at{" "}
                    <a href={`mailto:${personalInfo.email}`} className="underline underline-offset-2">
                      {personalInfo.email}
                    </a>
                  </div>
                )}
                <div>
                  <label
                    htmlFor="name"
                    className="mb-1.5 block text-[13px] font-medium text-ink"
                  >
                    Name
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={form.name}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[13px] font-medium text-ink"
                  >
                    Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={handleChange}
                    className={inputClass}
                  />
                </div>

                <div className="flex flex-1 flex-col">
                  <label
                    htmlFor="message"
                    className="mb-1.5 block text-[13px] font-medium text-ink"
                  >
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    placeholder="Tell me about the role or project..."
                    value={form.message}
                    onChange={handleChange}
                    className={cn(inputClass, "flex-1 resize-none")}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={formState === "loading"}
                  ariaLabel={formState === "loading" ? "Sending message…" : "Send message"}
                  icon={
                    formState === "loading" ? (
                      <svg
                        className="animate-spin"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                    ) : (
                      <Send size={14} />
                    )
                  }
                  className="w-full justify-center"
                >
                  {formState === "loading" ? "Sending..." : "Send Message"}
                </Button>
              </form>
            )}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
