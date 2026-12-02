"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Loader2,
  Mail,
  ShieldCheck,
  ShoppingBag,
  Shuffle,
  Smartphone,
} from "lucide-react";
import logo from "@/assets/jk-logo.png";
import { editorialImages } from "@/lib/catalog";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  findCountry,
  formatPhone,
  randomPhone,
  validatePhone,
} from "@/lib/phone";
import { issueTestOtp, testOtpEnabled, verifyTestOtp } from "@/lib/testOtp";
import { nextPath } from "@/lib/redirect";
import { OtpDialog } from "./OtpDialog";

/** The API can't issue codes (no database, unreachable, or older API) → use the browser test OTP. */
const apiUnavailable = (err: unknown) =>
  err instanceof ApiError && (err.status === 0 || err.status === 404 || err.status >= 500);

export function AuthForm() {
  const [method, setMethod] = useState<"mobile" | "email">("mobile");
  const [emailMode, setEmailMode] = useState<"login" | "register" | "forgot">("login");

  const title =
    method === "mobile"
      ? "Welcome"
      : emailMode === "register"
        ? "Create account"
        : emailMode === "forgot"
          ? "Reset password"
          : "Welcome back";

  return (
    <main className="grid min-h-svh bg-card lg:h-svh lg:grid-cols-2 lg:overflow-hidden">
      <BrandPanel />

      {/* Right: sign-in */}
      <div className="relative flex flex-col px-5 pb-10 pt-6 sm:px-10 lg:h-full lg:overflow-y-auto lg:px-16 lg:py-8">
        <div className="flex items-center justify-between lg:justify-end">
          {/* Brand panel is desktop-only, so show a compact logo on smaller screens. */}
          <Link href="/" className="flex items-center gap-2.5 lg:hidden" aria-label="JK Handlooms home">
            <Image src={logo} alt="" sizes="40px" className="size-10 rounded-full ring-1 ring-accent/30" />
            <span className="font-display text-lg font-semibold tracking-[0.16em]">JK HANDLOOMS</span>
          </Link>
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft size={15} className="transition-transform group-hover:-translate-x-0.5" />
            Back to store
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <p className="eyebrow text-center lg:text-left">YOUR JK HANDLOOMS ACCOUNT</p>
            <h1 className="mt-3 text-center font-display text-4xl sm:text-5xl lg:text-left">
              {title}
            </h1>
            {method === "mobile" && (
              <p className="mt-3 text-center text-sm text-muted-foreground lg:text-left">
                Sign in or create an account with your mobile number.
              </p>
            )}

            <div
              className="mt-8 grid grid-cols-2 rounded-lg border border-border bg-cream/60 p-1"
              role="tablist"
              aria-label="Sign-in method"
            >
              <TabButton
                active={method === "mobile"}
                onClick={() => setMethod("mobile")}
                icon={Smartphone}
              >
                Mobile
              </TabButton>
              <TabButton active={method === "email"} onClick={() => setMethod("email")} icon={Mail}>
                Email
              </TabButton>
            </div>

            {method === "mobile" ? (
              <MobileAuth />
            ) : (
              <EmailAuth mode={emailMode} setMode={setEmailMode} />
            )}

            <p className="mt-8 text-center text-xs text-muted-foreground">
              By continuing, you agree to our{" "}
              <Link href="/terms" className="underline">
                terms
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

const steps = [
  { icon: Smartphone, label: "Enter your number" },
  { icon: ShieldCheck, label: "Verify with OTP" },
  { icon: ShoppingBag, label: "Shop handloom" },
];

/** Left: brand story, steps and trust note. Condensed on small screens. */
function BrandPanel() {
  return (
    <section className="relative hidden flex-col bg-cream px-5 lg:flex pb-8 pt-7 sm:px-10 sm:pb-10 sm:pt-9 lg:h-full lg:overflow-hidden lg:px-14 lg:py-8 xl:px-20">
      {/* faint woven texture */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 14px), repeating-linear-gradient(-45deg, currentColor 0 1px, transparent 1px 14px)",
        }}
      />
      <div className="relative shrink-0">
        <Link href="/" className="inline-flex items-center gap-3" aria-label="JK Handlooms home">
          <Image
            src={logo}
            alt=""
            sizes="48px"
            className="size-12 rounded-full ring-1 ring-accent/30"
          />
          <span>
            <span className="block font-display text-xl font-semibold tracking-[0.16em]">
              JK HANDLOOMS
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-(--text-accent)">
              Woven with tradition
            </span>
          </span>
        </Link>

        <h2 className="mt-8 font-display text-3xl leading-tight text-(--text-primary) sm:text-4xl lg:mt-7 xl:text-[2.75rem]">
          Your handloom wardrobe, <span className="italic text-(--text-accent)">one tap away.</span>
        </h2>
        <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
          Sign in to save sarees you love, check out faster and follow every order from loom to
          doorstep.
        </p>
      </div>

      {/* On desktop the photo takes whatever height is left (hidden on very short screens). */}
      <div className="relative mt-6 hidden min-h-0 overflow-hidden rounded-2xl sm:block lg:flex-1 lg:[@media(max-height:600px)]:hidden">
        <img
          src={editorialImages.artisanImage}
          alt="Artisan weaving a saree on a traditional handloom"
          className="aspect-[16/10] w-full object-cover lg:absolute lg:inset-0 lg:aspect-auto lg:h-full"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
        <p className="absolute bottom-4 left-4 right-4 font-display text-lg leading-snug text-primary-foreground">
          Every saree begins with a thread, a loom and the hands of an artisan.
        </p>
      </div>

      <ol className="relative mt-6 flex shrink-0 items-start justify-between gap-2">
        {steps.map(({ icon: Icon, label }, i) => (
          <li key={label} className="flex flex-1 items-start">
            <div className="flex flex-1 flex-col items-center text-center">
              <span className="grid size-12 place-items-center rounded-xl border border-border bg-card text-primary shadow-xs">
                <Icon size={20} strokeWidth={1.6} />
              </span>
              <span className="mt-2.5 text-xs font-medium text-(--text-primary)">{label}</span>
            </div>
            {i < steps.length - 1 && (
              <ChevronRight
                size={16}
                className="mt-4 shrink-0 text-muted-foreground/60"
                aria-hidden
              />
            )}
          </li>
        ))}
      </ol>

      <div className="relative mt-5 flex shrink-0 items-center gap-3 rounded-xl border border-border bg-card/80 p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
          <ShieldCheck size={18} />
        </span>
        <div>
          <p className="text-sm font-semibold text-(--text-primary)">Your information is safe.</p>
          <p className="text-xs text-muted-foreground">
            Handled according to our{" "}
            <Link href="/privacy" className="font-medium text-(--text-accent) hover:underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  children,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Mail;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex h-10 items-center justify-center gap-2 rounded-md text-xs font-semibold tracking-widest uppercase transition-all ${
        active ? "bg-card text-primary shadow-xs" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon size={15} /> {children}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * Mobile number + OTP (TESTING ONLY until an SMS provider is connected in the API)
 * ------------------------------------------------------------------------ */

function MobileAuth() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY.code);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState<{
    testOtp?: string | undefined;
    resendIn: number;
    issueId: number;
    local: boolean;
  }>({
    resendIn: 30,
    issueId: 0,
    local: false,
  });

  const country = findCountry(countryCode);
  const e164 = `${country.code}${phone}`;

  const requestCode = async () => {
    try {
      const result = await api.requestOtp(country.code, phone);
      setOtp((o) => ({
        testOtp: result.testOtp,
        resendIn: result.resendIn,
        issueId: o.issueId + 1,
        local: false,
      }));
    } catch (err) {
      if (!testOtpEnabled() || !apiUnavailable(err)) throw err;
      // TESTING ONLY: the API can't issue codes, so generate one in the browser.
      const code = issueTestOtp(e164);
      setOtp((o) => ({ testOtp: code, resendIn: 30, issueId: o.issueId + 1, local: true }));
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validatePhone(country, phone);
    if (problem) {
      setError(problem);
      return;
    }
    setSending(true);
    setError("");
    try {
      await requestCode();
      setOtpOpen(true);
      toast.success(`Code sent to ${formatPhone(country, phone)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t send the code. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const verify = async (code: string) => {
    let user;
    let isNew = false;
    if (otp.local) {
      user = verifyTestOtp(e164, code);
    } else {
      ({ user, isNew } = await api.verifyOtp(country.code, phone, code));
    }
    setUser(user);
    setOtpOpen(false);
    toast.success(
      isNew ? "Welcome to JK Handlooms! Your account is ready." : "Signed in successfully.",
    );
    // Back to the page that asked for sign-in (e.g. /checkout), otherwise Home.
    router.replace(nextPath("/"));
  };

  return (
    <>
      <form onSubmit={submit} noValidate className="mt-7 space-y-5">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="mobile" className="text-xs font-semibold tracking-widest">
              MOBILE NUMBER
            </label>
            <button
              type="button"
              onClick={() => {
                setPhone(randomPhone(country));
                setError("");
              }}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
            >
              <Shuffle size={12} /> Use test number
            </button>
          </div>
          <div
            className={`mt-2 flex h-12 overflow-hidden border bg-card transition-colors focus-within:border-primary ${
              error ? "border-destructive" : "border-border"
            }`}
          >
            {/* Native select for accessibility; the visible label shows just the dialling code. */}
            <div className="relative flex shrink-0 items-center gap-1.5 border-r border-border bg-cream/50 pl-3 pr-2.5 text-sm">
              <span className="text-[10px] font-semibold tracking-wider text-muted-foreground">
                {country.iso}
              </span>
              <span className="font-medium">{country.code}</span>
              <ChevronDown size={14} className="text-muted-foreground" />
              <select
                value={countryCode}
                onChange={(e) => {
                  const next = findCountry(e.target.value);
                  setCountryCode(next.code);
                  setPhone((p) => p.slice(0, next.length));
                  setError("");
                }}
                aria-label="Country code"
                className="absolute inset-0 cursor-pointer opacity-0"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <input
              id="mobile"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder={formatPhone(country, country.example).replace(`${country.code} `, "")}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value.replace(/\D/g, "").slice(0, country.length));
                setError("");
              }}
              aria-invalid={!!error}
              aria-describedby={error ? "mobile-error" : undefined}
              className="min-w-0 flex-1 bg-transparent px-3 text-base tracking-wider outline-none placeholder:tracking-normal placeholder:text-muted-foreground/60"
            />
            {phone && (
              <span className="grid place-items-center pr-3 text-xs tabular-nums text-muted-foreground">
                {phone.length}/{country.length}
              </span>
            )}
          </div>
          {error && (
            <p id="mobile-error" className="mt-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
        </div>

        <button disabled={sending} className="button-primary w-full gap-2">
          {sending ? (
            <>
              <Loader2 size={15} className="animate-spin" /> SENDING CODE…
            </>
          ) : (
            <>
              GET OTP <ArrowRight size={15} />
            </>
          )}
        </button>
        <p className="text-center text-xs text-muted-foreground">
          New here? We’ll create your account after verification.
        </p>
      </form>

      <OtpDialog
        open={otpOpen}
        onOpenChange={setOtpOpen}
        phoneLabel={formatPhone(country, phone)}
        testOtp={otp.testOtp}
        resendIn={otp.resendIn}
        issueId={otp.issueId}
        onVerify={verify}
        onResend={async () => {
          await requestCode();
          toast.success("A new code has been sent.");
        }}
        onChangeNumber={() => setOtpOpen(false)}
      />
    </>
  );
}

/* ---------------------------------------------------------------------------
 * Email + password (unchanged behaviour)
 * ------------------------------------------------------------------------ */

function EmailAuth({
  mode,
  setMode,
}: {
  mode: "login" | "register" | "forgot";
  setMode: (m: "login" | "register" | "forgot") => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const { setUser } = useAuth();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "forgot") {
        await api.forgotPassword(email);
        setMessage("Check your email for a secure reset link.");
        return;
      }
      if (mode === "register") {
        const { user } = await api.register(name, email, password);
        setUser(user);
        setMessage("Account created.");
        router.replace(nextPath("/account"));
      } else {
        const { user } = await api.login(email, password);
        setUser(user);
        router.replace(nextPath("/account"));
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form onSubmit={submit} className="mt-7 space-y-5">
        {mode === "register" && <Field label="Full name" value={name} onChange={setName} />}
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        {mode !== "forgot" && (
          <Field label="Password" type="password" value={password} onChange={setPassword} />
        )}
        <button disabled={busy} className="button-primary w-full">
          {busy
            ? "PLEASE WAIT…"
            : mode === "register"
              ? "CREATE ACCOUNT"
              : mode === "forgot"
                ? "SEND RESET LINK"
                : "SIGN IN"}
        </button>
      </form>
      {message && <p className="mt-5 text-center text-sm text-muted-foreground">{message}</p>}
      <div className="mt-6 flex justify-center gap-4 text-xs underline">
        {mode !== "login" && <button onClick={() => setMode("login")}>Sign in</button>}
        {mode !== "register" && <button onClick={() => setMode("register")}>Register</button>}
        {mode !== "forgot" && <button onClick={() => setMode("forgot")}>Forgot password?</button>}
      </div>
    </>
  );
}

function Field({
  label,
  type = "text",
  value,
  onChange,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (x: string) => void;
}) {
  return (
    <label className="block text-xs font-semibold tracking-widest">
      {label.toUpperCase()}
      <input
        required
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 h-12 w-full border border-border bg-card px-3 outline-none focus:border-primary"
      />
    </label>
  );
}
