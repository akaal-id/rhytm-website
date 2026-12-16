"use client";

import { useState } from "react";
import styles from "./inquiry-form.module.css";

const types = ["Rumah", "Komersial", "Interior", "Lainnya"];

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
    if (data.name.trim().length < 2) next.name = "Tulis nama Anda.";
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contact.trim()) &&
      !/^[+\d][\d\s-]{7,}$/.test(data.contact.trim())
    )
      next.contact = "Isi email atau nomor WhatsApp yang valid.";
    if (data.message.trim().length < 10)
      next.message = "Ceritakan kebutuhan Anda, minimal 10 karakter.";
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
          Permintaan Anda terkirim.
        </p>
        <p className={styles.sentBody}>
          Terima kasih. Kami akan menghubungi Anda lewat kontak yang Anda
          tulis.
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
          Menanyakan proyek:{" "}
          <span className={styles.projectRefName}>{projectTitle}</span>
        </p>
      )}
      <div className={styles.honeypot} aria-hidden>
        <label>
          Situs web{" "}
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
          Nama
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
          Email atau WhatsApp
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
        <legend className="label">Jenis proyek</legend>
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
          Pesan singkat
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
        {status === "sending" ? "Mengirim…" : "Kirim permintaan"}
      </button>
    </form>
  );
}
