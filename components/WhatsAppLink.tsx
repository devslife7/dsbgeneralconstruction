import { MessageCircle } from "lucide-react"
import { business } from "@/lib/site"
import { cn } from "@/lib/utils"

type WhatsAppLinkProps = {
  className?: string
  service?: string
  compact?: boolean
  children?: React.ReactNode
}

export default function WhatsAppLink({ className, service, compact = false, children }: WhatsAppLinkProps) {
  const message = service
    ? `Hi CSB, I'd like a free estimate for ${service.toLowerCase()}.`
    : "Hi CSB, I'd like a free estimate for my project."
  return (
    <a
      href={`${business.whatsapp}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-primary px-5 font-semibold text-primary-foreground transition-colors hover:bg-primary-600",
        className
      )}
    >
      <MessageCircle aria-hidden="true" size={20} />
      {children ?? <span><span className={compact ? "sr-only sm:not-sr-only" : undefined}>Chat on </span>WhatsApp</span>}
    </a>
  )
}
