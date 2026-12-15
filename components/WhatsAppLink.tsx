import { MessageCircle } from "lucide-react"
import { business } from "@/lib/site"
import { cn } from "@/lib/utils"

export default function WhatsAppLink({ className, service }: { className?: string; service?: string }) {
  const message = service
    ? `Hi CSB, I'd like a free estimate for ${service.toLowerCase()}.`
    : "Hi CSB, I'd like a free estimate for my project."
  return (
    <a
      href={`${business.whatsapp}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-[#00856b] px-5 font-semibold text-white transition-colors hover:bg-[#006b55]",
        className
      )}
    >
      <MessageCircle aria-hidden="true" size={20} />
      Chat on WhatsApp
    </a>
  )
}
