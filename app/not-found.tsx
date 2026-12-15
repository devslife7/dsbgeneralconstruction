import Link from "next/link"
export default function NotFound() {
  return (
    <section className="wrap section min-h-[65vh]">
      <p className="eyebrow">404</p>
      <h1 className="heading mb-6">Page not found</h1>
      <Link className="cta" href="/">
        Back to home
      </Link>
    </section>
  )
}
