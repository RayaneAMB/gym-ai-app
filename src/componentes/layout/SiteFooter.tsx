import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PUBLISHER } from "../../lib/legal";
import { Logo } from "../ui/Logo";

const LINKS = [
  { to: "/mentions-legales", label: "footer.mentions" as const },
  { to: "/confidentialite", label: "footer.privacy" as const },
  { to: "/cgu", label: "footer.terms" as const },
];

/** Shown under every page: legal links must be reachable from anywhere. */
export default function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="px-5 sm:px-8 py-10 border-t border-[var(--color-line)]">
      <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
        <div className="space-y-4">
          <Link to="/" className="group inline-flex rounded-lg" aria-label={t("nav.homeAria")}>
            <Logo />
          </Link>
          <p className="text-[13px] text-[var(--color-ink-faint)] max-w-md leading-relaxed">
            {t("footer.disclaimer")}
          </p>
        </div>

        <div className="space-y-4 md:text-right">
          <nav aria-label={t("footer.legalAria")} className="flex flex-wrap gap-x-5 gap-y-2 md:justify-end">
            {LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="relative text-[13.5px] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors after:absolute after:left-0 after:-bottom-0.5 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-[var(--color-accent-fg)] after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                {t(link.label)}
              </Link>
            ))}
          </nav>
          <p className="flex items-center gap-2 md:justify-end text-[13px] text-[var(--color-ink-faint)]">
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <a href={`mailto:${PUBLISHER.email}`} className="hover:text-[var(--color-ink)] transition-colors">
              {PUBLISHER.email}
            </a>
            <span aria-hidden="true">·</span>© {new Date().getFullYear()} {PUBLISHER.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
