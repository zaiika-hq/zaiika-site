import { type FormEvent, type ReactNode, useId, useRef, useState } from "react"

import { BRAND_NAME, CONTACT_EMAIL, SIGNATURE_NAME, SIGNATURE_TIER_NAME } from "@/brand"
import { type ApplicationBody, submitApplication } from "@/signature/api"
import {
  AVERAGE_BILL_MAX_RUPEES,
  AVERAGE_BILL_MIN_RUPEES,
  WHY_MAX_LENGTH,
  isIndianMobile,
  isValidFssaiNumber,
  isValidGstin,
  normaliseFssaiNumber,
  normaliseGstin,
  parseRating,
  parseRupees,
  parseWholeNumber,
} from "@/signature/validation"

const CITIES = [
  "Delhi NCR",
  "Mumbai",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Kolkata",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Goa",
  "Chandigarh",
  "Lucknow",
]
const OTHER_CITY = "other"

const RESTAURANT_TYPES = [
  { value: "fine_dining", label: "Fine dining" },
  { value: "premium_bar", label: "Premium bar" },
  { value: "luxury_cafe", label: "Luxury café" },
  { value: "hotel_restaurant", label: "Hotel restaurant" },
  { value: "other", label: "Other premium restaurant" },
]

// What the API's error codes mean to the person filling the form.
const API_MESSAGES: Record<string, string> = {
  invalid_gstin: "This GSTIN doesn't look right. Check each character.",
  invalid_state_code: "The first two digits of a GSTIN are a state code. Check them.",
  invalid_fssai_number: "An FSSAI licence number has 14 digits.",
  invalid_phone: "Enter an Indian mobile number.",
  signature_average_bill_out_of_range: `Enter the average bill for two in whole rupees, between ₹${AVERAGE_BILL_MIN_RUPEES} and ₹${AVERAGE_BILL_MAX_RUPEES.toLocaleString("en-IN")}.`,
  signature_rating_needs_review_count: "Give both the rating and its number of reviews.",
  signature_consent_required: "Please agree to the privacy note so we can review your application.",
  max_length: "This is too long.",
  blank: "This is needed.",
  required: "This is needed.",
}

type Errors = Record<string, string>
type Status = "editing" | "sending" | "done" | "throttled" | "failed"

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim()

function readForm(form: FormData): { body: ApplicationBody | null; errors: Errors } {
  const errors: Errors = {}
  const need = (name: string, message = "This is needed.") => {
    const value = text(form, name)
    if (!value) errors[name] = message
    return value
  }

  const restaurantName = need("restaurant_name")
  const citySelection = need("city", "Choose your city.")
  const city = citySelection === OTHER_CITY ? need("other_city", "Type your city.") : citySelection
  const address = need("address")
  const restaurantType = need("restaurant_type", "Choose the type of restaurant.")

  const bill = parseRupees(text(form, "average_bill_for_two_rupees"))
  if (bill === null || bill < AVERAGE_BILL_MIN_RUPEES || bill > AVERAGE_BILL_MAX_RUPEES) {
    errors.average_bill_for_two_rupees = API_MESSAGES.signature_average_bill_out_of_range
  }
  const seats = parseWholeNumber(text(form, "seat_count"))
  if (seats === null) errors.seat_count = "Enter the number of seats."
  const outlets = parseWholeNumber(text(form, "outlet_count"))
  if (outlets === null || outlets < 1) errors.outlet_count = "Enter the number of outlets, 1 or more."

  const ratingText = text(form, "rating")
  const reviewText = text(form, "review_count")
  const rating = ratingText ? parseRating(ratingText) : null
  const reviews = reviewText ? parseWholeNumber(reviewText) : null
  if (ratingText && rating === null) errors.rating = "Enter the rating as a number out of 5, such as 4.6."
  if (reviewText && reviews === null) errors.review_count = "Enter the number of reviews, such as 2400."
  if (!errors.rating && !errors.review_count && (rating === null) !== (reviews === null)) {
    errors[rating === null ? "rating" : "review_count"] = API_MESSAGES.signature_rating_needs_review_count
  }
  const listingUrl = text(form, "listing_url")
  if (listingUrl && !/^https?:\/\/\S+$/i.test(listingUrl)) errors.listing_url = "Paste the full link, starting https://"

  const gstin = normaliseGstin(text(form, "gstin"))
  if (gstin && !isValidGstin(gstin)) errors.gstin = API_MESSAGES.invalid_gstin
  const fssaiNumber = normaliseFssaiNumber(text(form, "fssai_number"))
  if (fssaiNumber && !isValidFssaiNumber(fssaiNumber)) errors.fssai_number = API_MESSAGES.invalid_fssai_number
  const alcohol = text(form, "serves_alcohol")
  if (!alcohol) errors.serves_alcohol = "Tell us whether you serve alcohol."

  const contactName = need("contact_name")
  const contactRole = need("contact_role")
  const phone = need("phone")
  if (phone && !isIndianMobile(phone)) errors.phone = API_MESSAGES.invalid_phone
  const email = need("email")
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter an email address."

  const why = String(form.get("why_signature") ?? "")
  if (why.length > WHY_MAX_LENGTH) errors.why_signature = `Keep this under ${WHY_MAX_LENGTH} characters.`
  const hasConsented = form.get("has_consented") === "on"
  if (!hasConsented) errors.has_consented = API_MESSAGES.signature_consent_required

  if (Object.keys(errors).length) return { body: null, errors }
  return {
    errors,
    body: {
      restaurant_name: restaurantName,
      brand_or_group: text(form, "brand_or_group"),
      city,
      address,
      restaurant_type: restaurantType,
      average_bill_for_two_rupees: bill!,
      seat_count: seats!,
      outlet_count: outlets!,
      listing_url: listingUrl,
      rating,
      review_count: reviews,
      guide_listing: text(form, "guide_listing"),
      gstin,
      fssai_number: fssaiNumber,
      serves_alcohol: alcohol === "yes",
      has_bar_licence: alcohol === "yes" && form.get("has_bar_licence") === "on",
      contact_name: contactName,
      contact_role: contactRole,
      phone,
      email,
      current_pos: text(form, "current_pos"),
      why_signature: why.trim(),
      will_commit_twelve_months: form.get("will_commit_twelve_months") === "on",
      will_name_manager: form.get("will_name_manager") === "on",
      is_whatsapp_allowed: form.get("is_whatsapp_allowed") === "on",
      has_consented: hasConsented,
      website: text(form, "website"),
    },
  }
}

