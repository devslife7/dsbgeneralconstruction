import { Fragment } from "react"
import { serviceAreas } from "@/lib/site"
import { cn } from "@/lib/utils"

export default function ServiceAreas({ className }: { className?: string }) {
  return (
    <dl className={cn("grid gap-3 leading-relaxed", className)}>
      {serviceAreas.map(({ region, towns }) => (
        <div key={region}>
          <dt className="font-semibold">{region}</dt>
          <dd className="text-pretty">
            {region === "Washington, DC"
              ? "Citywide"
              : towns.map((town, index) => (
                  <Fragment key={town}>
                    {index > 0 && ", "}
                    <span className="whitespace-nowrap">{town}</span>
                  </Fragment>
                ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}
