"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { contact } from "@/content/contact";
import { newsletter } from "@/content/newsletter";
import { AnimatedButton } from "@/components/ui/AnimatedButton";
import { VerifyMarker } from "@/components/ui/VerifyMarker";
import { cn } from "@/lib/cn";
import { buildMailto, openEmailDraft } from "@/lib/mailto";
import { ICON_STROKE } from "@/lib/tokens";

type SignupStatus = "idle" | "invalid" | "submitting" | "success";

/** Deliberately simple: something@something.tld. The receiving inbox is the real check. */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** mailto has no completion callback, so the confirmation follows a short beat. */
const HANDOFF_MS = 600;

export interface NewsletterSignupProps {
  className?: string;
}

/**
 * Footer sign-up for product updates. There is no mailing list service yet, so submitting opens
 * the visitor's email app with a ready-to-send request to the company inbox, and the copy says so
 * (content/newsletter.ts). States: idle, invalid (inline error tied to the field), submitting
 * (spinner, button disabled) and success (polite confirmation).
 */
export function NewsletterSignup({ className }: NewsletterSignupProps) {
  const id = useId().replace(/:/g, "");
  const headingId = `${id}-title`;
  const inputId = `${id}-email`;
  const messageId = `${id}-message`;
  const inputRef = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SignupStatus>("idle");

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
    },
    [],
  );

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_PATTERN.test(value)) {
      setStatus("invalid");
      inputRef.current?.focus();
      return;
    }
    setStatus("submitting");
    openEmailDraft(
      buildMailto(
        contact.email,
        newsletter.subject,
        `Please add ${value} to the IoT Pioneers product updates.`,
      ),
    );
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus("success");
    }, HANDOFF_MS);
  };

  const invalid = status === "invalid";
  const message =
    status === "invalid"
      ? newsletter.invalidMessage
      : status === "success"
        ? newsletter.successMessage
        : "";

  return (
    <VerifyMarker verified={newsletter.verified} className={className}>
      <div className="grid-page gap-y-6">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <h2 id={headingId} className="font-display text-h4 text-fg">
            {newsletter.title}
          </h2>
          <p className="mt-2 max-w-prose text-small text-fg-muted">{newsletter.text}</p>
        </div>

        <form
          noValidate
          aria-labelledby={headingId}
          onSubmit={submit}
          className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7"
        >
          <label htmlFor={inputId} className="text-small font-medium text-fg">
            {newsletter.inputLabel}
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              ref={inputRef}
              id={inputId}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              placeholder={newsletter.placeholder}
              aria-invalid={invalid || undefined}
              aria-describedby={message ? messageId : undefined}
              onChange={(event) => {
                setEmail(event.target.value);
                if (status !== "idle" && status !== "submitting") setStatus("idle");
              }}
              className={cn(
                "min-h-11 w-full min-w-0 flex-1 rounded-full border bg-raised px-4 text-body text-fg",
                "transition-colors duration-150 ease-out placeholder:text-fg-muted hover:border-fg",
                invalid ? "border-error" : "border-input",
              )}
            />
            <AnimatedButton type="submit" loading={status === "submitting"} className="shrink-0">
              {status === "submitting" ? newsletter.submittingLabel : newsletter.submitLabel}
            </AnimatedButton>
          </div>
          {/* One polite live region for the error and the confirmation. */}
          <p
            id={messageId}
            aria-live="polite"
            className={cn(
              "flex items-start gap-2 text-small",
              message && "mt-2",
              invalid ? "text-error" : "text-success",
            )}
          >
            {status === "invalid" ? (
              <CircleAlert
                aria-hidden="true"
                size={16}
                strokeWidth={ICON_STROKE}
                className="mt-0.5 shrink-0"
              />
            ) : null}
            {status === "success" ? (
              <CircleCheck
                aria-hidden="true"
                size={16}
                strokeWidth={ICON_STROKE}
                className="mt-0.5 shrink-0"
              />
            ) : null}
            {message}
          </p>
        </form>
      </div>
    </VerifyMarker>
  );
}
