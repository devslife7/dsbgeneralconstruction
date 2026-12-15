import Icon from "@/components/ui/site-icon"

export default function Points() {
  return (
    <div className="my-container py-0 lg:py-4">
      <div className="my-20 flex flex-wrap justify-center gap-8 md:gap-0 lg:justify-evenly">
        <div className="max-w-sm p-2 text-center">
          <Icon name="home" className="mx-auto mb-1 text-4xl text-primary md:text-5xl" />
          <h2 className="mb-2 text-xl font-medium md:text-2xl">Expertise and Experience</h2>
          <p className="opacity-60 md:text-lg">
            Our craftsmanship ensures that the final outcome is not only visually appealing but also
            structurally sound and durable.
          </p>
        </div>
        <div className="max-w-sm p-2 text-center">
          <Icon name="people" className="mx-auto mb-1 text-5xl text-primary md:text-5xl" />
          <h2 className="mb-2 text-xl font-medium md:text-2xl">Portfolio and References</h2>
          <p className="opacity-60 md:text-lg">
            Our proven track record is a strong indicator of our reliability, craftsmanship, and ability to
            consistently deliver outstanding results.
          </p>
        </div>
        <div className="max-w-sm p-2 text-center">
          <Icon name="clock" className="mx-auto mb-1 text-4xl text-primary md:text-5xl" />
          <h2 className="mb-2 text-xl font-medium md:text-2xl">Commitment to Timelines</h2>
          <p className="opacity-60 md:text-lg">
            We prioritize punctuality and create a realistic project schedule with clear deadlines for each
            phase of the renovation.
          </p>
        </div>
      </div>
    </div>
  )
}
