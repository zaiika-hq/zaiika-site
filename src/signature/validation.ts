// The same checks the API makes, run in the browser first so people see a mistake before they send the form.

export const AVERAGE_BILL_MIN_RUPEES = 100
export const AVERAGE_BILL_MAX_RUPEES = 50_000
export const WHY_MAX_LENGTH = 1000

const SEPARATORS = /[\s\-.()]/g
const GSTIN_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/
const GSTIN_CHARACTERS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

export function normaliseIndianMobile(phone: string): string {
  let digits = phone.replace(SEPARATORS, "").replace(/^\+/, "")
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1)
  if (digits.length === 10) digits = `91${digits}`
  return `+${digits}`
}

export function isIndianMobile(phone: string): boolean {
  return /^\+91[6-9]\d{9}$/.test(normaliseIndianMobile(phone))
}

export function normaliseGstin(gstin: string): string {
  return gstin.replace(SEPARATORS, "").toUpperCase()
}

// The 15th character is a check character over the first 14 (Luhn mod 36), so a typo is caught here.
export function isValidGstin(gstin: string): boolean {
  const value = normaliseGstin(gstin)
  if (!GSTIN_PATTERN.test(value)) return false
  let sum = 0
  for (let index = 0; index < 14; index++) {
    const product = GSTIN_CHARACTERS.indexOf(value[index]) * (index % 2 === 0 ? 1 : 2)
    sum += Math.floor(product / 36) + (product % 36)
  }
  return GSTIN_CHARACTERS[(36 - (sum % 36)) % 36] === value[14]
}

export function normaliseFssaiNumber(fssaiNumber: string): string {
  return fssaiNumber.replace(SEPARATORS, "")
}

export function isValidFssaiNumber(fssaiNumber: string): boolean {
  return /^\d{14}$/.test(normaliseFssaiNumber(fssaiNumber))
}

// "2,500", "₹2500" and "Rs 2500" are all 2500; anything else that is not a whole number is null.
export function parseRupees(text: string): number | null {
  const cleaned = text.replace(/₹|rs\.?|inr|,|\s/gi, "")
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null
}

export function parseRating(text: string): string | null {
  const cleaned = text.trim()
  if (!/^\d(\.\d)?$/.test(cleaned)) return null
  return Number(cleaned) <= 5 ? cleaned : null
}

export function parseWholeNumber(text: string): number | null {
  const cleaned = text.replace(/,|\s/g, "")
  return /^\d+$/.test(cleaned) ? Number(cleaned) : null
}
