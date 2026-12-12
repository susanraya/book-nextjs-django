// @ts-nocheck -- generated from the approved design under its JS runtime contract; not hand-written TypeScript.
"use client";
// Generated screens hold state and handle events, which a server component
// cannot do. Next.js renders on the server unless a module says otherwise.

/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";

import * as UI from "@/lib/ui";
import { Icons } from "@/lib/icons";
import { brand } from "@/lib/brand";
import { useNavigate } from "@/lib/navigate";
import { api } from "@/api/client";
import { setSessionToken } from "@/lib/api";

const { Input, Label } = UI;

const { Check } = Icons;

const HOUSE_RULES = [
  {
    term: "Free, and that is the whole plan",
    detail: "No card, no subscription, no upgrade screen anywhere in the app.",
  },
  {
    term: "Nothing lands in your inbox",
    detail: "No confirmation message to wait for. The shelf opens the moment you sign up.",
  },
  {
    term: "No password reset by email",
    detail:
      "This version has no recovery link. Pick a password you will remember, or store it in a password manager.",
  },
  {
    term: "50 books to a shelf",
    detail: "Each shelf holds up to 50 books. Make as many shelves as you want.",
  },
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [errors, setErrors] = React.useState({});
  const [formError, setFormError] = React.useState(null);
  const [status, setStatus] = React.useState("idle");

  const emailRef = React.useRef(null);
  const passwordRef = React.useRef(null);
  const doneRef = React.useRef(null);

  React.useEffect(() => {
    if (status === "done" && doneRef.current) doneRef.current.focus();
  }, [status]);

  const hairline = "rgba(0, 0, 0, 0.12)";
  const muted = brand.neutralColor;

  async function handleSubmit(event) {
    event.preventDefault();
    const next = {};
    const trimmed = email.trim();
    if (!trimmed) next.email = "Enter the email you want to sign in with.";
    else if (!EMAIL_PATTERN.test(trimmed))
      next.email = "That address is missing an @ or a domain. Check it and try again.";
    if (!password) next.password = "Choose a password to keep your shelves private.";
    else if (password.length < 8)
      next.password = "Use at least 8 characters. Nothing else is required.";

    setErrors(next);
    setFormError(null);

    if (next.email) {
      if (emailRef.current) emailRef.current.focus();
      return;
    }
    if (next.password) {
      if (passwordRef.current) passwordRef.current.focus();
      return;
    }

    setStatus("submitting");
    try {
      const { data, error, response } = await api.POST("/auth/signup", {
        body: { email: trimmed, password },
      });
      if (data) {
        setSessionToken(data.session_token);
        setStatus("done");
        return;
      }
      setStatus("idle");
      if (response && response.status === 409) {
        setFormError("taken");
      } else if (response && response.status === 400) {
        setErrors({
          email: (error && error.message) || "Check the highlighted fields and try again.",
        });
        if (emailRef.current) emailRef.current.focus();
      } else {
        setFormError("error");
      }
    } catch {
      setStatus("idle");
      setFormError("error");
    }
  }

  const score =
    password.length === 0
      ? 0
      : password.length < 8
        ? 1
        : password.length >= 12 && /[^a-zA-Z]/.test(password)
          ? 3
          : 2;
  const scoreWord = ["", "Too short", "Long enough", "Strong"][score];
  const busy = status === "submitting";

  const fieldStyle = {
    backgroundColor: "transparent",
    borderColor: hairline,
    color: brand.primaryColor,
    fontFamily: brand.fontBody,
  };

  return (
    <div
      className="min-h-screen w-full px-5 pb-8 pt-8 md:px-8"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
        "--bk-fg": brand.primaryColor,
      }}
    >
      <style>{`
        .bk-field { transition: border-color 200ms cubic-bezier(0.4,0,0.2,1), background-color 200ms cubic-bezier(0.4,0,0.2,1); }
        .bk-field:hover { border-color: rgba(0,0,0,0.3); }
        .bk-focus:focus-visible { outline: 2px solid var(--bk-fg); outline-offset: 2px; }
        .bk-primary { transition: transform 200ms cubic-bezier(0.4,0,0.2,1), box-shadow 200ms cubic-bezier(0.4,0,0.2,1), opacity 200ms cubic-bezier(0.4,0,0.2,1); }
        .bk-primary:hover:not(:disabled) { transform: translateY(-1px); box-shadow: rgba(0,0,0,0.12) 0px 5px 10px 0px; }
        .bk-primary:active:not(:disabled) { transform: translateY(0); box-shadow: none; }
        .bk-primary:disabled { opacity: 0.55; cursor: not-allowed; }
        .bk-quiet { transition: background-color 200ms cubic-bezier(0.4,0,0.2,1); }
        .bk-quiet:hover { background-color: rgba(0,0,0,0.05); }
        .bk-rise { animation: bk-rise 300ms cubic-bezier(0.4,0,0.2,1) both; }
        @keyframes bk-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .bk-spin { animation: bk-spin 800ms linear infinite; }
        @keyframes bk-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) {
          .bk-rise, .bk-spin { animation: none; }
          .bk-primary:hover:not(:disabled) { transform: none; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[1280px]">
        <p className="text-[20px] font-bold tracking-tight">book nextjs django</p>

        <header className="mt-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h1 className="max-w-[9ch] text-[40px] font-bold leading-[1.05] tracking-tighter md:text-[72px]">
            Start your shelf.
          </h1>
          <p
            className="max-w-[46ch] text-[18px] leading-[1.5] md:text-[20px]"
            style={{ color: muted }}
          >
            One account, your own shelves, and a list of books only you can see. It takes an email
            and a password, and nothing after that.
          </p>
        </header>

        <div
          className="mt-8 h-px w-full"
          style={{ backgroundColor: hairline }}
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 gap-8 pt-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-[112px]">
          <main>
            {status === "done" ? (
              <section
                className="bk-rise rounded-[32px] p-8"
                style={{ border: "1px solid " + hairline, backgroundColor: "rgba(0,0,0,0.02)" }}
              >
                <span
                  className="inline-flex items-center gap-3 rounded-full px-5 py-3 text-[16px] font-semibold"
                  style={{ backgroundColor: brand.accentColor, color: brand.backgroundColor }}
                >
                  <Icons.CheckCircle className="h-4 w-4" aria-hidden="true" />
                  Account created
                </span>
                <h2
                  ref={doneRef}
                  tabIndex={-1}
                  className="bk-focus mt-5 text-[30px] font-bold tracking-tight outline-none md:text-[40px]"
                >
                  You are signed in.
                </h2>
                <p className="mt-5 max-w-[52ch] text-[18px] leading-[1.6]" style={{ color: muted }}>
                  Signed in as <span style={{ color: brand.primaryColor }}>{email.trim()}</span>.
                  There was no message to confirm and nothing to pay for. Next, name your first
                  shelf and put a book on it.
                </p>
                <button
                  type="button"
                  onClick={() => navigate("shelves")}
                  className="bk-primary bk-focus mt-8 inline-flex min-h-[56px] items-center gap-3 rounded-full px-8 text-[18px] font-semibold"
                  style={{ backgroundColor: brand.accentColor, color: brand.backgroundColor }}
                >
                  Go to my shelves
                  <Icons.ArrowRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </section>
            ) : (
              <form onSubmit={handleSubmit} noValidate aria-busy={busy}>
                <h2 className="text-[30px] font-bold tracking-tight">Create your account</h2>

                {formError === "error" ? (
                  <div
                    role="alert"
                    className="bk-rise mt-5 flex items-start gap-3 rounded-[32px] p-5"
                    style={{
                      border: "1px solid " + brand.primaryColor,
                      backgroundColor: "rgba(0,0,0,0.04)",
                    }}
                  >
                    <Icons.AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="text-[16px] leading-[1.5]">
                      Something went wrong creating your account. Try again.
                    </span>
                  </div>
                ) : null}

                {formError === "taken" ? (
                  <div
                    role="alert"
                    className="bk-rise mt-5 flex flex-col gap-3 rounded-[32px] p-5 sm:flex-row sm:items-center sm:justify-between"
                    style={{
                      border: "1px solid " + brand.primaryColor,
                      backgroundColor: "rgba(0,0,0,0.04)",
                    }}
                  >
                    <p className="flex items-start gap-3 text-[16px] leading-[1.5]">
                      <Icons.AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        That email is already registered. Sign in with it, or sign up with another
                        address. Your password was not saved.
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate("sign-in")}
                      className="bk-quiet bk-focus inline-flex min-h-[44px] shrink-0 items-center rounded-full px-5 text-[16px] font-semibold"
                      style={{ border: "1px solid " + hairline }}
                    >
                      Go to sign in
                    </button>
                  </div>
                ) : null}

                <div className="mt-8 max-w-[34rem]">
                  <Label htmlFor="signup-email" className="text-[18px] font-semibold">
                    Email
                  </Label>
                  <p
                    id="signup-email-hint"
                    className="mt-3 text-[16px] leading-[1.5]"
                    style={{ color: muted }}
                  >
                    You will sign in with this. It is never used to send you anything.
                  </p>
                  <Input
                    id="signup-email"
                    ref={emailRef}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    disabled={busy}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={errors.email ? "true" : undefined}
                    aria-describedby={
                      errors.email ? "signup-email-hint signup-email-error" : "signup-email-hint"
                    }
                    className="bk-field bk-focus mt-3 h-[56px] w-full rounded-full border px-5 text-[18px]"
                    style={fieldStyle}
                  />
                  {errors.email ? (
                    <p
                      id="signup-email-error"
                      className="bk-rise mt-3 flex items-start gap-3 text-[16px] font-medium leading-[1.5]"
                    >
                      <Icons.AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      {errors.email}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 max-w-[34rem]">
                  <div className="flex items-baseline justify-between gap-3">
                    <Label htmlFor="signup-password" className="text-[18px] font-semibold">
                      Password
                    </Label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-pressed={showPassword}
                      className="bk-quiet bk-focus -mr-3 inline-flex min-h-[44px] items-center rounded-full px-3 text-[16px] font-semibold"
                    >
                      {showPassword ? "Hide password" : "Show password"}
                    </button>
                  </div>
                  <p
                    id="signup-password-hint"
                    className="mt-3 text-[16px] leading-[1.5]"
                    style={{ color: muted }}
                  >
                    At least 8 characters. There is no reset link in this version, so keep it
                    somewhere safe.
                  </p>
                  <Input
                    id="signup-password"
                    ref={passwordRef}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={password}
                    disabled={busy}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={errors.password ? "true" : undefined}
                    aria-describedby={
                      errors.password
                        ? "signup-password-hint signup-password-error"
                        : "signup-password-hint signup-password-strength"
                    }
                    className="bk-field bk-focus mt-3 h-[56px] w-full rounded-full border px-5 text-[18px]"
                    style={fieldStyle}
                  />
                  {errors.password ? (
                    <p
                      id="signup-password-error"
                      className="bk-rise mt-3 flex items-start gap-3 text-[16px] font-medium leading-[1.5]"
                    >
                      <Icons.AlertCircle className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                      {errors.password}
                    </p>
                  ) : score > 0 ? (
                    <div className="mt-3 flex items-center gap-3">
                      <span className="flex gap-3" aria-hidden="true">
                        {[1, 2, 3].map((seg) => (
                          <span
                            key={seg}
                            className="block h-1 w-8 rounded-full"
                            style={{
                              backgroundColor: seg <= score ? brand.primaryColor : hairline,
                              transition: "background-color 200ms cubic-bezier(0.4,0,0.2,1)",
                            }}
                          />
                        ))}
                      </span>
                      <span
                        id="signup-password-strength"
                        className="text-[16px]"
                        style={{ color: muted, fontVariantNumeric: "tabular-nums" }}
                      >
                        {scoreWord} ({password.length} characters)
                      </span>
                    </div>
                  ) : null}
                </div>

                <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={busy}
                    className="bk-primary bk-focus inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full px-8 text-[18px] font-semibold"
                    style={{ backgroundColor: brand.accentColor, color: brand.backgroundColor }}
                  >
                    {busy ? (
                      <span
                        className="bk-spin block h-4 w-4 rounded-full border-2 border-current border-t-transparent"
                        aria-hidden="true"
                      />
                    ) : null}
                    {busy ? "Creating your account" : "Create account"}
                  </button>
                  <p className="text-[16px] leading-[1.5]" style={{ color: muted }}>
                    You are signed in straight away. Nothing to confirm.
                  </p>
                </div>

                <p aria-live="polite" className="sr-only">
                  {busy ? "Creating your account." : ""}
                </p>
              </form>
            )}
          </main>

          <aside className="lg:pt-3">
            <h2 className="text-[20px] font-bold tracking-tight">Before you start</h2>
            <ul className="mt-5">
              {HOUSE_RULES.map((rule, i) => (
                <li
                  key={rule.term}
                  className="py-5"
                  style={i === 0 ? undefined : { borderTop: "1px solid " + hairline }}
                >
                  <p className="text-[18px] font-semibold leading-[1.4]">{rule.term}</p>
                  <p className="mt-3 text-[16px] leading-[1.6]" style={{ color: muted }}>
                    {rule.detail}
                  </p>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <footer className="mt-8 lg:mt-[112px]">
          <div className="h-px w-full" style={{ backgroundColor: hairline }} aria-hidden="true" />
          <div className="flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[48ch] text-[16px] leading-[1.6]" style={{ color: muted }}>
              book nextjs django. A personal bookshelf you keep to yourself: no email, no billing,
              no cover uploads.
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[16px]" style={{ color: muted }}>
                Already have an account?
              </span>
              <button
                type="button"
                onClick={() => navigate("sign-in")}
                className="bk-quiet bk-focus inline-flex min-h-[44px] items-center rounded-full px-5 text-[16px] font-semibold"
                style={{ border: "1px solid " + hairline }}
              >
                Sign in
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
