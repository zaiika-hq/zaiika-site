import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { LegalPage } from "@/components/legal/legal-page"
import { CONTACT_EMAIL } from "@/lib/legal"
import "@/index.css"

function Contact() {
  return (
    <LegalPage title="Contact">
      <p className="text-lg text-pretty">
        For an order, bill or refund, contact the restaurant first. Its details are at the bottom of its ordering page and on its bill.
      </p>
      <section className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold tracking-tight">Write to Zaiika</h2>
        <p className="text-pretty">
          For anything else, email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </section>
    </LegalPage>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Contact />
  </StrictMode>,
)
