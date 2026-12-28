import Link from "next/link"
import WhatsAppLink from "@/components/WhatsAppLink"

export default function EstimateBanner({ title }: { title: string }) {
  return (
    <section className="bg-custom-black text-white">
      <div className="my-container flex flex-col items-start justify-between gap-6 py-10 lg:flex-row lg:items-center lg:py-14">
        <h2 className="section-title max-w-[24ch]">{title}</h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <WhatsAppLink />
          <Link
            href="/contact#estimate"
            className="font-semibold underline decoration-primary underline-offset-4"
          >
            Request an estimate
          </Link>
        </div>
      </div>
    </section>
  )
}
