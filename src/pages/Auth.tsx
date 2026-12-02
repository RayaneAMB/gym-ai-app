import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { SafeNavigate } from "../componentes/layout/SafeNavigate";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, MailCheck } from "lucide-react";

import { Button } from "../componentes/ui/Button";
import { Field, FormMessage } from "../componentes/ui/Field";
import { LoadingScreen } from "../componentes/ui/LoadingScreen";
import { LogoMark } from "../componentes/ui/Logo";
import { useAuth } from "../hooks/useAuth";
import { TERMS_VERSION } from "../lib/legal";
import { DURATION, EASE_OUT, SPRING } from "../lib/motion";
import { ApiError, api } from "../lib/api";
import { errorMessage } from "../lib/errors";
import { authClient } from "../lib/auth-client";
import { useTranslation } from "react-i18next";

type Mode = "sign-in" | "sign-up" | "forgot-password" | "reset-password";
const MODES: Mode[] = ["sign-in", "sign-up", "forgot-password", "reset-password"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

interface LocationState {
  from?: string;
  expired?: boolean;
  expiredLink?: boolean;
  passwordReset?: boolean;
}

function SentScreen({ email, kind }: { email: string; kind: "confirm" | "reset" }) {
  const { t } = useTranslation();
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: DURATION.slow, ease: EASE_OUT }}
      className="text-center"
    >
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.1 }}
        className="mx-auto mb-6 w-14 h-14 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent)]/25 flex items-center justify-center"
      >
        <MailCheck className="w-6 h-6 text-[var(--color-accent-fg)]" aria-hidden="true" />
      </motion.div>
      <h1 className="text-[26px] font-[800] tracking-[-0.025em] [font-stretch:112%]">
        {t("auth.sent.title")}
      </h1>
      <p className="mt-3 text-[15px] text-[var(--color-ink-subtle)] leading-relaxed">
        {kind === "confirm" ? t("auth.sent.confirmBefore") : t("auth.sent.resetBefore")}
        <span className="text-[var(--color-ink)] font-medium">{email}</span>
        {kind === "confirm" ? t("auth.sent.confirmAfter") : t("auth.sent.resetAfter")}
      </p>
      <p className="mt-6 text-[13px] text-[var(--color-ink-faint)]">
        {t("auth.sent.noMail")}{" "}
        {kind === "confirm" ? t("auth.sent.newLinkPrefix") : t("auth.sent.retryPrefix")}
        <Link
          to={kind === "confirm" ? "/auth/sign-up" : "/auth/forgot-password"}
          reloadDocument
          className="text-[var(--color-ink-muted)] underline underline-offset-4 hover:text-[var(--color-accent-fg)]"
        >
          {kind === "confirm" ? t("auth.sent.newLink") : t("auth.sent.retry")}
        </Link>
        .
      </p>
    </motion.div>
  );
}

