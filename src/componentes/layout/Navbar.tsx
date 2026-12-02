import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ClipboardList, LogOut, Settings } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { DURATION, EASE_OUT } from "../../lib/motion";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";

const MENU_ITEM =
  "flex w-full items-center gap-3 px-3 h-10 rounded-lg text-sm text-[var(--color-ink-muted)] hover:bg-white/[0.05] hover:text-[var(--color-ink)] focus-visible:bg-white/[0.05] transition-colors";

/**
 * The signed-in menu is built from our own auth context rather than Neon's
 * `<SignedIn>` / `<UserButton>` components. Those live in the account-UI entry
 * point, which is roughly a megabyte of JavaScript — pulling it into the navbar
 * put it on the critical path of every page, including the landing page.
 */
function UserMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const initial = (user.name ?? user.email ?? "?").trim().charAt(0).toUpperCase();

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Menu du compte"
        className={`w-9 h-9 rounded-full bg-[var(--color-surface-raised)] border text-[var(--color-ink)] text-sm font-bold flex items-center justify-center overflow-hidden transition-[border-color,box-shadow] duration-200 ${
          open
            ? "border-[var(--color-accent)] shadow-[0_0_0_3px_rgb(204_255_0/0.15)]"
            : "border-[var(--color-line-strong)] hover:border-[#4a4a52]"
        }`}
      >
        {user.image ? <img src={user.image} alt="" className="w-full h-full object-cover" /> : initial}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, scale: 0.96, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -4, transition: { duration: DURATION.fast } }}
            transition={{ duration: DURATION.base, ease: EASE_OUT }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-0 mt-2 w-64 p-1.5 bg-[var(--color-surface-raised)] border border-[var(--color-line)] rounded-[14px] shadow-[0_24px_60px_-12px_rgb(0_0_0/0.8)]"
          >
            <div className="px-3 pt-2 pb-3 mb-1 border-b border-[var(--color-line)]">
              {user.name && (
                <p className="text-sm font-semibold text-[var(--color-ink)] truncate">{user.name}</p>
              )}
              <p className="text-[13px] text-[var(--color-ink-subtle)] truncate">{user.email}</p>
            </div>

            <Link to="/profile" role="menuitem" onClick={() => setOpen(false)} className={MENU_ITEM}>
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              Mon programme
            </Link>
            <Link
              to="/account/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={MENU_ITEM}
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
              Paramètres du compte
            </Link>
            <div className="my-1 h-px bg-[var(--color-line)]" />
            <button
              role="menuitem"
              onClick={handleSignOut}
              className={`${MENU_ITEM} hover:!text-[var(--color-danger)]`}
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Se déconnecter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar() {
  const { user, isAuthLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 border-b ${
        scrolled
          ? "bg-[var(--color-bg)]/75 backdrop-blur-xl border-[var(--color-line)]"
          : "bg-transparent border-transparent"
      }`}
    >
      <nav
        aria-label="Navigation principale"
        className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4"
      >
        <Link to="/" className="group shrink-0 rounded-lg" aria-label="GymAI, accueil">
          <Logo />
        </Link>

        {/* Render nothing until the session is known, so the header doesn't
            flash "Se connecter" at someone who is already signed in. */}
        <AnimatePresence>
          {!isAuthLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: DURATION.base }}
              className="flex items-center gap-2 sm:gap-3"
            >
              {user ? (
                <>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      `hidden sm:inline-flex h-9 items-center px-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "text-[var(--color-ink)] bg-white/[0.05]"
                          : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
                      }`
                    }
                  >
                    Mon programme
                  </NavLink>
                  <UserMenu />
                </>
              ) : (
                <>
                  <ButtonLink to="/auth/sign-in" variant="ghost" size="sm">
                    Se connecter
                  </ButtonLink>
                  <ButtonLink to="/onboarding" size="sm">
                    <span className="sm:hidden">Commencer</span>
                    <span className="hidden sm:inline">Créer mon programme</span>
                  </ButtonLink>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  );
}
