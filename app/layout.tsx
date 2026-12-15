import "@fontsource-variable/inter"
import "@fontsource/roboto/latin-700.css"
import "./globals.css"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import type { Metadata } from "next"
import { Toaster } from "sonner"
import { business as b, ready } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(b.url),
  title: { default: b.name, template: "%s | " + b.name },
  robots: { index: ready, follow: ready },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64", type: "image/x-icon" },
      { url: "/svgs/logo.svg", sizes: "any", type: "image/svg+xml" }
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
  }
}
const schema = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: b.name,
  logo: b.url + "/icons/mainLogo.png",
  areaServed: [b.region, ...b.towns.map(city => city + ", VA")],
  ...(ready && {
    url: b.url,
    telephone: b.phone,
    email: b.email,
    image: b.url + "/projects/sage-kitchen-1.webp"
  })
}
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top" className="bg-custom-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
        />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <Navbar phone={b.phone} />
        <main id="main">{children}</main>
        <Footer />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}
