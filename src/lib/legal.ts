// The facts the privacy and contact pages print. Change them here and redeploy; nothing else needs to change.

// Zaiika's general inbox.
export const CONTACT_EMAIL = "hello@zaiika.com"

// The grievance officer (IT Rules 2011 rule 5(9); DPDP Rules rule 14). Null until the founder names one: the pages
// then say "to be named" and offer no contact, so nobody writes to an inbox no named person reads.
export type GrievanceOfficer = { name: string; email: string; phone: string }
export const GRIEVANCE_OFFICER: GrievanceOfficer | null = null

export const UPDATED_ON = "25 Dec 2026"
export const DRAFT_NOTE = "Draft. A lawyer is reviewing this text and it may change."