export default function Auth() {
  const { t } = useTranslation();
  const { pathname } = useParams();
  const mode = (MODES.includes(pathname as Mode) ? pathname : "sign-in") as Mode;
  const { user, isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  // Reset links land here as /auth/reset-password?token=… (or ?error=… once expired).
  const [search] = useSearchParams();
  const resetToken = search.get("token");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<"confirm" | "reset" | null>(null);

  if (isAuthLoading) return <LoadingScreen />;
  // A recovery link signs the user in; they still need the reset form.
  if (user && mode !== "reset-password") {
    return <SafeNavigate to={state.from && state.from !== "/" ? state.from : "/profile"} replace />;
  }
  if (mode === "reset-password" && !resetToken) {
    return <SafeNavigate to="/auth/forgot-password" replace state={{ expiredLink: true }} />;
  }

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (mode !== "reset-password") {
      if (!email.trim()) errors.email = t("auth.errors.emailRequired");
      else if (!EMAIL_RE.test(email.trim())) errors.email = t("auth.errors.emailInvalid");
    }
    if (mode !== "forgot-password") {
      if (!password) errors.password = t("auth.errors.passwordRequired");
      else if (mode !== "sign-in" && password.length < MIN_PASSWORD) {
        errors.password = t("auth.errors.passwordShort", { count: MIN_PASSWORD });
      }
    }
    if (mode === "sign-up" && !acceptTerms) {
      errors.terms = t("auth.errors.termsRequired");
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSubmitting(true);

    try {
      if (mode === "sign-in") {
        const { error } = await authClient.signIn.email({ email: email.trim(), password });
        if (error) throw error;
        // The session hook updates; the redirect above takes over.
      } else if (mode === "sign-up") {
        // Goes through the API, which sends the confirmation e-mail itself
        // and enforces the daily e-mail limits.
        await api.auth.signUp({
          email: email.trim(),
          password,
          name: name.trim() || undefined,
          acceptedTerms: true,
          termsVersion: TERMS_VERSION,
        });
        setSent("confirm");
      } else if (mode === "forgot-password") {
        await api.auth.recover(email.trim());
        setSent("reset");
      } else {
        const { error } = await authClient.resetPassword({ newPassword: password, token: resetToken! });
        if (error) {
          if (error.code === "INVALID_TOKEN") {
            navigate("/auth/forgot-password", { replace: true, state: { expiredLink: true } });
            return;
          }
          throw error;
        }
        // Every session was revoked by the reset: sign in again, fresh.
        navigate("/auth/sign-in", { replace: true, state: { passwordReset: true } });
      }
    } catch (error) {
      if (error instanceof ApiError && (error.field === "email" || error.field === "password")) {
        setFieldErrors({ [error.field]: errorMessage(error, "INVALID_INPUT") });
      } else {
        setFormError(errorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const copy = { title: t(`auth.modes.${mode}.title`), sub: t(`auth.modes.${mode}.sub`) };
  const submitLabel = t(`auth.submit.${mode}`);

  return (
    <div className="relative min-h-[100dvh] pt-24 pb-12 px-5 flex items-center justify-center">
      <div aria-hidden="true" className="absolute inset-0 bg-grid pointer-events-none" />

      <div className="relative w-full max-w-[400px]">
        <AnimatePresence mode="wait" initial={false}>
          {sent ? (
            <SentScreen key="sent" email={email.trim()} kind={sent} />
          ) : (
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8, transition: { duration: DURATION.fast } }}
              transition={{ duration: DURATION.slow, ease: EASE_OUT }}
            >
              <div className="mb-8 text-center">
                <LogoMark className="w-11 h-11 mx-auto mb-5" />
                <h1 className="text-[28px] font-[800] tracking-[-0.03em] [font-stretch:112%]">
                  {copy.title}
                </h1>
                <p className="mt-2 text-[14.5px] text-[var(--color-ink-subtle)]">{copy.sub}</p>
              </div>

              <form noValidate onSubmit={onSubmit} className="space-y-5">
                {state.passwordReset && mode === "sign-in" && !formError && (
                  <FormMessage tone="success">{t("auth.passwordReset")}</FormMessage>
                )}
                {state.expired && mode === "sign-in" && !formError && (
                  <FormMessage tone="info">{t("auth.expired")}</FormMessage>
                )}
                {state.expiredLink && mode === "forgot-password" && !formError && (
                  <FormMessage tone="info">{t("auth.expiredLink")}</FormMessage>
                )}
                {formError && <FormMessage tone="error">{formError}</FormMessage>}

                {mode === "sign-up" && (
                  <Field
                    label={t("auth.firstName")}
                    autoComplete="given-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    hint={t("auth.firstNameHint")}
                    maxLength={60}
                  />
                )}

                {mode !== "reset-password" && (
                  <Field
                    label={t("auth.email")}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={fieldErrors.email}
                  />
                )}

                {mode !== "forgot-password" && (
                  <Field
                    label={mode === "reset-password" ? t("auth.newPassword") : t("auth.password")}
                    type="password"
                    autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                    autoFocus={mode === "reset-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={fieldErrors.password}
                    hint={mode === "sign-in" ? undefined : t("auth.passwordHint", { count: MIN_PASSWORD })}
                    aside={
                      mode === "sign-in" ? (
                        <Link
                          to="/auth/forgot-password"
                          className="text-[13px] text-[var(--color-ink-faint)] hover:text-[var(--color-accent-fg)] transition-colors"
                        >
                          {t("auth.forgot")}
                        </Link>
                      ) : undefined
                    }
                  />
                )}

                {mode === "sign-up" && (
                  <div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={acceptTerms}
                        onChange={(e) => {
                          setAcceptTerms(e.target.checked);
                          setFieldErrors((prev) => ({ ...prev, terms: "" }));
                        }}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-5 h-5 shrink-0 rounded-md border flex items-center justify-center transition-all duration-200 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--color-accent)] ${
                          acceptTerms
                            ? "bg-[var(--color-accent)] border-transparent"
                            : fieldErrors.terms
                              ? "border-[var(--color-danger)]"
                              : "border-[var(--color-line-strong)]"
                        }`}
                      >
                        <motion.span initial={false} animate={{ scale: acceptTerms ? 1 : 0 }} transition={SPRING}>
                          <Check className="w-3.5 h-3.5 text-[var(--color-accent-ink)]" strokeWidth={3.5} />
                        </motion.span>
                      </span>
                      <span className="text-[13.5px] leading-relaxed text-[var(--color-ink-muted)]">
                        {t("auth.termsPrefix")}{" "}
                        <Link to="/cgu" target="_blank" className="text-[var(--color-ink)] underline underline-offset-2 hover:text-[var(--color-accent-fg)]">
                          {t("auth.termsLink")}
                        </Link>{" "}
                        {t("auth.termsAnd")}{" "}
                        <Link to="/confidentialite" target="_blank" className="text-[var(--color-ink)] underline underline-offset-2 hover:text-[var(--color-accent-fg)]">
                          {t("auth.privacyLink")}
                        </Link>
                        .
                      </span>
                    </label>
                    {fieldErrors.terms && (
                      <p className="pt-2 text-[13px] text-[var(--color-danger)]">{fieldErrors.terms}</p>
                    )}
                  </div>
                )}

                <Button type="submit" size="lg" className="w-full" disabled={submitting}>
                  {submitting ? (
                    <span className="w-4 h-4 rounded-full border-2 border-[var(--color-accent-ink)]/30 border-t-[var(--color-accent-ink)] animate-spin" />
                  ) : null}
                  {submitLabel}
                </Button>
              </form>

              <p className="mt-8 text-center text-[14px] text-[var(--color-ink-subtle)]">
                {mode === "sign-in" && (
                  <>
                    {t("auth.noAccount")}{" "}
                    <Link to="/auth/sign-up" state={state} className="font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent-fg)] transition-colors">
                      {t("auth.createAccount")}
                    </Link>
                  </>
                )}
                {mode === "sign-up" && (
                  <>
                    {t("auth.alreadyRegistered")}{" "}
                    <Link to="/auth/sign-in" state={state} className="font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent-fg)] transition-colors">
                      {t("nav.signIn")}
                    </Link>
                  </>
                )}
                {mode === "forgot-password" && (
                  <Link
                    to="/auth/sign-in"
                    className="inline-flex items-center gap-2 font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent-fg)] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    {t("auth.backToSignIn")}
                  </Link>
                )}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
