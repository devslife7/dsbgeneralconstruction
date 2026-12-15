import WhatsAppLink from "@/components/WhatsAppLink"
import "@fontsource-variable/inter"
import "@fontsource/roboto/latin-700.css"
import "./globals.css"
import Navbar from "@/components/layout/Navbar"
import Footer from "@/components/layout/Footer"
import type { Metadata } from "next"
import { Toaster } from "sonner"
import { isAdmin } from "@/lib/auth"
import { business as b, indexable } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(b.url),
  title: { default: b.name, template: "%s | " + b.name },
  robots: indexable
    ? { index: true, follow: true, "max-image-preview": "large" }
    : { index: false, follow: false },
  verification: indexable
    ? {
        google: process.env.GOOGLE_SITE_VERIFICATION,
        other: process.env.BING_SITE_VERIFICATION
          ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
          : undefined
      }
    : undefined,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48 64x64", type: "image/x-icon" },
      { url: "/svgs/logo.svg", sizes: "any", type: "image/svg+xml" }
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }
  }
}
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body id="top" className="bg-custom-white">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-3">
          Skip to content
        </a>
        <Navbar admin={await isAdmin()}>
          <WhatsAppLink className="min-h-11 justify-self-start bg-primary px-4 text-sm hover:bg-primary-600 lg:ml-6 xl:text-base" />
        </Navbar>
        <main id="main">{children}</main>
        <Footer />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  )
}
