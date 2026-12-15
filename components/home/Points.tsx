import { CalendarCheck, Hammer, Images } from "lucide-react"

const points = [
  {
    icon: Hammer,
    title: "Skilled craftsmanship",
    description: "From framing to finish work, we build for everyday use."
  },
  {
    icon: Images,
    title: "Projects & references",
    description: "Explore past remodels and ask for references from local homeowners."
  },
  {
    icon: CalendarCheck,
    title: "Clear timelines",
    description: "We set a realistic schedule and share key dates for each phase."
  }
]

export default function Points() {
  return (
    <section
      id="what-to-expect"
      aria-labelledby="expectations-title"
      className="my-container grid items-center gap-8 pb-6 pt-20 md:grid-cols-[36%_1fr] md:gap-x-[5%] lg:pb-12 lg:pt-28"
    >
      <div className="text-center md:text-left">
        <h2 id="expectations-title" className="text-3xl font-medium lg:text-5xl lg:font-normal xl:pl-5">
          What to expect <br />
          from our team
        </h2>
        <div
          aria-hidden="true"
          className="mx-auto mt-6 aspect-[3/1] max-w-xs bg-[url('/svgs/house-elevation.svg#light')] bg-contain bg-no-repeat md:mt-8 md:max-w-none"
        />
      </div>
      <ul className="divide-y divide-zinc-300">
        {points.map(({ icon: Icon, title, description }) => (
          <li
            key={title}
            className="flex items-start gap-4 py-5 max-md:first:pt-0 max-md:last:pb-0 md:items-center md:py-6 lg:gap-6 lg:px-3 xl:gap-8 xl:py-7"
          >
            <Icon
              aria-hidden="true"
              strokeWidth={1.75}
              className="size-8 shrink-0 text-primary lg:size-12 xl:size-14"
            />
            <div>
              <h3 className="text-xl font-medium lg:text-2xl">{title}</h3>
              <p className="mt-1 text-pretty font-light opacity-70 sm:text-lg">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
