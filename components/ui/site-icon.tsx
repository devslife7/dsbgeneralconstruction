import { cn } from "@/lib/utils"

type IconName = "menu" | "close" | "home" | "clock" | "people" | "socials/instagram"

export default function Icon({ name, className }: { name: IconName; className?: string }) {
  const mask = "url(/svgs/" + name + ".svg) center / contain no-repeat"
  return (
    <span
      aria-hidden="true"
      className={cn("block h-[1em] w-[1em] bg-current", className)}
      style={{ mask, WebkitMask: mask }}
    />
  )
}
