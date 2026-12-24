import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "@/index.css"
import { SignaturePage } from "@/signature/page"

// The Signature page follows the visitor's light or dark setting; the class scopes the dark colours to it.
document.documentElement.classList.add("signature")

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SignaturePage />
  </StrictMode>,
)
