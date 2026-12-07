"use client";
/**
 * "Write a letter" form → POST /api/contact.
 * On success the letter folds into an envelope and drops into the red post box.
 */
import { useEffect, useRef, useState, type FormEvent } from "react";
import { contactSchema } from "@/lib/contact-schema";
import { prefersReducedMotion } from "@/store/useAppStore";
import { PixelIcon } from "@/components/ui-kit/PixelIcon";
import { audio } from "@/audio";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; msg: string };
type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const startedAt = useRef(0);
  const letterRef = useRef<HTMLFormElement>(null);
  const envRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function postAnimation() {
    if (prefersReducedMotion() || !letterRef.current || !envRef.current || !boxRef.current) return;
    const { gsap } = await import("gsap");
    const letter = letterRef.current;
    const env = envRef.current;
    const box = boxRef.current;
    const lr = letter.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    const er = env.getBoundingClientRect();
    const tl = gsap.timeline();
    // fold the letter (stepped, pixel-y)
    tl.to(letter, { scaleY: 0.08, transformOrigin: "50% 50%", duration: 0.45, ease: "steps(6)" })
      .to(letter, { scaleX: 0.25, opacity: 0, duration: 0.25, ease: "steps(4)" })
      .set(env, {
        opacity: 1,
        x: lr.left + lr.width / 2 - (er.left + er.width / 2),
        y: lr.top + lr.height / 2 - (er.top + er.height / 2),
      })
      // fly to the slot, then drop in
      .to(env, {
        x: br.left + br.width / 2 - (er.left + er.width / 2),
        y: br.top + br.height * 0.28 - (er.top + er.height / 2),
        duration: 0.8,
        ease: "expo.inOut",
      })
      .to(env, { y: "+=24", scaleY: 0.1, opacity: 0, duration: 0.25, ease: "steps(3)" })
      .to(box, { x: 3, duration: 0.05, yoyo: true, repeat: 5, ease: "steps(1)" })
      .set(box, { x: 0 });
    await tl;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
      website: String(fd.get("website") ?? ""),
      t: startedAt.current || Date.now(),
    };
    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fe: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof FieldErrors;
        if (k && !fe[k]) fe[k] = issue.message;
      }
      setErrors(fe);
      const first = Object.keys(fe)[0];
      if (first) (e.currentTarget.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "The post office is closed right now.");
      audio.sfx("thunk");
      await postAnimation();
      setStatus({ kind: "sent" });
    } catch (err) {
      setStatus({ kind: "error", msg: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  return (
    <div className="post">
      {status.kind === "sent" ? (
        <div className="post__sent px-panel" role="status">
          <p className="t-pixel-24">Letter posted!</p>
          <p>Thanks for writing. I read every letter and will reply to the address you gave.</p>
          <button
            type="button"
            className="px-btn px-btn--ghost px-btn--sm"
            onClick={() => {
              startedAt.current = Date.now();
              setStatus({ kind: "idle" });
            }}
          >
            Write another
          </button>
        </div>
      ) : (
        <form ref={letterRef} className="letter" onSubmit={onSubmit} noValidate aria-describedby="letter-help">
          <p id="letter-help" className="letter__help">
            Dear Nisha, <span className="sr-only">All fields are required.</span>
          </p>
          <div className="letter__field">
            <label htmlFor="c-name">Your name</label>
            <input
              id="c-name"
              name="name"
              autoComplete="name"
              required
              maxLength={80}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "c-name-err" : undefined}
            />
            {errors.name ? (
              <p id="c-name-err" className="letter__err">
                {errors.name}
              </p>
            ) : null}
          </div>
          <div className="letter__field">
            <label htmlFor="c-email">Your email (so I can reply)</label>
            <input
              id="c-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={160}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "c-email-err" : undefined}
            />
            {errors.email ? (
              <p id="c-email-err" className="letter__err">
                {errors.email}
              </p>
            ) : null}
          </div>
          <div className="letter__field">
            <label htmlFor="c-message">Message</label>
            <textarea
              id="c-message"
              name="message"
              rows={6}
              required
              maxLength={4000}
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? "c-message-err" : undefined}
            />
            {errors.message ? (
              <p id="c-message-err" className="letter__err">
                {errors.message}
              </p>
            ) : null}
          </div>
          {/* honeypot: hidden from people and assistive tech */}
          <div className="letter__hp" aria-hidden="true">
            <label htmlFor="c-website">Website</label>
            <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="letter__actions">
            <button type="submit" className="px-btn" disabled={status.kind === "sending"}>
              <PixelIcon name="mail" size={16} />
              {status.kind === "sending" ? "Posting…" : "Post letter"}
            </button>
            <p className="letter__status" role="status" aria-live="polite">
              {status.kind === "error" ? (
                <span className="letter__err">
                  {status.msg} You can also reach me via LinkedIn on the departures board.
                </span>
              ) : null}
            </p>
          </div>
        </form>
      )}
      <div ref={boxRef} className="post__box" aria-hidden="true">
        <div
          className="prop post__box-art"
          style={{ ["--w" as string]: 28, ["--ph" as string]: 52, ["--art" as string]: "var(--art-postbox)" }}
        />
      </div>
      <div ref={envRef} className="post__env" aria-hidden="true" />
    </div>
  );
}
