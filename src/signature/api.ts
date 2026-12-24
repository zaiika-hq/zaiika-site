// Sends a Signature application to the API. The API answers 202 for every accepted post, new or repeated, and never
// says how the application was scored.

export const API_URL: string = import.meta.env.VITE_API_URL || "https://api.zaiika.com"
const APPLY_PATH = "/api/v1/signature_application/create/"

export type ApplicationBody = {
  restaurant_name: string
  brand_or_group: string
  city: string
  address: string
  restaurant_type: string
  average_bill_for_two_rupees: number
  seat_count: number
  outlet_count: number
  listing_url: string
  rating: string | null
  review_count: number | null
  guide_listing: string
  gstin: string
  fssai_number: string
  serves_alcohol: boolean
  has_bar_licence: boolean
  contact_name: string
  contact_role: string
  phone: string
  email: string
  current_pos: string
  why_signature: string
  will_commit_twelve_months: boolean
  will_name_manager: boolean
  is_whatsapp_allowed: boolean
  has_consented: boolean
  website: string
}

export type ApplyResult =
  | { kind: "accepted" }
  | { kind: "invalid"; fieldCodes: Record<string, string[]> }
  | { kind: "throttled" }
  | { kind: "failed" }

export async function submitApplication(body: ApplicationBody): Promise<ApplyResult> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${APPLY_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "omit",
    })
  } catch {
    return { kind: "failed" }
  }
  if (response.status === 202) return { kind: "accepted" }
  if (response.status === 429) return { kind: "throttled" }
  if (response.status === 400) {
    const payload = await response.json().catch(() => null)
    const fieldCodes = payload?.error?.field_codes
    if (fieldCodes && typeof fieldCodes === "object") return { kind: "invalid", fieldCodes }
  }
  return { kind: "failed" }
}
