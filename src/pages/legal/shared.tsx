import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { PUBLISHER } from "../../lib/legal";

export type LegalDoc = "mentions" | "privacy" | "terms";

export interface Section {
  id: string;
  title: string;
  icon: LucideIcon;
  body: ReactNode;
}

export interface LegalDocContent {
  title: string;
  intro: string;
  sections: Section[];
}

export interface LegalBundle {
  updatedLabel: string;
  questionLabel: string;
  tocLabel: string;
  docs: Record<LegalDoc, LegalDocContent>;
}

export const EmailLink = () => (
  <a href={`mailto:${PUBLISHER.email}`} className="text-[var(--color-accent-fg)] underline underline-offset-2">
    {PUBLISHER.email}
  </a>
);

export const P = ({ children }: { children: ReactNode }) => <p className="mt-3 first:mt-0">{children}</p>;
export const UL = ({ children }: { children: ReactNode }) => (
  <ul className="mt-3 space-y-2 pl-5 list-disc marker:text-[var(--color-accent-fg)]">{children}</ul>
);
