"use client";

import { useState } from "react";
import styles from "./inquiry-form.module.css";

const types = ["Residential", "Commercial", "Interior", "Other"];

type Errors = Partial<Record<"name" | "contact" | "message", string>>;

async function submitInquiry(_data: Record<string, string>) {
  await new Promise((r) => setTimeout(r, 700));
}

export function InquiryForm({
  defaultType,
  projectTitle,
}: {
  defaultType?: string;
  projectTitle?: string;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = Object.fromEntries(f.entries()) as Record<string, string>;
    if (data.website) return;
    const next: Errors = {};
    if (data.name.trim().length < 2) next.name = "Please enter your name.";
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.trim()) &&
      !/^[+\d][\d\s-]{7,}$/.test(data.contact.trim())
    )
      next.contact = "Please enter a valid email or WhatsApp number.";
    if (data.message.trim().length < 10)
      next.message = "Tell us a bit about your needs (minimum 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;
    setStatus("sending");
    await submitInquiry(data);
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <div role="status" className={styles.sent}>
        <p className={`display ${styles.sentTitle}`}>
          Your inquiry has been sent.
        </p>
        <p className={styles.sentBody}>
          Thank you. We will reply through the contact details you provided.
        </p>
      </div>
    );
  }

  const err = (id: string, m?: string) =>
    m && (
      <p id={id} className={styles.error}>
        {m}
      </p>
    );

  return (
    <form onSubmit={onSubmit} noValidate className={styles.form}>
      {projectTitle && (
        <p className={styles.projectRef}>
          Inquiring about:{" "}
          <span className={styles.projectRefName}>{projectTitle}</span>
        </p>
      )}
      <div className={styles.honeypot} aria-hidden>
        <label>
          Website{" "}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
      <div>
        <label htmlFor="name" className="label">
          Name
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          className={styles.field}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "e-name" : undefined}
        />
        {err("e-name", errors.name)}
      </div>
      <div>
        <label htmlFor="contact" className="label">
          Email or WhatsApp
        </label>
        <input
          id="contact"
          name="contact"
          autoComplete="email"
          className={styles.field}
          aria-invalid={!!errors.contact}
          aria-describedby={errors.contact ? "e-contact" : undefined}
        />
        {err("e-contact", errors.contact)}
      </div>
      <fieldset>
        <legend className="label">Project type</legend>
        <div className={styles.chips}>
          {types.map((t) => (
            <label key={t} className={styles.chipLabel}>
              <input
                type="radio"
                name="type"
                value={t}
                defaultChecked={t === defaultType}
                className={`sr-only ${styles.chipInput}`}
              />
              <span className={styles.chipText}>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="message" className="label">
          Brief message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          className={styles.field}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "e-message" : undefined}
        />
        {err("e-message", errors.message)}
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className={styles.submitBtn}
      >
        {status === "sending" ? "Sending…" : "Send inquiry"}
      </button>
    </form>
  );
}
