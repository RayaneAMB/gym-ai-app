import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Shield, User } from "lucide-react";
import { AccountView, NeonAuthUIProvider } from "@neondatabase/neon-js/auth/react";

import { authClient } from "../lib/auth";
import { SPRING, rise, stagger } from "../lib/motion";

const TABS = [
  { id: "settings", label: "Profil", icon: User },
  { id: "security", label: "Sécurité", icon: Shield },
] as const;

export default function Account() {
  const { pathname } = useParams();
  const navigate = useNavigate();

  // `/account` with no segment lands on the profile tab.
  const active = TABS.some((t) => t.id === pathname) ? pathname! : "settings";

  return (
    <div className="min-h-[100dvh] pt-28 sm:pt-32 pb-20 px-5 sm:px-8">
      {/*
        Neon's account UI picks up the Volt palette from the shadcn-style tokens
        declared in index.css. Its built-in tab bar is hidden because the
        sidebar below replaces it.
      */}
      <style>{`.neon-account nav { display: none !important; }`}</style>

      <motion.div
        variants={stagger(0.07)}
        initial="hidden"
        animate="show"
        className="max-w-5xl mx-auto"
      >
        <motion.div variants={rise} className="mb-10">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 h-8 -ml-2 px-2 rounded-lg text-[13px] text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] hover:bg-white/[0.04] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Retour au programme
          </Link>
          <h1 className="type-display text-[clamp(2.25rem,5vw,3.5rem)]">Paramètres du compte</h1>
        </motion.div>

        <motion.div variants={rise} className="flex flex-col md:flex-row gap-6 md:gap-10">
          <nav
            className="flex md:flex-col gap-1 md:w-56 shrink-0"
            aria-label="Sections du compte"
          >
            {TABS.map((tab) => {
              const isActive = active === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => navigate(`/account/${tab.id}`)}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative flex items-center gap-3 h-11 px-4 rounded-[10px] text-sm font-medium transition-colors ${
                    isActive
                      ? "text-[var(--color-ink)]"
                      : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)] hover:bg-white/[0.03]"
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
                  <tab.icon
                    className={`relative w-4 h-4 ${isActive ? "text-[var(--color-accent)]" : ""}`}
                    aria-hidden="true"
                  />
                  <span className="relative">{tab.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex-1 min-w-0 rounded-[var(--radius-panel)] border border-[var(--color-line)] bg-[var(--color-surface)] neon-account p-5 sm:p-8">
            <NeonAuthUIProvider authClient={authClient}>
              <AccountView pathname={active} />
            </NeonAuthUIProvider>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
