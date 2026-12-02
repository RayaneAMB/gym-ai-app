import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, Database, Download, Shield, Trash2, User } from "lucide-react";

import { Button } from "../componentes/ui/Button";
import { Field, FormMessage } from "../componentes/ui/Field";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { DURATION, EASE_OUT, SPRING, rise, stagger } from "../lib/motion";
import { errorMessage } from "../lib/errors";
import { authClient } from "../lib/auth-client";
import { useTranslation } from "react-i18next";

const TABS = [
  { id: "settings", icon: User },
  { id: "security", icon: Shield },
  { id: "data", icon: Database },
] as const;
type TabId = (typeof TABS)[number]["id"];

type Status = { tone: "success" | "error"; text: string } | null;

function Section({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="py-8 first:pt-0 border-b border-[var(--color-line)] last:border-0">
      <div className="grid md:grid-cols-[14rem_1fr] gap-6 md:gap-10">
        <div>
          <h2 className="text-[16px] font-semibold text-[var(--color-ink)]">{title}</h2>
          <p className="mt-1 text-[13.5px] text-[var(--color-ink-subtle)] leading-relaxed">{description}</p>
        </div>
        <div className="max-w-md">{children}</div>
      </div>
    </section>
  );
}

function ProfileTab() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus(null);
    const { error } = await authClient.updateUser({ name: name.trim() });
    setSaving(false);
    setStatus(error ? { tone: "error", text: errorMessage(error) } : { tone: "success", text: t("account.saved") });
  }

  return (
    <>
      <Section title={t("account.identityTitle")} description={t("account.identityDesc")}>
        <form onSubmit={onSubmit} className="space-y-5">
          {status && <FormMessage tone={status.tone}>{status.text}</FormMessage>}
          <Field label={t("auth.firstName")} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} autoComplete="given-name" />
          <Button type="submit" disabled={saving || name.trim() === (user?.name ?? "")}>
            {t("common.save")}
          </Button>
        </form>
      </Section>
      <Section title={t("account.emailTitle")} description={t("account.emailDesc")}>
        <p className="h-12 flex items-center px-4 rounded-[12px] bg-[rgb(var(--overlay)/0.02)] border border-[var(--color-line)] text-[15px] text-[var(--color-ink-muted)]">
          {user?.email}
        </p>
      </Section>
    </>
  );
}

function SecurityTab() {
  const { t } = useTranslation();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; password?: string; confirm?: string }>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus(null);
    const next: typeof errors = {};
    if (!current) next.current = t("auth.errors.passwordRequired");
    if (password.length < 8) next.password = t("auth.errors.passwordShort", { count: 8 });
    if (confirm !== password) next.confirm = t("account.passwordMismatch");
    setErrors(next);
    if (Object.keys(next).length) return;

    setSaving(true);
    // Changing the password also signs out every other device.
    const { error } = await authClient.changePassword({
      currentPassword: current,
      newPassword: password,
      revokeOtherSessions: true,
    });
    setSaving(false);
    if (error) return setStatus({ tone: "error", text: errorMessage(error) });
    setCurrent("");
    setPassword("");
    setConfirm("");
    setStatus({ tone: "success", text: t("account.passwordChanged") });
  }

  return (
    <Section title={t("account.passwordTitle")} description={t("account.passwordDesc")}>
      <form noValidate onSubmit={onSubmit} className="space-y-5">
        {status && <FormMessage tone={status.tone}>{status.text}</FormMessage>}
        <Field label={t("account.currentPassword")} type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} />
        <Field label={t("account.newPassword")} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} hint={t("auth.passwordHint", { count: 8 })} />
        <Field label={t("account.confirmPassword")} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
        <Button type="submit" disabled={saving || !password}>
          {t("account.changePassword")}
        </Button>
      </form>
    </Section>
  );
}

