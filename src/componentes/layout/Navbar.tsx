import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ClipboardList, LogOut, Menu, Settings, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAuth } from "../../hooks/useAuth";
import { DURATION, EASE_OUT, SPRING } from "../../lib/motion";
import { ButtonLink } from "../ui/Button";
import { Logo } from "../ui/Logo";
import { LanguageToggle } from "./LanguageToggle";
import { ThemeToggle } from "./ThemeToggle";

const MENU_ITEM =
  "flex w-full items-center gap-3 px-3 h-10 rounded-lg text-sm text-[var(--color-ink-muted)] hover:bg-[rgb(var(--overlay)/0.05)] hover:text-[var(--color-ink)] focus-visible:bg-[rgb(var(--overlay)/0.05)] transition-colors";

const PAGES = [
  { to: "/fonctionnement", key: "nav.howItWorks" },
  { to: "/faq", key: "nav.faq" },
  { to: "/a-propos", key: "nav.about" },
] as const;

/** Account menu: built on the app's own auth context, no third-party UI kit. */
function UserMenu() {
  const { t } = useTranslation();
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
        aria-label={t("nav.accountMenu")}
        className={`w-9 h-9 rounded-full bg-[var(--color-surface-raised)] border text-[var(--color-ink)] text-sm font-bold flex items-center justify-center overflow-hidden transition-[border-color,box-shadow] duration-200 ${
          open
            ? "border-[var(--color-accent)] shadow-[0_0_0_3px_rgb(204_255_0/0.15)]"
            : "border-[var(--color-line-strong)] hover:border-[var(--color-line-hover)]"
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
            className="absolute right-0 mt-2 w-64 p-1.5 bg-[var(--color-surface-raised)] border border-[var(--color-line)] rounded-[14px] shadow-[0_24px_60px_-12px_rgb(0_0_0/0.45)]"
          >
            <div className="px-3 pt-2 pb-3 mb-1 border-b border-[var(--color-line)]">
              {user.name && <p className="text-sm font-semibold text-[var(--color-ink)] truncate">{user.name}</p>}
              <p className="text-[13px] text-[var(--color-ink-subtle)] truncate">{user.email}</p>
            </div>

            <Link to="/profile" role="menuitem" onClick={() => setOpen(false)} className={MENU_ITEM}>
              <ClipboardList className="w-4 h-4" aria-hidden="true" />
              {t("nav.myProgram")}
            </Link>
            <Link to="/account/settings" role="menuitem" onClick={() => setOpen(false)} className={MENU_ITEM}>
              <Settings className="w-4 h-4" aria-hidden="true" />
              {t("nav.accountSettings")}
            </Link>
            <div className="my-1 h-px bg-[var(--color-line)]" />
            <button role="menuitem" onClick={handleSignOut} className={`${MENU_ITEM} hover:!text-[var(--color-danger)]`}>
              <LogOut className="w-4 h-4" aria-hidden="true" />
              {t("nav.signOut")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Desktop page links; the underline glides to the active page. */
function PageLinks() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  return (
    <ul className="hidden lg:flex items-center gap-1">
      {PAGES.map((page) => {
        const active = pathname === page.to;
        return (
          <li key={page.to} className="relative">
            <NavLink
              to={page.to}
              className={`relative inline-flex h-9 items-center px-3 rounded-lg text-sm font-medium transition-colors ${
                active ? "text-[var(--color-ink)]" : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
              }`}
            >
              {t(page.key)}
              {active && (
                <motion.span
                  layoutId="nav-underline"
                  transition={SPRING}
                  className="absolute left-3 right-3 -bottom-0.5 h-[2px] rounded-full bg-[var(--color-accent)]"
                />
              )}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

/** Phones and tablets: the links, language and theme live in a sheet. */
function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const links = [{ to: "/", key: "nav.home" as const }, ...PAGES, ...(user ? [{ to: "/profile", key: "nav.myProgram" as const }] : [])];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: DURATION.fast } }}
          transition={{ duration: DURATION.base, ease: EASE_OUT }}
          className="lg:hidden absolute left-0 right-0 top-full border-b border-[var(--color-line)] bg-[var(--color-bg)]/95 backdrop-blur-xl"
        >
          <nav className="max-w-6xl mx-auto px-5 sm:px-8 py-4">
            <ul className="space-y-1">
              {links.map((link, i) => (
                <motion.li
                  key={link.to}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i, duration: DURATION.base, ease: EASE_OUT }}
                >
                  <NavLink
                    to={link.to}
                    end
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center h-12 px-3 rounded-xl text-[17px] font-semibold transition-colors ${
                        isActive
                          ? "bg-[rgb(var(--overlay)/0.05)] text-[var(--color-ink)]"
                          : "text-[var(--color-ink-muted)] hover:text-[var(--color-ink)]"
                      }`
                    }
                  >
                    {t(link.key)}
                  </NavLink>
                </motion.li>
              ))}
            </ul>
            <div className="mt-4 pt-4 border-t border-[var(--color-line)] flex items-center justify-between">
              <span className="text-[13px] text-[var(--color-ink-subtle)]">{t("nav.language")}</span>
              <LanguageToggle />
            </div>
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const { user, isAuthLoading } = useAuth();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Reading progress: a thin volt line along the bottom edge of the header.
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Navigating closes the mobile menu.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  const solid = scrolled || menuOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 border-b ${
        solid ? "bg-[var(--color-bg)]/75 backdrop-blur-xl border-[var(--color-line)]" : "bg-transparent border-transparent"
      }`}
    >
      <nav aria-label={t("nav.mainAria")} className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link to="/" className="group shrink-0 rounded-lg" aria-label={t("nav.homeAria")}>
            <Logo />
          </Link>
          <PageLinks />
        </div>

        {/* Render nothing until the session is known, so the header doesn't
            flash "Sign in" at someone who is already signed in. */}
        <AnimatePresence>
          {!isAuthLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: DURATION.base }}
              className="flex items-center gap-1 sm:gap-2"
            >
              <LanguageToggle className="hidden lg:flex" />
              <ThemeToggle />
              {user ? (
                <>
                  <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                      `hidden sm:inline-flex h-9 items-center px-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "text-[var(--color-ink)] bg-[rgb(var(--overlay)/0.05)]"
                          : "text-[var(--color-ink-subtle)] hover:text-[var(--color-ink)]"
                      }`
                    }
                  >
                    {t("nav.myProgram")}
                  </NavLink>
                  <UserMenu />
                </>
              ) : (
                <>
                  <ButtonLink to="/auth/sign-in" variant="ghost" size="sm" className="max-[419px]:hidden">
                    {t("nav.signIn")}
                  </ButtonLink>
                  <ButtonLink to="/auth/sign-up" state={{ from: "/onboarding" }} size="sm">
                    <span className="sm:hidden">{t("nav.start")}</span>
                    <span className="hidden sm:inline">{t("nav.createProgram")}</span>
                  </ButtonLink>
                </>
              )}
              <button
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
                className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] hover:bg-[rgb(var(--overlay)/0.06)] transition-colors"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={menuOpen ? "x" : "menu"}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={SPRING}
                    className="flex"
                  >
                    {menuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress, opacity: scrolled ? 1 : 0 }}
        className="absolute left-0 right-0 -bottom-px h-[2px] origin-left bg-[var(--color-accent)] transition-opacity duration-300"
      />
    </header>
  );
}
