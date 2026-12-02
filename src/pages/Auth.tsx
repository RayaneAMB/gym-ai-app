import { Navigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { AuthView, NeonAuthUIProvider } from "@neondatabase/neon-js/auth/react";

import { authClient } from "../lib/auth";
import { useAuth } from "../hooks/useAuth";
import { LoadingScreen } from "../componentes/ui/LoadingScreen";
import { LogoMark } from "../componentes/ui/Logo";
import { DURATION, EASE_OUT } from "../lib/motion";

/**
 * The Neon account UI provider lives here rather than at the app root: it is
 * the heaviest dependency in the bundle and only these two routes render it.
 */
export default function Auth() {
  const { pathname } = useParams();
  const { user, isAuthLoading } = useAuth();

  if (isAuthLoading) return <LoadingScreen />;
  if (user) return <Navigate to="/profile" replace />;

  const copy =
    pathname === "sign-up"
      ? {
          title: "Créez votre compte",
          sub: "Votre programme sera enregistré et accessible sur tous vos appareils.",
        }
      : pathname === "sign-in"
        ? { title: "Content de vous revoir", sub: "Connectez-vous pour retrouver votre programme." }
        : { title: "Votre compte GymAI", sub: "Suivez les étapes ci-dessous." };

  return (
    <div className="relative min-h-[100dvh] pt-24 pb-12 px-5 flex items-center justify-center">
      <div aria-hidden="true" className="absolute inset-0 bg-grid pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.slow, ease: EASE_OUT }}
        className="relative max-w-md w-full"
      >
        <div className="mb-8 text-center">
          <LogoMark className="w-11 h-11 mx-auto mb-5" />
          <h1 className="text-[26px] font-[800] tracking-[-0.025em] [font-stretch:112%]">
            {copy.title}
          </h1>
          <p className="mt-1.5 text-[14px] text-[var(--color-ink-subtle)]">{copy.sub}</p>
        </div>

        <NeonAuthUIProvider authClient={authClient}>
          <AuthView pathname={pathname} />
        </NeonAuthUIProvider>
      </motion.div>
    </div>
  );
}
