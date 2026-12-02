"use client";

import { useEffect, useRef, useState } from "react";
import { FlaskConical, Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const LENGTH = 6;

export function OtpDialog({
  open,
  onOpenChange,
  phoneLabel,
  testOtp,
  resendIn,
  issueId,
  onVerify,
  onResend,
  onChangeNumber,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Display form, e.g. "+91 98765 43210". */
  phoneLabel: string;
  /** Code shown for testing (API in OTP test mode). */
  testOtp?: string | undefined;
  /** Seconds until a new code may be requested. */
  resendIn: number;
  /** Changes every time a new code is issued; resets the boxes and countdown. */
  issueId: number;
  /** Resolves on success; throws with a user-facing message on failure. */
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
  onChangeNumber: () => void;
}) {
  const [digits, setDigits] = useState<string[]>(() => Array(LENGTH).fill(""));
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(resendIn);
  const [seenIssue, setSeenIssue] = useState(issueId);
  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  // A new code was issued: clear the boxes and restart the timer (adjusting state during render).
  if (seenIssue !== issueId) {
    setSeenIssue(issueId);
    setSecondsLeft(resendIn);
    setDigits(Array(LENGTH).fill(""));
    setError("");
  }

  useEffect(() => {
    if (!open || secondsLeft <= 0) return;
    const id = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [open, secondsLeft]);

  const code = digits.join("");
  const complete = code.length === LENGTH;
  const focus = (i: number) => inputs.current[Math.max(0, Math.min(LENGTH - 1, i))]?.focus();

  const fill = (value: string, from = 0) => {
    const chars = value.replace(/\D/g, "").slice(0, LENGTH - from).split("");
    if (!chars.length) return;
    setDigits((d) => {
      const next = [...d];
      chars.forEach((c, k) => (next[from + k] = c));
      return next;
    });
    setError("");
    focus(from + chars.length);
  };

  const onChange = (i: number, value: string) => {
    if (!value) {
      setDigits((d) => d.map((v, k) => (k === i ? "" : v)));
      return;
    }
    const onlyDigits = value.replace(/\D/g, "");
    if (!onlyDigits) return;
    // Whole code at once (SMS autofill puts it in the first box) vs. a single typed digit
    // (typing over an existing digit gives "old+new", so keep the last one).
    if (onlyDigits.length >= LENGTH) fill(onlyDigits, 0);
    else fill(onlyDigits.slice(-1), i);
  };

  const onKeyDown = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) setDigits((d) => d.map((v, k) => (k === i ? "" : v)));
      else if (i > 0) {
        setDigits((d) => d.map((v, k) => (k === i - 1 ? "" : v)));
        focus(i - 1);
      }
      setError("");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      focus(i + 1);
    } else if (e.key === "Enter" && complete) {
      void verify();
    }
  };

  const verify = async () => {
    if (!complete || verifying) {
      if (!complete) setError("Enter all 6 digits.");
      return;
    }
    setVerifying(true);
    setError("");
    try {
      await onVerify(code);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
      setDigits(Array(LENGTH).fill(""));
      focus(0);
    } finally {
      setVerifying(false);
    }
  };

  const resend = async () => {
    setResending(true);
    setError("");
    try {
      await onResend();
      focus(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t send a new code.");
    } finally {
      setResending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !verifying && onOpenChange(o)}>
      <DialogContent
        className="max-w-[calc(100%-2rem)] gap-0 rounded-xl border-border bg-card p-6 font-body sm:max-w-md sm:p-8"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          focus(0);
        }}
      >
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-cream text-primary">
          <ShieldCheck size={26} strokeWidth={1.6} />
        </span>
        <DialogTitle className="mt-5 text-center font-heading text-2xl font-bold">Verify your number</DialogTitle>
        <DialogDescription className="mt-2 text-center text-sm leading-6">
          Enter the 6-digit code sent to
          <br />
          <span className="font-medium text-foreground">{phoneLabel}</span>{" "}
          <button type="button" onClick={onChangeNumber} className="text-primary underline-offset-2 hover:underline">
            Change
          </button>
        </DialogDescription>

        {testOtp && (
          <div className="mt-6 flex items-center justify-between gap-3 rounded-lg border border-dashed border-accent/60 bg-cream/70 px-4 py-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-(--text-accent)">
                <FlaskConical size={13} /> Test mode · no SMS sent
              </p>
              <p className="mt-1 font-heading text-2xl font-bold tracking-[0.3em] text-(--text-primary)">{testOtp}</p>
            </div>
            <button
              type="button"
              onClick={() => fill(testOtp)}
              className="shrink-0 rounded-md border border-input bg-card px-3 py-2 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
            >
              Autofill
            </button>
          </div>
        )}

        <div className="mt-6 flex justify-center gap-2 sm:gap-3" role="group" aria-label="One-time code">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              value={d}
              onChange={(e) => onChange(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={(e) => {
                e.preventDefault();
                fill(e.clipboardData.getData("text"), 0);
              }}
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={LENGTH}
              aria-label={`Digit ${i + 1}`}
              aria-invalid={!!error}
              disabled={verifying}
              className={`size-11 rounded-lg border bg-background text-center font-heading text-xl font-bold text-foreground outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:opacity-60 sm:size-12 ${
                error ? "border-destructive" : d ? "border-primary/60" : "border-input"
              }`}
            />
          ))}
        </div>

        <p className="mt-3 min-h-5 text-center text-xs text-destructive" role="alert">
          {error}
        </p>

        <button
          type="button"
          onClick={verify}
          disabled={verifying || !complete}
          className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-colors hover:bg-foreground disabled:cursor-not-allowed disabled:opacity-60"
        >
          {verifying ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Verifying…
            </>
          ) : (
            "Verify OTP"
          )}
        </button>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Didn’t get the code?{" "}
          {secondsLeft > 0 ? (
            <span>
              Resend in <span className="font-medium tabular-nums text-foreground">0:{String(secondsLeft).padStart(2, "0")}</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={resending}
              className="font-medium text-primary underline-offset-2 hover:underline disabled:opacity-60"
            >
              {resending ? "Sending…" : "Resend OTP"}
            </button>
          )}
        </p>
      </DialogContent>
    </Dialog>
  );
}
