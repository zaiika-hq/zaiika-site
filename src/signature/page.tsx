import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"

import { Logo } from "@/components/site/logo"
import { BRAND_NAME, CONTACT_EMAIL, SIGNATURE_NAME, SIGNATURE_TIER_NAME } from "@/brand"
import { ApplicationForm } from "@/signature/form"

const FOR_WHOM = [
  { title: "Fine dining", text: "Tasting menus, courses timed to the table, and service people remember." },
  { title: "Premium bars", text: "Cocktail programmes, a busy bar and a floor that never slows down." },
  { title: "Luxury cafés", text: "All-day service where every guest is a regular." },
  { title: "Hotel restaurants", text: "Several outlets under one roof, run to one standard." },
]

const BENEFITS = [
  { title: "A personal success manager", text: "One person who knows your restaurant, from the first day." },
  { title: "Setup and training on site", text: "We come to you, set everything up and train your team on the floor." },
  { title: "Support within the hour", text: "A person answers within an hour, through service." },
  { title: "Your own branding", text: "Bills and menus that carry your restaurant's name and look, not ours." },
  { title: "Early access and a say", text: "New features first, and a voice in what we build next." },
  { title: `The ${SIGNATURE_TIER_NAME} mark`, text: `Show guests you are a ${SIGNATURE_NAME} restaurant.` },
]

const COMING = ["Guest recognition", "Course pacing", "Wine list", "Pay at table"]

const CRITERIA = [
  "A premium price for two",
  "A strong rating from many guests, or a place in a respected guide",
  "A full dining room, or several premium outlets",
  "GST, FSSAI and, if you serve alcohol, a bar licence",
  "A city we have opened: Delhi NCR first, then Mumbai and Bengaluru",
  "A 12-month commitment and a named manager",
]

const STEPS = [
  { title: "Apply", text: "Tell us about your restaurant. It takes about five minutes." },
  { title: "Review", text: "Our team reads every application against what we look for." },
  { title: "Visit", text: "We call the restaurants we'd like to meet, and visit them." },
  { title: "Invitation", text: "A limited number are invited each quarter, in each city." },
]

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{children}</p>
}

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="mt-3 font-[family-name:var(--font-accent)] text-4xl leading-tight text-foreground sm:text-5xl">
      {children}
    </h2>
  )
}

function Header() {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <a href="/" className="signature-logo flex items-center gap-2 text-muted-foreground hover:text-foreground">
          <ArrowLeft aria-hidden className="size-4" />
          <span className="sr-only">Back to {BRAND_NAME} home</span>
          <Logo />
        </a>
        <a
          href="#apply"
          className="rounded-md border border-border px-4 py-2 text-sm text-foreground transition-colors hover:border-foreground"
        >
          Apply
        </a>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section className="px-4 pt-20 pb-16 text-center sm:pt-28 sm:pb-24">
      <Eyebrow>By invitation only</Eyebrow>
      <h1 className="mt-6 font-[family-name:var(--font-accent)] text-5xl leading-none text-foreground sm:text-7xl">
        {BRAND_NAME} <span className="italic">{SIGNATURE_TIER_NAME}</span>.
      </h1>
      <span aria-hidden className="signature-rule mx-auto mt-8 block w-16" />
      <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
        For India's finest restaurants. By invitation only.
      </p>
      <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted-foreground">
        A limited number of restaurants are accepted each quarter in each city.
      </p>
      <div className="mt-10 flex flex-col items-center gap-4">
        <a
          href="#apply"
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          Apply to join the waiting list
        </a>
        <p className="text-sm text-muted-foreground">Opens later in 2027 · Pricing on invitation</p>
      </div>
    </section>
  )
}

function ForWhom() {
  return (
    <section className="border-t border-border px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <Eyebrow>Who it is for</Eyebrow>
        <Heading>Restaurants where every detail is noticed</Heading>
        <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {FOR_WHOM.map(({ title, text }) => (
            <div key={title} className="bg-card p-6">
              <h3 className="font-medium text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Benefits() {
  return (
    <section className="border-t border-border px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <Eyebrow>What members will get</Eyebrow>
        <Heading>Everything in Pro, with people beside you</Heading>
        <ol className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ title, text }, index) => (
            <li key={title} className="border-t border-border pt-5">
              <span className="text-xs text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <h3 className="mt-2 font-medium text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-12 rounded-lg border border-border bg-muted p-6">
          <h3 className="font-medium text-foreground">Coming to {SIGNATURE_TIER_NAME}</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Being built for fine dining. Not available yet; members will get them first.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {COMING.map((feature) => (
              <li key={feature} className="rounded-sm border border-border bg-card px-3 py-1.5 text-sm text-foreground">
                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Criteria() {
  return (
    <section className="border-t border-border px-4 py-16 sm:py-24">
      <div className="mx-auto grid max-w-5xl gap-14 lg:grid-cols-2">
        <div>
          <Eyebrow>What we look for</Eyebrow>
          <Heading>A short list, kept short</Heading>
          <ul className="mt-8 space-y-4">
            {CRITERIA.map((item) => (
              <li key={item} className="flex gap-3 leading-relaxed text-foreground">
                <span aria-hidden className="mt-3 h-px w-4 shrink-0 bg-[var(--turmeric-deep)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Eyebrow>How applying works</Eyebrow>
          <Heading>Four steps</Heading>
          <ol className="mt-8 space-y-6">
            {STEPS.map(({ title, text }, index) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border text-sm text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-medium text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

function Apply() {
  return (
    <section id="apply" className="scroll-mt-4 border-t border-border px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-3xl">
        <Eyebrow>Apply</Eyebrow>
        <Heading>Join the waiting list</Heading>
        <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
          Tell us about your restaurant. Applying is free and commits you to nothing.
        </p>
        <div className="mt-10">
          <ApplicationForm />
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-border px-4 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
        <p>
          <span className="font-medium text-foreground">{SIGNATURE_NAME}</span> · By invitation only
        </p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-foreground">
          {CONTACT_EMAIL}
        </a>
        <p>
          © {new Date().getFullYear()} {BRAND_NAME}
        </p>
      </div>
    </footer>
  )
}

export function SignaturePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <ForWhom />
        <Benefits />
        <Criteria />
        <Apply />
      </main>
      <Footer />
    </div>
  )
}
