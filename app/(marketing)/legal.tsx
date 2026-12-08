import type { ReactNode } from "react";

export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-3xl px-6 pb-24 pt-16 sm:pt-20">
      <p className="text-sm font-medium text-signal">Legal</p>
      <h1 className="mt-2 text-display font-semibold text-ink-bright">{title}</h1>
      <p className="mt-3 text-sm text-ink-faint">Last updated December 7, 2026</p>
      <div className="mt-10 space-y-10">{children}</div>
    </article>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3 text-sm leading-relaxed text-ink-muted [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-ink-bright [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
      <h2 className="text-lg font-semibold tracking-[-0.01em] text-ink-bright">{title}</h2>
      {children}
    </section>
  );
}

export function ContactLine({ action }: { action: string }) {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (!email) return null;
  return (
    <p>
      To {action}, email{" "}
      <a href={`mailto:${email}`} className="text-signal hover:text-signal-bright">
        {email}
      </a>
      .
    </p>
  );
}
