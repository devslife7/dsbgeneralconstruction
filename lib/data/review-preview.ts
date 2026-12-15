import type { Review, Work } from "@prisma/client"

type Entry = [name: string, rating: 4 | 5, comment: string]

const entries: Record<string, Entry[]> = {
  "great-room": [
    [
      "Marisol Vega",
      5,
      "I was nervous about putting scaffolding on our newly refinished floors. They covered every inch of the room and there wasn't a scratch when it came down."
    ]
  ],
  "custom-storage": [
    [
      "Keisha Franklin",
      5,
      "They asked us to put everything we wanted to store on the floor before they measured. Even the awkward stuff has a spot now."
    ]
  ],
  "double-vanity": [
    [
      "Sophie Nguyen",
      5,
      "The walls are a little closer together at the top. They caught it before ordering the mirror and the fit is spot on."
    ]
  ],
  "open-kitchen": [
    [
      "Rachel Stein",
      5,
      "We marked out the island with painter's tape and tried opening the dishwasher with someone standing behind it. Ended up moving it a few inches. So glad we did."
    ]
  ],
  "sage-kitchen": [
    [
      "Erin Brooks",
      5,
      "We brought two green door samples home and one looked gray by dinner time. I'm happy they gave us the weekend to pick."
    ],
    [
      "Kara Jennings",
      4,
      "A drawer rubbed when we first loaded it with pans. They adjusted it at the walkthrough and it's been fine since."
    ]
  ],
  "stone-house": [
    [
      "Vivian Tran",
      5,
      "First big storm since the porch was finished and the packages by the front door stayed dry."
    ]
  ],
  "sample-kitchen": [
    ["Amy Russell", 5, "No more cereal boxes on top of the fridge. The tall pantry was worth every inch."],
    ["Kevin Lam", 4, "The tile took an extra day. Nice straight cuts around all the outlets."],
    ["Carla Diaz", 5, "I have room to leave the mixer out and still make breakfast next to it."]
  ],
  "sample-porch": [
    [
      "Julia Mercer",
      4,
      "A slow start with the weather, but the steps are wide enough for two people to walk up together."
    ],
    ["Dennis Hall", 5, "The roof pitch looks right with the rest of the house. That was my biggest concern."],
    [
      "Anita Rao",
      5,
      "We can stand under cover and get the door unlocked without juggling an umbrella anymore."
    ],
    ["Owen Price", 4, "They came back to straighten a piece of trim on one of the columns. Looks good now."]
  ],
  "sample-shelving": [
    [
      "Melanie Scott",
      5,
      "They sized one shelf around my tallest art books. First time I've had them all standing upright."
    ],
    ["Isaac Cohen", 5, "The lower cabinets hide a surprising number of board games."],
    [
      "Lydia Woods",
      4,
      "Had to wait on a pair of hinges. Everything closes smoothly now and the doors line up across the whole wall."
    ]
  ],
  "sample-fence": [
    [
      "Ben Cooper",
      5,
      "I can open the gate with one hand while holding the dog leash in the other. Exactly what I wanted."
    ],
    [
      "Rosa Jimenez",
      4,
      "We asked them to move the latch a little higher. They took care of it the same day."
    ],
    [
      "Sean Murphy",
      5,
      "The boards run straight across the gate and fence even where the yard starts sloping."
    ],
    ["Natalie Reed", 5, "Our wheelbarrow fits through with a few inches to spare on either side."]
  ]
}

export const previewNotice = "This preview includes fictional ratings and comments."

export function reviewPreview(work: Pick<Work, "id" | "slug" | "published" | "ratingCount">) {
  if (process.env.NODE_ENV !== "development" && process.env.VERCEL_ENV !== "preview") return null
  if (!work.published || work.ratingCount || !work.slug || !Object.hasOwn(entries, work.slug)) return null

  const previewReviews: Review[] = entries[work.slug].map(([name, rating, comment], i) => ({
    id: -(i + 1),
    workId: work.id,
    name,
    rating,
    comment
  }))
  return {
    previewReviews,
    ratingCount: previewReviews.length,
    ratingAvg: previewReviews.reduce((sum, review) => sum + review.rating, 0) / previewReviews.length
  }
}
