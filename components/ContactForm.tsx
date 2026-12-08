"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { propertyTypes, serviceOptions, site } from "@/lib/site";
import styles from "./ContactForm.module.css";

type Status = "idle" | "submitting" | "error" | "invalid";

type FieldName = "name" | "phone" | "email" | "propertyType" | "service";

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "0x4AAAAAAGlzAxtQuIvLlrzQ";

const REQUIRED_FIELDS: FieldName[] = [
  "name",
  "phone",
  "email",
  "propertyType",
  "service",
];

const FIELD_LABELS: Record<FieldName, string> = {
  name: "Name",
  phone: "Phone number",
  email: "Email",
  propertyType: "Property type",
  service: "Type of project",
};

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

function RequiredMark() {
  return (
    <span aria-hidden="true" className={styles.required}>
      *
    </span>
  );
}

function fieldClass(base: string, invalid: boolean) {
  return invalid ? `${base} ${styles.invalid}` : base;
}

function formatMissingFields(fields: Set<FieldName>) {
  const labels = REQUIRED_FIELDS.filter((field) => fields.has(field)).map(
    (field) => FIELD_LABELS[field],
  );

  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

export default function ContactForm() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("idle");
  const [invalidFields, setInvalidFields] = useState<Set<FieldName>>(new Set());
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReady, setTurnstileReady] = useState(false);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (window.turnstile) setTurnstileReady(true);
  }, []);

  useEffect(() => {
    if (!turnstileReady || !turnstileRef.current || !window.turnstile) return;
    if (widgetIdRef.current !== null) return;

    widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      callback: (token) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });

    return () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [turnstileReady]);

  function resetTurnstile() {
    setTurnstileToken("");
    if (widgetIdRef.current !== null && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
  }

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const missing = new Set<FieldName>();

    for (const field of REQUIRED_FIELDS) {
      const value = String(data.get(field) ?? "").trim();
      if (!value) missing.add(field);
    }

    return missing;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const missing = validate(form);

    if (missing.size > 0) {
      setInvalidFields(missing);
      setStatus("invalid");
      return;
    }

    const formData = new FormData(form);
    const token =
      turnstileToken ||
      String(formData.get("cf-turnstile-response") ?? "").trim();

    if (!token) {
      setStatus("error");
      return;
    }

    setInvalidFields(new Set());
    setStatus("submitting");

    const data = Object.fromEntries(formData);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, turnstileToken: token }),
      });
      if (!res.ok) {
        resetTurnstile();
        setStatus("error");
        return;
      }
      router.push("/thank-you");
    } catch {
      resetTurnstile();
      setStatus("error");
    }
  }

  function clearField(field: FieldName) {
    if (!invalidFields.has(field)) return;
    const next = new Set(invalidFields);
    next.delete(field);
    setInvalidFields(next);
    if (next.size === 0) setStatus("idle");
  }

  const missingLabelList =
    invalidFields.size > 0 ? formatMissingFields(invalidFields) : "";

  return (
    <form noValidate onSubmit={handleSubmit} className={styles.form}>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onLoad={() => setTurnstileReady(true)}
      />
      <h3 className={styles.title}>Request a free estimate</h3>
      <p className={styles.requiredNote}>
        Fields Marked With An Asterisk (<span className={styles.requiredInline}>*</span>)
        Are Required.
      </p>
      {status === "invalid" && invalidFields.size > 0 && (
        <p role="alert" className={styles.errorBox}>
          Please complete the required fields so we can get back to you:{" "}
          {missingLabelList}. The message field&nbsp;is&nbsp;optional.
        </p>
      )}
      <div className={styles.row}>
        <label className={styles.label}>
          <span>
            Name:<RequiredMark />
          </span>
          <input
            required
            name="name"
            autoComplete="name"
            aria-invalid={invalidFields.has("name")}
            className={fieldClass(styles.input, invalidFields.has("name"))}
            onInput={() => clearField("name")}
          />
        </label>
        <label className={styles.label}>
          <span>
            Phone:<RequiredMark />
          </span>
          <input
            required
            type="tel"
            name="phone"
            autoComplete="tel"
            aria-invalid={invalidFields.has("phone")}
            className={fieldClass(styles.input, invalidFields.has("phone"))}
            onInput={() => clearField("phone")}
          />
        </label>
      </div>
      <label className={styles.label}>
        <span>
          Email:<RequiredMark />
        </span>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          aria-invalid={invalidFields.has("email")}
          className={fieldClass(styles.input, invalidFields.has("email"))}
          onInput={() => clearField("email")}
        />
      </label>
      <fieldset className={styles.fieldset}>
        <legend className={styles.label}>
          <span>
            Property type:<RequiredMark />
          </span>
        </legend>
        <div className={styles.radios}>
          {propertyTypes.map((type) => (
            <label
              key={type}
              className={fieldClass(
                styles.radio,
                invalidFields.has("propertyType"),
              )}
            >
              <input
                required
                type="radio"
                name="propertyType"
                value={type}
                onChange={() => clearField("propertyType")}
              />
              {type}
            </label>
          ))}
        </div>
      </fieldset>
      <label className={styles.label}>
        <span>
          Type of project:<RequiredMark />
        </span>
        <select
          required
          name="service"
          defaultValue=""
          aria-invalid={invalidFields.has("service")}
          className={fieldClass(styles.select, invalidFields.has("service"))}
          onChange={() => clearField("service")}
        >
          <option value="" disabled>
            Select a project type
          </option>
          {serviceOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      <label className={styles.label}>
        Tell us about the project:
        <textarea name="message" rows={4} className={styles.textarea} />
      </label>
      <div ref={turnstileRef} className={styles.turnstile} />
      <button
        type="submit"
        disabled={status === "submitting"}
        aria-busy={status === "submitting"}
        className={styles.submit}
      >
        {status === "submitting" ? "Sending…" : "Send My Request"}
      </button>
      {status === "error" && (
        <p role="alert" className={styles.error}>
          Your request didn&apos;t go through. Please try again or call us at{" "}
          <a href={site.phoneHref} className={styles.errorLink}>
            {site.phone}
          </a>
          .
        </p>
      )}
    </form>
  );
}
