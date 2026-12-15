import Image from "next/image"
import Link from "next/link"
import brand from "@/lib/data/brand.json"

export default function BrandLink({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap align-middle text-xl font-semibold leading-none max-[379px]:text-base"
    >
      <Image
        src="/svgs/logo.svg"
        alt=""
        width={30}
        height={30}
        loading="eager"
        className="max-[379px]:size-6"
      />
      <span>
        <span className="text-primary">{brand.initials}</span> {brand.descriptor}
      </span>
    </Link>
  )
}
