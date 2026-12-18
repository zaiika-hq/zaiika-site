import lockup from "@/assets/zaiika-lockup.svg"

// The Zaiika lockup: a block-print stamp with a turmeric Z, beside the ink-textured "Zaiika" wordmark in jamun.
export function Logo() {
  return <img src={lockup} alt="Zaiika" width={884} height={248} className="h-10 w-auto sm:h-11" />
}