function ExportSection() {
  const { t } = useTranslation();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function onExport() {
    setState("loading");
    try {
      await api.downloadMyData();
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <Section
      title={t("account.exportTitle")}
      description={t("account.exportDesc")}
    >
      {state === "error" && (
        <div className="mb-4">
          <FormMessage tone="error">{t("apiErrors.DOWNLOAD_FAILED")}</FormMessage>
        </div>
      )}
      <Button variant="secondary" onClick={onExport} disabled={state === "loading"} className="group">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state === "done" ? "done" : "dl"}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="flex"
          >
            {state === "done" ? (
              <Check className="w-4 h-4 text-[var(--color-accent-fg)]" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4 transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
        {state === "loading" ? t("account.exportPreparing") : state === "done" ? t("account.exportDone") : t("account.exportButton")}
      </Button>
    </Section>
  );
}

function DataTab() {
  const { t } = useTranslation();
  const { signOut } = useAuth();
  // The word to type follows the language: SUPPRIMER or DELETE.
  const CONFIRM_WORD = t("account.confirmWord");
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    setDeleting(true);
    setError(null);
    try {
      await api.deleteAccount();
      await signOut();
      navigate("/", { replace: true });
    } catch (err) {
      setError(errorMessage(err, "DELETE_FAILED"));
      setDeleting(false);
    }
  }

  return (
    <Section
      title={t("account.deleteTitle")}
      description={t("account.deleteDesc")}
    >
      <AnimatePresence mode="wait" initial={false}>
        {!open ? (
          <motion.div key="closed" exit={{ opacity: 0 }}>
            <Button variant="secondary" onClick={() => setOpen(true)} className="hover:!border-[var(--color-danger)]/60 hover:!text-[var(--color-danger)]">
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              {t("account.deleteButton")}
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="open"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            className="rounded-[14px] border border-[var(--color-danger)]/30 bg-[var(--color-danger)]/[0.05] p-5 space-y-4"
          >
            <p className="text-[14px] text-[var(--color-ink-muted)] leading-relaxed">
              {t("account.deleteWarningBefore")}
              <strong className="text-[var(--color-ink)]">{t("account.deleteWarningStrong")}</strong>
              {t("account.deleteWarningAfter")}
              <strong className="text-[var(--color-danger)] tabular">{CONFIRM_WORD}</strong>.
            </p>
            {error && <FormMessage tone="error">{error}</FormMessage>}
            <Field label={t("account.confirmLabel")} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoFocus />
            <div className="flex gap-3">
              <Button
                onClick={onDelete}
                disabled={typed.trim() !== CONFIRM_WORD || deleting}
                className="!bg-[var(--color-danger)] !text-white !shadow-none hover:!bg-[#ff5252]"
              >
                {deleting ? t("account.deleting") : t("account.deleteForever")}
              </Button>
              <Button variant="ghost" onClick={() => (setOpen(false), setTyped(""))} disabled={deleting}>
                {t("common.cancel")}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}

export default function Account() {
  const { t } = useTranslation();
  const { pathname } = useParams();
  const navigate = useNavigate();
  const active: TabId = TABS.some((t) => t.id === pathname) ? (pathname as TabId) : "settings";

  return (
    <div className="min-h-[100dvh] pt-28 sm:pt-32 pb-20 px-5 sm:px-8">
      <motion.div variants={stagger(0.07)} initial="hidden" animate="show" className="max-w-5xl mx-auto">
        <motion.div variants={rise} className="mb-10">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 h-8 -ml-2 px-2 rounded-lg text-[13px] text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.04)] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            {t("account.back")}
          </Link>
          <h1 className="type-display text-[clamp(2.25rem,5vw,3.5rem)]">{t("account.title")}</h1>
        </motion.div>

        <motion.div variants={rise} className="flex flex-col md:flex-row gap-6 md:gap-10">
          <nav className="flex md:flex-col gap-1 md:w-52 shrink-0 overflow-x-auto no-scrollbar" aria-label={t("account.navAria")}>
            {TABS.map((tab) => {
              const isActive = active === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigate(`/account/${tab.id}`)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex items-center gap-3 h-11 px-4 rounded-[10px] text-sm font-medium whitespace-nowrap transition-colors ${
                    isActive ? "text-[var(--color-ink)]" : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.03)]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="account-tab"
                      transition={SPRING}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-[10px] bg-[var(--color-surface-raised)] border border-[var(--color-line-strong)]"
                    />
                  )}
                  <tab.icon className={`relative w-4 h-4 ${isActive ? "text-[var(--color-accent-fg)]" : ""}`} aria-hidden="true" />
                  <span className="relative">{t(`account.tabs.${tab.id}`)}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex-1 min-w-0 rounded-[var(--radius-panel)] border border-[var(--color-line)] bg-[var(--color-surface)] p-6 sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: DURATION.base, ease: EASE_OUT }}
              >
                {active === "settings" && <ProfileTab />}
                {active === "security" && <SecurityTab />}
                {active === "data" && (
                  <>
                    <ExportSection />
                    <DataTab />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
