"use client";

import { useState, useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { site } from "@/lib/site";

export default function Contact() {
  const root = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    // Skip if user prefers reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    if (!root.current) return;

    // Animate left side heading
    const heading = root.current.querySelector(".contact-grid > div:first-child h2") as HTMLElement;
    if (heading) {
      gsap.set(heading, { autoAlpha: 0, x: -50 });
      gsap.to(heading, {
        autoAlpha: 1,
        x: 0,
        duration: 0.8,
        scrollTrigger: {
          trigger: heading,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }

    // Animate left side description
    const description = root.current.querySelector(".contact-grid > div:first-child .contact-lead") as HTMLElement;
    if (description) {
      gsap.set(description, { autoAlpha: 0, x: -50 });
      gsap.to(description, {
        autoAlpha: 1,
        x: 0,
        duration: 0.8,
        delay: 0.1,
        scrollTrigger: {
          trigger: description,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }

    // Animate contact list items
    const listItems = root.current.querySelectorAll(".contact-list > div") as NodeListOf<HTMLElement>;
    listItems.forEach((item, index) => {
      gsap.set(item, { autoAlpha: 0, y: 30 });
      gsap.to(item, {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        delay: index * 0.15,
        scrollTrigger: {
          trigger: item,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    });

    // Animate right side form
    const form = root.current.querySelector(".contact-grid > form") as HTMLElement;
    if (form) {
      gsap.set(form, { autoAlpha: 0, x: 50 });
      gsap.to(form, {
        autoAlpha: 1,
        x: 0,
        duration: 0.8,
        delay: 0.2,
        scrollTrigger: {
          trigger: form,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    }

    // Animate form labels
    const labels = root.current.querySelectorAll(".contact-grid > form label") as NodeListOf<HTMLElement>;
    labels.forEach((label, index) => {
      gsap.set(label, { autoAlpha: 0, y: 20 });
      gsap.to(label, {
        autoAlpha: 1,
        y: 0,
        duration: 0.5,
        delay: 0.2 + index * 0.1,
        scrollTrigger: {
          trigger: label,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      });
    });
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      form.reset();
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setState("idle");
    }
  }

  return (
    <section ref={root} id="contact" className="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div>
          <h2 id="contact-title">Come say hello.</h2>
          <p className="muted contact-lead">Walk in for a coffee, or send us feedback and questions. We read every message.</p>
          <dl className="contact-list">
            <div>
              <dt>Find us</dt>
              <dd>{site.address}</dd>
            </div>
            <div>
              <dt>Timings</dt>
              <dd>{site.hours}</dd>
            </div>
            <div>
              <dt>Call or write</dt>
              <dd>
                {site.phone}
                <br />
                {site.email}
              </dd>
            </div>
          </dl>
        </div>

        <form className="card form" onSubmit={onSubmit} noValidate>
          {state === "sent" ? (
            <div className="form-done" role="status">
              <span aria-hidden="true">☕</span>
              <h3>Message sent</h3>
              <p className="muted">Thank you. We&apos;ll get back to you soon.</p>
              <button type="button" className="btn btn-dark" onClick={() => setState("idle")}>
                Send another message
              </button>
            </div>
          ) : (
            <>
              <label>
                Your name
                <input name="name" autoComplete="name" required />
              </label>
              <label>
                Email
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label>
                Message
                <textarea name="message" rows={4} required />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button className="btn btn-dark" disabled={state === "sending"}>
                {state === "sending" ? "Sending…" : "Send message"}
              </button>
            </>
          )}
        </form>
      </div>
    </section>
  );
}
