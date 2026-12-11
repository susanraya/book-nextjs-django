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

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { Button, Input, Label } = UI;
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const { Check, X, Clock, AlertCircle, CheckCircle } = Icons;

// Sign in -- Bookshelf. Signed-out visitors land here (US-002, US-004, US-005, US-006).
// Written by hand rather than with AuthForm: no SSO, no MFA, no register mode here,
// and the failure copy must not reveal whether the email exists.

const PRODUCT = "Bookshelf";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const HOUSE_RULES = [
  {
    icon: "lock",
    text: "Shelves and books are private to your account. Nothing is shown until you sign in.",
  },
  {
    icon: "clock",
    text: "A session ends after 30 days without activity, and the moment you sign out.",
  },
  {
    icon: "mail",
    text: "This version sends no email, so there is no reset link. Keep your password somewhere safe.",
  },
];

export default function Screen() {
  const navigate = useNavigate();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState({});
  const [formError, setFormError] = React.useState(null);
  const [status, setStatus] = React.useState("idle"); // idle | submitting | success
  const [showPassword, setShowPassword] = React.useState(false);
  const [noticeOpen, setNoticeOpen] = React.useState(true);

  const timers = React.useRef([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const hairline = brand.neutralColor + "33";
  const faint = brand.neutralColor + "14";
  const busy = status === "submitting";

  function validate() {
    const next = {};
    if (!email.trim()) next.email = "Enter the email you signed up with.";
    else if (!EMAIL_RE.test(email.trim()))
      next.email = "That is not a complete email address. Check for a typo.";
    if (!password) next.password = "Enter your password.";
    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);
    const next = validate();
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setStatus("submitting");
    timers.current.push(
      setTimeout(() => {
        // Stand-in for POST /auth/login. Short passwords model a rejected credential.
        if (password.length < 8) {
          setStatus("idle");
          setFormError(
            "That email and password do not match an account. Both are checked together, so try each again."
          );
          return;
        }
        setStatus("success");
        timers.current.push(setTimeout(() => navigate("shelves"), 700));
      }, 900)
    );
  }

  const css = `
    .bk-focus:focus-visible { outline: 2px solid ${brand.primaryColor}; outline-offset: 3px; }
    @keyframes bk-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
    @keyframes bk-spin { to { transform: rotate(360deg); } }
    .bk-rise { animation: bk-rise 300ms cubic-bezier(0.4, 0, 0.2, 1); }
    .bk-spin { animation: bk-spin 600ms linear infinite; }
    .bk-link { transition: opacity 200ms cubic-bezier(0.4, 0, 0.2, 1); }
    .bk-link:hover { opacity: 0.6; }
    .bk-cta { transition: transform 200ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms cubic-bezier(0.4, 0, 0.2, 1); }
    .bk-cta:hover:not(:disabled) { transform: translateY(-1px); opacity: 0.88; }
    .bk-cta:active:not(:disabled) { transform: translateY(0); opacity: 0.8; }
    @media (prefers-reduced-motion: reduce) {
      .bk-rise, .bk-spin { animation: none; }
      .bk-cta:hover:not(:disabled) { transform: none; }
    }
  `;

  function RuleIcon({ kind }) {
    if (kind === "clock") return <Clock className="h-5 w-5 shrink-0" aria-hidden="true" />;
    if (kind === "mail") return <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />;
    return <Check className="h-5 w-5 shrink-0" aria-hidden="true" />;
  }

  const inputStyle = {
    backgroundColor: brand.backgroundColor,
    borderColor: hairline,
    color: brand.primaryColor,
    fontSize: "18px",
    fontVariantNumeric: "tabular-nums",
  };
  const inputClass =
    "bk-focus h-12 w-full rounded-full border px-5 placeholder:opacity-45";

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundColor: brand.backgroundColor,
        color: brand.primaryColor,
        fontFamily: brand.fontBody,
      }}
    >
      <style>{css}</style>

      <div className="mx-auto w-full max-w-[1280px] px-5 pb-8">
        {/* Masthead */}
        <div
          className="flex flex-wrap items-center justify-between gap-3 border-b py-5"
          style={{ borderColor: hairline }}
        >
          <span className="text-[20px] font-bold tracking-tight">{PRODUCT}</span>
          <button
            type="button"
            onClick={() => navigate("sign-up")}
            className="bk-focus bk-link rounded-full px-4 py-2 text-[16px] font-medium underline underline-offset-4"
            style={{ color: brand.accentColor }}
          >
            New here? Create an account
          </button>
        </div>

        <main className="pt-8">
          {/* Why you are here */}
          {noticeOpen && (
            <div
              role="status"
              className="bk-rise mb-8 flex items-start gap-3 rounded-[28px] border px-5 py-4"
              style={{ borderColor: hairline, backgroundColor: faint }}
            >
              <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="flex-1 text-[16px] leading-[1.5]" style={{ color: brand.accentColor }}>
                <span className="font-semibold">Your session timed out.</span>{" "}
                You were signed out after 30 days without activity, so the shelf you were
                opening is closed for now. Sign in to pick it back up.
              </p>
              <button
                type="button"
                onClick={() => setNoticeOpen(false)}
                aria-label="Dismiss the session notice"
                className="bk-focus bk-link -mr-2 -mt-2 grid h-11 w-11 shrink-0 place-items-center rounded-full"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,440px)] lg:gap-[112px]">
            {/* Editorial column */}
            <div className="max-w-[34rem]">
              <h1 className="text-[40px] font-bold leading-[1.05] tracking-tight md:text-[72px]">
                Sign in.
              </h1>
              <p
                className="mt-5 text-[20px] leading-[1.5]"
                style={{ color: brand.neutralColor }}
              >
                Your shelves, the books on them and what you have finished reading. One
                account, kept to itself.
              </p>

              <h2 className="sr-only">How accounts work here</h2>
              <ul className="mt-8 border-t" style={{ borderColor: hairline }}>
                {HOUSE_RULES.map((rule) => (
                  <li
                    key={rule.icon}
                    className="flex items-start gap-3 border-b py-4 text-[16px] leading-[1.5]"
                    style={{ borderColor: hairline, color: brand.accentColor }}
                  >
                    <RuleIcon kind={rule.icon} />
                    <span>{rule.text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* The form: the one focal block on this page */}
            <section
              aria-labelledby="signin-heading"
              className="h-fit rounded-[32px] border p-5 md:p-8"
              style={{
                borderColor: hairline,
                backgroundColor: brand.backgroundColor,
                boxShadow: "rgba(0, 0, 0, 0.12) 0px 5px 10px 0px",
              }}
            >
              {status === "success" ? (
                <div className="bk-rise py-8 text-center">
                  <CheckCircle className="mx-auto h-8 w-8" aria-hidden="true" />
                  <h2 id="signin-heading" className="mt-5 text-[30px] font-bold tracking-tight">
                    Signed in
                  </h2>
                  <p className="mt-3 text-[18px]" style={{ color: brand.neutralColor }}>
                    Opening your shelves.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <h2 id="signin-heading" className="text-[30px] font-bold tracking-tight">
                    Email and password
                  </h2>
                  <p className="mt-3 text-[16px]" style={{ color: brand.neutralColor }}>
                    The two you chose when you made the account.
                  </p>

                  {formError && (
                    <div
                      role="alert"
                      className="bk-rise mt-5 flex items-start gap-3 rounded-[24px] border px-5 py-4"
                      style={{ borderColor: brand.primaryColor }}
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                      <p className="text-[16px] leading-[1.5]">
                        <span className="font-semibold">We could not sign you in.</span>{" "}
                        {formError}
                      </p>
                    </div>
                  )}

                  <div className="mt-5">
                    <Label htmlFor="email" className="text-[16px] font-semibold">
                      Email
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={busy}
                      aria-invalid={fieldErrors.email ? "true" : undefined}
                      aria-describedby={fieldErrors.email ? "email-error" : undefined}
                      placeholder="you@example.com"
                      className={inputClass + " mt-3"}
                      style={{
                        ...inputStyle,
                        borderColor: fieldErrors.email ? brand.primaryColor : hairline,
                      }}
                    />
                    {fieldErrors.email && (
                      <p id="email-error" className="mt-3 text-[16px] font-medium">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="mt-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <Label htmlFor="password" className="text-[16px] font-semibold">
                        Password
                      </Label>
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="bk-focus bk-link rounded-full px-3 py-1 text-[16px] underline underline-offset-4"
                        style={{ color: brand.neutralColor }}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <Input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={busy}
                      aria-invalid={fieldErrors.password ? "true" : undefined}
                      aria-describedby={
                        fieldErrors.password ? "password-error" : "password-hint"
                      }
                      placeholder="<your-password>"
                      className={inputClass + " mt-3"}
                      style={{
                        ...inputStyle,
                        borderColor: fieldErrors.password ? brand.primaryColor : hairline,
                      }}
                    />
                    {fieldErrors.password ? (
                      <p id="password-error" className="mt-3 text-[16px] font-medium">
                        {fieldErrors.password}
                      </p>
                    ) : (
                      <p
                        id="password-hint"
                        className="mt-3 text-[16px]"
                        style={{ color: brand.neutralColor }}
                      >
                        At least 8 characters, as set when you signed up.
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={busy}
                    className="bk-focus bk-cta mt-8 flex h-12 w-full items-center justify-center gap-3 rounded-full border-0 text-[18px] font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundColor: brand.primaryColor,
                      color: brand.backgroundColor,
                    }}
                  >
                    {busy && (
                      <span
                        className="bk-spin inline-block h-4 w-4 rounded-full border-2 border-current border-t-transparent"
                        aria-hidden="true"
                      />
                    )}
                    {busy ? "Signing in" : "Sign in"}
                  </Button>

                  <p aria-live="polite" className="sr-only">
                    {busy ? "Checking your email and password." : ""}
                  </p>

                  <p
                    className="mt-5 text-center text-[16px]"
                    style={{ color: brand.neutralColor }}
                  >
                    No account yet?{" "}
                    <button
                      type="button"
                      onClick={() => navigate("sign-up")}
                      className="bk-focus bk-link rounded-full font-semibold underline underline-offset-4"
                      style={{ color: brand.primaryColor }}
                    >
                      Create one
                    </button>
                  </p>
                </form>
              )}
            </section>
          </div>
        </main>
      </div>

      <footer className="mt-[112px] border-t" style={{ borderColor: hairline }}>
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-5 px-5 py-8 md:flex-row md:items-center md:justify-between">
          <p className="text-[18px] leading-[1.5]" style={{ color: brand.accentColor }}>
            {PRODUCT} is a reading log for one person. Shelves hold up to 50 books each.
          </p>
          <p
            className="text-[16px]"
            style={{ color: brand.neutralColor, fontVariantNumeric: "tabular-nums" }}
          >
            Free to use. No billing, no email, no uploads.
          </p>
        </div>
      </footer>
    </div>
  );
}