const controlClass =
  "mt-1.5 block w-full rounded-md border border-input bg-card px-3 py-2.5 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive sm:text-sm"

function Field({
  name,
  label,
  hint,
  error,
  children,
}: {
  name: string
  label: string
  hint?: string
  error?: string
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode
}) {
  const id = `signature-${name}`
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="border-t border-border pt-6">
      <legend className="float-left mb-4 w-full text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
        {title}
      </legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

function Check({ name, label, error }: { name: string; label: ReactNode; error?: string }) {
  const id = `signature-${name}`
  return (
    <div className="sm:col-span-2">
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 rounded-sm accent-primary"
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-foreground">
          {label}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1 ml-7 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

export function ApplicationForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>("editing")
  const [city, setCity] = useState("")
  const [servesAlcohol, setServesAlcohol] = useState("")
  const [whyLength, setWhyLength] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const alcoholId = useId()

  const showErrors = (found: Errors) => {
    setErrors(found)
    // Focus the first field with a mistake, in the order the form shows them.
    requestAnimationFrame(() => {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      first?.focus()
    })
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const { body, errors: found } = readForm(new FormData(event.currentTarget))
    if (!body) {
      showErrors(found)
      return
    }
    setErrors({})
    setStatus("sending")
    const result = await submitApplication(body)
    if (result.kind === "accepted") {
      setStatus("done")
      requestAnimationFrame(() => doneRef.current?.focus())
      return
    }
    if (result.kind === "invalid") {
      const fromApi: Errors = {}
      for (const [field, codes] of Object.entries(result.fieldCodes)) {
        // The API knows the typed-in city only as "city"; show it on whichever box the person used.
        const key = field === "city" && city === OTHER_CITY ? "other_city" : field
        fromApi[key] = API_MESSAGES[codes[0]] ?? "Check this."
      }
      setStatus("editing")
      showErrors(fromApi)
      return
    }
    setStatus(result.kind)
  }

  if (status === "done") {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="rounded-lg border border-border bg-card px-6 py-12 text-center outline-none sm:px-10"
      >
        <span aria-hidden className="signature-rule mx-auto block w-12" />
        <p className="mt-6 font-[family-name:var(--font-accent)] text-3xl text-foreground italic sm:text-4xl">
          Thank you, you're on the {SIGNATURE_NAME} waiting list.
        </p>
        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted-foreground">
          We'll email you to confirm. Our team reads every application and will contact you if we'd like to visit.
          Nothing is charged now.
        </p>
      </div>
    )
  }

  const err = (name: string) => errors[name]

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-8">
      {/* People never see this field; a bot that fills it is told it worked and nothing is saved. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="signature-website">Website</label>
        <input id="signature-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <Group title="The restaurant">
        <Field name="restaurant_name" label="Restaurant name" error={err("restaurant_name")}>
          {(props) => <input {...props} name="restaurant_name" maxLength={120} autoComplete="organization" className={controlClass} />}
        </Field>
        <Field name="brand_or_group" label="Brand or group (optional)" error={err("brand_or_group")}>
          {(props) => <input {...props} name="brand_or_group" maxLength={120} className={controlClass} />}
        </Field>
        <Field name="city" label="City" error={err("city")}>
          {(props) => (
            <select {...props} name="city" value={city} onChange={(event) => setCity(event.target.value)} className={controlClass}>
              <option value="">Choose a city</option>
              {CITIES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
              <option value={OTHER_CITY}>Another city</option>
            </select>
          )}
        </Field>
        {city === OTHER_CITY && (
          <Field name="other_city" label="Your city" error={err("other_city")}>
            {(props) => <input {...props} name="other_city" maxLength={60} autoComplete="address-level2" className={controlClass} />}
          </Field>
        )}
        <Field name="restaurant_type" label="Type" error={err("restaurant_type")}>
          {(props) => (
            <select {...props} name="restaurant_type" defaultValue="" className={controlClass}>
              <option value="">Choose a type</option>
              {RESTAURANT_TYPES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="sm:col-span-2">
          <Field name="address" label="Address" error={err("address")}>
            {(props) => <input {...props} name="address" maxLength={300} autoComplete="street-address" className={controlClass} />}
          </Field>
        </div>
      </Group>

      <Group title="Size and price">
        <Field name="average_bill_for_two_rupees" label="Average bill for two (₹)" hint="In rupees, such as 4,000" error={err("average_bill_for_two_rupees")}>
          {(props) => <input {...props} name="average_bill_for_two_rupees" inputMode="numeric" className={controlClass} />}
        </Field>
        <Field name="seat_count" label="Seats" error={err("seat_count")}>
          {(props) => <input {...props} name="seat_count" inputMode="numeric" className={controlClass} />}
        </Field>
        <Field name="outlet_count" label="Number of outlets" hint="Count each premium outlet, including hotel restaurants" error={err("outlet_count")}>
          {(props) => <input {...props} name="outlet_count" inputMode="numeric" defaultValue="1" className={controlClass} />}
        </Field>
      </Group>

      <Group title="Reputation">
        <div className="sm:col-span-2">
          <Field name="listing_url" label="Google or Zomato link" error={err("listing_url")}>
            {(props) => <input {...props} name="listing_url" type="url" maxLength={500} placeholder="https://" className={controlClass} />}
          </Field>
        </div>
        <Field name="rating" label="Rating out of 5" hint="Such as 4.6" error={err("rating")}>
          {(props) => <input {...props} name="rating" inputMode="decimal" className={controlClass} />}
        </Field>
        <Field name="review_count" label="Number of reviews" hint="Such as 2,400" error={err("review_count")}>
          {(props) => <input {...props} name="review_count" inputMode="numeric" className={controlClass} />}
        </Field>
        <div className="sm:col-span-2">
          <Field name="guide_listing" label="Guide or award (optional)" hint="A respected guide, list or award that features you" error={err("guide_listing")}>
            {(props) => <input {...props} name="guide_listing" maxLength={200} className={controlClass} />}
          </Field>
        </div>
      </Group>

      <Group title="Licences">
        <Field name="gstin" label="GSTIN" hint="15 characters" error={err("gstin")}>
          {(props) => <input {...props} name="gstin" maxLength={20} autoCapitalize="characters" className={`${controlClass} uppercase`} />}
        </Field>
        <Field name="fssai_number" label="FSSAI licence number" hint="14 digits" error={err("fssai_number")}>
          {(props) => <input {...props} name="fssai_number" inputMode="numeric" maxLength={20} className={controlClass} />}
        </Field>
        <div className="sm:col-span-2" role="radiogroup" aria-labelledby={alcoholId} aria-describedby={err("serves_alcohol") ? "signature-serves_alcohol-error" : undefined}>
          <p id={alcoholId} className="text-sm font-medium text-foreground">
            Do you serve alcohol?
          </p>
          <div className="mt-2 flex gap-6">
            {[
              ["yes", "Yes"],
              ["no", "No"],
            ].map(([value, label]) => (
              <label key={value} className="flex items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="serves_alcohol"
                  value={value}
                  aria-invalid={Boolean(err("serves_alcohol"))}
                  onChange={() => setServesAlcohol(value)}
                  className="size-4 accent-primary"
                />
                {label}
              </label>
            ))}
          </div>
          {err("serves_alcohol") && (
            <p id="signature-serves_alcohol-error" className="mt-1 text-sm text-destructive">
              {err("serves_alcohol")}
            </p>
          )}
        </div>
        {servesAlcohol === "yes" && <Check name="has_bar_licence" label="We hold a bar licence for this restaurant" />}
      </Group>

      <Group title="You">
        <Field name="contact_name" label="Your name" error={err("contact_name")}>
          {(props) => <input {...props} name="contact_name" maxLength={120} autoComplete="name" className={controlClass} />}
        </Field>
        <Field name="contact_role" label="Your role" hint="Such as owner or general manager" error={err("contact_role")}>
          {(props) => <input {...props} name="contact_role" maxLength={60} autoComplete="organization-title" className={controlClass} />}
        </Field>
        <Field name="phone" label="Mobile number" error={err("phone")}>
          {(props) => <input {...props} name="phone" type="tel" autoComplete="tel" className={controlClass} />}
        </Field>
        <Field name="email" label="Email" error={err("email")}>
          {(props) => <input {...props} name="email" type="email" maxLength={254} autoComplete="email" className={controlClass} />}
        </Field>
        <Field name="current_pos" label="Billing software you use now (optional)" error={err("current_pos")}>
          {(props) => <input {...props} name="current_pos" maxLength={60} className={controlClass} />}
        </Field>
      </Group>

      <Group title={`Why ${SIGNATURE_TIER_NAME}`}>
        <div className="sm:col-span-2">
          <Field name="why_signature" label={`What would you like from ${SIGNATURE_NAME}? (optional)`} error={err("why_signature")}>
            {(props) => (
              <textarea
                {...props}
                name="why_signature"
                rows={4}
                onChange={(event) => setWhyLength(event.target.value.length)}
                className={`${controlClass} resize-y`}
              />
            )}
          </Field>
          <p className={`mt-1 text-right text-xs ${whyLength > WHY_MAX_LENGTH ? "text-destructive" : "text-muted-foreground"}`}>
            {whyLength.toLocaleString("en-IN")} / {WHY_MAX_LENGTH.toLocaleString("en-IN")}
          </p>
        </div>
        <Check name="will_commit_twelve_months" label="If invited, we would commit to 12 months" />
        <Check name="will_name_manager" label="We would name a manager to work with your team" />
      </Group>

      <div className="space-y-4 border-t border-border pt-6">
        <Check name="is_whatsapp_allowed" label="You may also send updates about this application on WhatsApp (optional)" />
        <Check
          name="has_consented"
          error={err("has_consented")}
          label={
            <>
              I agree that {BRAND_NAME} may use these details to review this application and contact me about{" "}
              {SIGNATURE_TIER_NAME}.
            </>
          }
        />
        <p className="text-xs leading-relaxed text-muted-foreground">
          Privacy note: we use these details only to review your application and contact you about {SIGNATURE_NAME}.
          We don't share them or use them for marketing. If your application is declined or withdrawn, we delete it 12
          months later. To see, correct or delete your details at any time, write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2 hover:text-foreground">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>

      <div aria-live="polite">
        {status === "throttled" && (
          <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm text-foreground">
            We've received too many applications from this connection for now. Please try again later, or write to{" "}
            {CONTACT_EMAIL}.
          </p>
        )}
        {status === "failed" && (
          <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm text-foreground">
            We couldn't send your application. Check your connection and try again, or write to {CONTACT_EMAIL}.
          </p>
        )}
        {Object.keys(errors).length > 0 && (
          <p className="text-sm text-destructive">Some answers need a look. They're marked above.</p>
        )}
      </div>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Nothing is charged now. Pricing on invitation.</p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
        >
          {status === "sending" ? "Sending…" : "Apply to join the waiting list"}
        </button>
      </div>
    </form>
  )
}
