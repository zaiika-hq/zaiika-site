import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { LegalPage } from "@/components/legal/legal-page"
import "@/index.css"

// The same plain notice as the app's /privacy page. Keep the two in step: each lists only what Zaiika collects today.
const SECTIONS = [
  ["Who decides", "When you order at or from a restaurant that uses Zaiika, that restaurant decides what it keeps about you and why. Zaiika stores and processes it for the restaurant. For restaurant owners' and staff accounts, Zaiika decides."],
  ["Guests", "We hold the dishes you order, your bills and how you paid. If you verify your mobile number with a one-time code on a restaurant's ordering page, or give your name and number at the counter, they are saved with that restaurant as your customer record, linked to your orders and bills. A number you type without verifying it is not kept. A business buyer's GSTIN, name and address are printed on its bill. Ratings on a digital bill are not linked to your name."],
  ["Spoken orders", "If you say your order, the recording is read once to find the dishes and is never stored. Phone numbers and long numbers are hidden before any AI model reads the words."],
  ["Staff", "We hold each staff member's name, mobile number and job, a PIN kept only in scrambled form, attendance marks, attendance selfies (deleted after 30 days), food-safety certificates, and the pay, bank account, PAN and UAN that payroll needs. Bluetooth is used only to check you are at the outlet when you mark attendance; your location is never tracked."],
  ["Restaurant owners", "We hold your mobile number for signing in, the business's legal name, address, GSTIN and FSSAI number, and the restaurant's menu, orders, bills, payments and stock."],
  ["Early access list", "If you join early access on this website, your email address is saved in a Google Form so we can write to you about Zaiika. Write to us and we delete it."],
  ["Devices", "Each tablet or phone gets a random ID so it can sign in and send its offline changes. The guest ordering page keeps a random ID on your phone and we store only a scrambled copy of it, to stop repeated orders. Zaiika uses no advertising trackers."],
  ["What it is used for", "Only to run the restaurant: orders, bills, payments, GST and other legal records, payroll, attendance and support. Offers are sent only to guests who agreed, and you can stop them from the digital bill. We do not sell personal data."],
  ["Who else sees it", "Only the services that help run Zaiika, and only what each needs: the cloud servers that store the data; WhatsApp, which delivers sign-in codes, bills and alerts; the payment gateway the restaurant chooses for online payments (Zaiika never sees card details); and AI providers that read menus, spoken orders and questions, chosen only if they do not train on this data. We share data with government authorities only when the law requires it."],
  ["How long it is kept", "Bills and the records tax law needs are kept for at least 72 months. Practice orders and attendance selfies are deleted after 30 days, help questions after 90 days, and food-safety certificate photos a year after the staff member leaves."],
  ["What you can ask for", "You can ask the restaurant to show, correct or erase your customer record. Erasing removes your name and number from it; the bills stay without them, because tax law needs them. You can also write to Zaiika's grievance officer below. We reply within 90 days."],
  ["Keeping it safe", "Data travels encrypted. PINs and one-time codes are stored only in scrambled form. Each person sees only their own restaurant and what their job allows."],
  ["Changes", "When this notice changes, we update this page and its date."],
] as const

function Privacy() {
  return (
    <LegalPage title="Privacy notice">
      <p className="text-lg text-pretty">
        Zaiika is software that restaurants use to take orders, print bills and run their staff. This notice says, in plain words, what personal data Zaiika holds, why, who else sees it, how long it is kept and what you can ask for.
      </p>
      {SECTIONS.map(([title, body]) => (
        <section key={title} className="flex flex-col gap-1">
          <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
          <p className="text-pretty">{body}</p>
        </section>
      ))}
    </LegalPage>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Privacy />
  </StrictMode>,
)
