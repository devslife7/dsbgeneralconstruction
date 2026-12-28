import Image from "next/image"
import Link from "next/link"
import logo from "@/public/icons/mainLogo.png"
import brand from "@/lib/data/brand.json"

export default function BrandLink({ header = false, onClick }: { header?: boolean; onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className={`inline-flex rounded align-middle ${header ? "py-1.5" : "p-1.5"}`}>
      <Image
        src={logo}
        alt={`${brand.initials} ${brand.descriptor}`}
        sizes={header ? "(min-width:1024px) 108px, 84px" : "(min-width:1024px) 112px, 68px"}
        className={`h-auto drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)] ${header ? "w-[84px] lg:w-[108px]" : "w-[68px] lg:w-28"}`}
        loading="eager"
      />
    </Link>
  )
}
