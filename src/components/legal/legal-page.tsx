import type { ReactNode } from "react"

import { Logo } from "@/components/site/logo"
import { CONTACT_EMAIL, DRAFT_NOTE, GRIEVANCE_OFFICER, UPDATED_ON } from "@/lib/legal"

// The frame of a legal page: the logo back to the home page, the title, the date and draft note, then the text.
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="border-b border-border px-4 py-4">
        <div className="mx-auto flex max-w-3xl items-center">
          <a href="/" aria-label="Zaiika home" className="inline-flex min-h-11 items-center">
            <Logo />
          </a>
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
          <p className="text-sm text-muted-foreground">Last updated {UPDATED_ON}</p>
          <p className="rounded-md border border-border bg-card p-3 text-sm font-medium">{DRAFT_NOTE}</p>
        </div>
        {children}
        <GrievanceOfficer />
      </main>
      <footer className="border-t border-border px-4 py-8 text-sm text-muted-foreground">
        <nav aria-label="Legal" className="mx-auto flex max-w-3xl flex-wrap gap-x-6">
          <a href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">Home</a>
          <a href="/privacy/" className="inline-flex min-h-11 items-center underline underline-offset-4">Privacy</a>
          <a href="/contact/" className="inline-flex min-h-11 items-center underline underline-offset-4">Contact</a>
          <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center underline underline-offset-4">{CONTACT_EMAIL}</a>
        </nav>
      </footer>
    </div>
  )
}

function GrievanceOfficer() {
  return (
    <section aria-labelledby="grievance-officer" className="flex flex-col gap-2 rounded-lg border border-border bg-card p-5">
      <h2 id="grievance-officer" className="text-lg font-semibold tracking-tight">Grievance officer</h2>
      <p className="text-muted-foreground">For a complaint about how Zaiika handles personal data. We reply within 90 days.</p>
      {GRIEVANCE_OFFICER ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">Name</dt>
          <dd className="font-medium">{GRIEVANCE_OFFICER.name}</dd>
          <dt className="text-muted-foreground">Email</dt>
          <dd>
            <a href={`mailto:${GRIEVANCE_OFFICER.email}`} className="underline underline-offset-4">{GRIEVANCE_OFFICER.email}</a>
          </dd>
          <dt className="text-muted-foreground">Phone</dt>
          <dd>
            <a href={`tel:${GRIEVANCE_OFFICER.phone}`} className="underline underline-offset-4">{GRIEVANCE_OFFICER.phone}</a>
          </dd>
        </dl>
      ) : (
        <p className="font-medium">To be named. Zaiika is appointing a grievance officer before the beta starts.</p>
      )}
    </section>
  )
}
