import { servicePages, servicePath } from "./service-pages"

const otherServices = [
  [
    "concrete",
    "Concrete",
    "We handle residential and commercial concrete work. Tell us the size of the area and whether you need existing concrete removed.",
    "Workers leveling freshly poured concrete"
  ],
  [
    "fences",
    "Fences",
    "Compare wood, vinyl and chain-link fencing for privacy or a yard boundary. Include the fence length and number of gates in your request.",
    "White privacy fence around a backyard"
  ],
  [
    "flooring",
    "Flooring",
    "We install and repair hardwood, laminate, tile and carpet. Let us know which rooms need work and where new flooring will meet an existing floor.",
    "Installer fastening a wood floorboard"
  ],
  [
    "electrical",
    "Electrical",
    "Ask about lighting installation, circuit repairs and panel work for your home renovation.",
    "Electrical boxes along an unfinished wall"
  ],
  [
    "carpentry",
    "Carpentry",
    "We build custom cabinets, shelving and furniture, and handle framing and finish carpentry for larger renovations.",
    "Carpenter working on a timber frame"
  ],
  [
    "hauling",
    "Hauling",
    "Need materials or unwanted items hauled away? Describe the load and where we can access it for pickup.",
    "Box truck ready for a pickup"
  ],
  [
    "land-clearing",
    "Land Clearing",
    "We clear overgrown areas for outdoor projects. Tell us which parts of the property you want cleared and which plantings should stay.",
    "Worker clearing soil with a hoe"
  ],
  [
    "painting",
    "Painting",
    "We paint interior rooms and exterior surfaces. Include the walls, ceilings and trim you want painted and any areas that need a specialty finish.",
    "Paintbrush and stepladder beside a wall"
  ],
  [
    "moving",
    "Moving",
    "We help move furniture, boxes and fragile belongings. Mention stairs, narrow doorways and any large pieces when you request an estimate.",
    "Two movers carrying boxes"
  ],
  [
    "landscaping",
    "Landscaping",
    "Ask about lawn and landscape work for your yard. Describe the areas you use most and what you would like to change.",
    "Grass being trimmed along a lawn"
  ],
  [
    "plumbing",
    "Plumbing",
    "We handle plumbing repairs and fixture installations. Tell us which fixture needs attention or where you want a new one installed.",
    "Plumber fitting a drainpipe beneath a sink"
  ]
]

export const servicesData = [
  ...servicePages.map(service => ({
    id: service.slug,
    title: service.title,
    summary: service.summary,
    src: service.image,
    alt: service.alt,
    href: servicePath(service)
  })),
  ...otherServices.map(([id, title, summary, alt]) => ({
    id,
    title,
    summary,
    alt,
    src: `/images/services/${id === "moving" ? "movers" : id}.jpg`,
    href: "/services#" + id
  }))
]
