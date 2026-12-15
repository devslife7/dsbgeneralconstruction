"use client"
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <section className="wrap section min-h-[65vh]">
      <h1 className="heading mb-6">We couldn’t load this page.</h1>
      <button className="cta" onClick={reset}>
        Try again
      </button>
    </section>
  )
}
