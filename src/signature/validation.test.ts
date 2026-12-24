import { describe, expect, it } from "vitest"

import {
  isIndianMobile,
  isValidFssaiNumber,
  isValidGstin,
  normaliseGstin,
  normaliseIndianMobile,
  parseRating,
  parseRupees,
  parseWholeNumber,
} from "./validation"

describe("phone", () => {
  it.each(["98111 00001", "098111-00001", "+91 (98111) 00001", "91 98111 00001"])("reads %s as one number", (phone) => {
    expect(normaliseIndianMobile(phone)).toBe("+919811100001")
    expect(isIndianMobile(phone)).toBe(true)
  })

  it.each(["12345", "+14155550100", "+910000000000"])("refuses %s", (phone) => {
    expect(isIndianMobile(phone)).toBe(false)
  })
})

describe("GSTIN", () => {
  it("accepts a GSTIN with the right check character, however it is typed", () => {
    expect(isValidGstin("07AAACT2727Q1ZY")).toBe(true)
    expect(isValidGstin("07 aaact 2727 q1zy")).toBe(true)
    expect(normaliseGstin("07 aaact-2727 q1zy")).toBe("07AAACT2727Q1ZY")
  })

  it("refuses a wrong check character or a short GSTIN", () => {
    expect(isValidGstin("07AAACT2727Q1ZU")).toBe(false)
    expect(isValidGstin("07AAACT2727Q1Z")).toBe(false)
  })
})

describe("FSSAI", () => {
  it("needs exactly 14 digits", () => {
    expect(isValidFssaiNumber("1001 9011 0001 23")).toBe(true)
    expect(isValidFssaiNumber("1001901100012")).toBe(false)
    expect(isValidFssaiNumber("1001901100012A")).toBe(false)
  })
})

describe("numbers", () => {
  it("reads rupees typed with commas or a currency sign", () => {
    expect(parseRupees("2,500")).toBe(2500)
    expect(parseRupees("₹ 4,000")).toBe(4000)
    expect(parseRupees("Rs. 1200")).toBe(1200)
    expect(parseRupees("2500.50")).toBeNull()
    expect(parseRupees("two thousand")).toBeNull()
  })

  it("reads a rating out of 5 with one decimal", () => {
    expect(parseRating("4.6")).toBe("4.6")
    expect(parseRating("5")).toBe("5")
    expect(parseRating("4.5 stars")).toBeNull()
    expect(parseRating("5.1")).toBeNull()
    expect(parseRating("4.35")).toBeNull()
  })

  it("reads whole numbers typed with commas", () => {
    expect(parseWholeNumber("7,700")).toBe(7700)
    expect(parseWholeNumber("7.7K")).toBeNull()
  })
})
