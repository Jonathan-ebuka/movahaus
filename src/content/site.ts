/**
 * All brand copy for the Mova Haus site lives in this file: studio details,
 * the class guide, memberships, private sessions and the café.
 */

export const site = {
  name: "Mova Haus",
  handle: "@mova_haus_",
  instagramUrl: "https://www.instagram.com/mova_haus_/",
  location: "Wabp Plaza, Jahi, Abuja",
  tagline: "Reformer, mat Pilates and yoga in Jahi, Abuja.",
  invitation: "Find the way to move that fits your life.",
  description:
    "Mova Haus is a unisex Pilates studio at Wabp Plaza, Jahi, Abuja, with reformer, mat Pilates, yoga, Zumba and salsa classes, and a café serving matcha drinks, bubble tea and fruit teas.",
} as const;

/** The studio's phone line. */
export const phone = {
  label: "Call us",
  display: "07039220290",
  href: "tel:+2347039220290",
} as const;

/**
 * Hero headline and the image tiles its letters turn into on hover.
 * Each letter is paired with a tile by position, so swapping a file here
 * changes which picture that letter reveals. Any 7–8 square-ish photos work.
 */
export const hero = {
  /** Hero headline, one entry per line. */
  title: ["Find the way to move", "that fits your life"],
  /** Tiny labels shown while the photo opens. */
  words: ["Reformer", "Mat Pilates", "Yoga"],
  intro: "Reformer, mat Pilates and yoga, with a matcha café, at Wabp Plaza, Jahi, Abuja.",
  /**
   * Hero background slideshow, in order. The intro opens on the first one.
   * `position` is the focal point kept in frame when the photo is cropped,
   * e.g. to a tall phone screen.
   */
  backgrounds: [
    {
      src: "/images/photos/yoga-light.jpg",
      alt: "A woman stretching on a mat in a sunlit room with plant shadows on the wall",
      position: "43% 50%",
    },
    {
      src: "/images/photos/meditation.jpg",
      alt: "A woman meditating on a mat facing tall windows and a tree",
      position: "50% 50%",
    },
    {
      src: "/images/photos/step-class.jpg",
      alt: "A group class in silhouette against a warm glow",
      position: "50% 50%",
    },
  ],
  /** Phone-only hero backgrounds (portrait photos), shown in this order. */
  mobileBackgrounds: [
    { src: "/images/photos/m-silhouette.jpg", alt: "Silhouette of a woman in a side stretch against a warm glow", position: "50% 30%" },
    { src: "/images/photos/m-backbend.jpg", alt: "Three women holding a backbend in low studio light", position: "45% 60%" },
    { src: "/images/photos/m-sculpt.jpg", alt: "Two women in a class with hand and ankle weights", position: "50% 50%" },
  ],
  tiles: [
    "/images/photos/candles-oil.jpg",
    "/images/photos/pilates-class.jpg",
    "/images/photos/oil-pour.jpg",
    "/images/photos/step-class.jpg",
    "/images/photos/mats.jpg",
    "/images/photos/arch-walk.jpg",
    "/images/photos/steam-towel.jpg",
    "/images/photos/reformer-weights.jpg",
    "/images/photos/treatment-room.jpg",
    "/images/photos/ball-pose.jpg",
  ],
} as const;

/** Site navigation. The header and the phone nav pick from these. */
export const links = {
  home: { label: "Home", href: "/" },
  about: { label: "About", href: "/about" },
  gallery: { label: "Gallery", href: "/gallery" },
  menu: { label: "Classes", href: "/menu" },
} as const;

/** Footer links, in order. */
export const nav = [links.about, links.gallery, links.menu] as const;

/**
 * Booking buttons. They call the studio until online booking (or WhatsApp
 * booking) is confirmed; swap `href` for the booking link then.
 */
export const book = {
  label: "Book now",
  cta: "Call to book",
  href: phone.href,
} as const;

export const menu = {
  eyebrow: "Class guide",
  heading: "Find your flow",
  intro: "Reformer, mat Pilates, yoga and specials, with single session prices.",
  /** The closing card of the grid. */
  help: {
    label: "Which class is right for you?",
    text: "Reformer: Mova Burn. Mat Pilates: Hot Haus. Yoga: Flow Haus. Mothers: Mama Mova.",
  },
} as const;

/** Which line drawing a service's card shows (see ServiceIllustration). */
export type ServiceIllustration =
  | "sculpt"
  | "iv"
  | "weight"
  | "skin"
  | "injectables"
  | "laser"
  | "teeth";

export type Service = {
  name: string;
  description: string;
  /** Label in the card's top corner. */
  category: string;
  illustration: ServiceIllustration;
  /** e.g. "60 min" — optional, shown when set */
  duration?: string;
  /** e.g. "₦23,000 per session" — optional, shown when set */
  price?: string;
};

/**
 * Every card on the Classes page, in order: classes, private sessions,
 * memberships, then the café. All membership packs are valid for one month.
 */
export const services: Service[] = [
  {
    name: "Mova Burn",
    category: "Reformer",
    illustration: "sculpt",
    price: "₦23,000 per session",
    description:
      "Our high-energy reformer class. Spring-loaded resistance, flowing sequences and smart cardio bursts sculpt the core, glutes and legs while building long, lean strength. Low-impact on the joints, big on results. Every move comes with options, so beginners and seasoned movers all leave glowing.",
  },
  {
    name: "Hot Haus",
    category: "Mat Pilates",
    illustration: "sculpt",
    price: "₦13,500 per session",
    description:
      "Mat Pilates with a modern, non-classical twist. Dynamic, flowing exercises build deep core strength, posture and flexibility, and the heat comes from you: the movement itself builds a warm, energising sweat. Expect to feel stronger, taller and wonderfully worked out.",
  },
  {
    name: "Flow Haus",
    category: "Yoga",
    illustration: "sculpt",
    price: "₦13,500 per session",
    description:
      "A breath-led yoga flow that links movement, strength and stillness. Move through energising sequences to build mobility and balance, then land in a calm, grounding close. A reset for the body and mind, suitable for all levels.",
  },
  {
    name: "Mama Mova",
    category: "Special",
    illustration: "sculpt",
    price: "₦20,000 per session",
    description:
      "A class made just for mothers. Supportive, nurturing movement to rebuild strength, ease tension and reconnect with your body, in a warm community of women who understand. A space to move, breathe and take time for you.",
  },
  {
    name: "Private Reformer",
    category: "Private session",
    illustration: "sculpt",
    price: "₦50,000 per private session",
    description:
      "A personal reformer session with your instructor guiding every movement. Spring-loaded resistance sculpts the core, glutes and legs, with the setup, pace and intensity adapted to your body, your level and your goals.",
  },
  {
    name: "Private Mat Pilates",
    category: "Private session",
    illustration: "sculpt",
    price: "₦35,000 per private session",
    description:
      "A personal mat Pilates session with your instructor’s full attention. Build deep core strength, posture and flexibility, with movement and cues adapted to your level, your body and what you want to achieve.",
  },
  {
    name: "Private Yoga",
    category: "Private session",
    illustration: "sculpt",
    price: "₦35,000 per private session",
    description:
      "A yoga session shaped entirely around you. Whether you want to build strength, ease tension, deepen your practice or simply have space to breathe, your teacher tailors every sequence to your body, pace and goals.",
  },
  {
    name: "Mova Five",
    category: "5 class pack",
    illustration: "sculpt",
    price: "Mat Pilates ₦65,500 · Yoga ₦65,500 · Reformer ₦113,000",
    duration: "Valid for one month",
    description:
      "Five sessions in one offering of your choice. A flexible, no-pressure way to build your rhythm.",
  },
  {
    name: "Mova Ten",
    category: "10 class pack",
    illustration: "sculpt",
    price: "Mat Pilates ₦133,000 · Yoga ₦133,000 · Reformer ₦228,000",
    duration: "Valid for one month",
    description:
      "Ten sessions in one offering of your choice. Made for the regular mover who knows what she loves.",
  },
  {
    name: "Haus Members",
    category: "Unlimited",
    illustration: "sculpt",
    price: "₦300,000",
    duration: "Valid for one month",
    description:
      "Unlimited classes and access to everything we offer. Reformer, Mat Pilates, yoga and more. Show up as often as you like.",
  },
  {
    name: "Discova Mova",
    category: "Intro offer",
    illustration: "sculpt",
    price: "₦50,000",
    duration: "Valid for one month",
    description:
      "New here? Explore our three offerings across three classes, then choose the one that works best for you.",
  },
  {
    name: "Mova Café",
    category: "Café",
    illustration: "sculpt",
    description: "Matcha drinks, bubble tea and fruit teas.",
  },
];

/** The short list that fills in over the photo on the home page. */
export const menuHighlights = [
  { name: "Mova Burn" },
  { name: "Hot Haus" },
  { name: "Flow Haus" },
  { name: "Mama Mova" },
  { name: "Memberships" },
  { name: "Private Sessions" },
  { name: "Café" },
];

export type GalleryLayer = "far" | "mid" | "near";

export type GalleryImage = {
  /** Path under /public. */
  src: string;
  alt: string;
  /** Depth layer: far images are small and faded, near ones large; each scrolls at its own speed. */
  layer: GalleryLayer;
  /** Left edge, in % of the viewport width. */
  x: number;
  /** Top edge, in % of the viewport height. Values over 100 start below the fold and scroll in. */
  y: number;
  /** Width in % of the viewport width on desktop, and on phones. */
  width: number;
  mobileWidth: number;
  /** Image width ÷ height. */
  aspect: number;
  /** Mid-layer images that pass over the title instead of under it. */
  overTitle?: boolean;
  /** Left out on phones to keep the screen calm. */
  desktopOnly?: boolean;
};

/**
 * The floating gallery that opens the scroll sequence, the image it zooms
 * into, and the list shown over that image.
 *
 * To change a photo, swap its `src` and set `aspect` to the new file's
 * width ÷ height; positions can stay.
 */
export const gallerySequence = {
  title: "Inside the Haus",
  images: [
    { src: "/images/photos/face-massage.jpg", alt: "Head massage on a treatment bed", layer: "far", x: 4, y: 8, width: 8, mobileWidth: 20, aspect: 0.669 },
    { src: "/images/photos/candle-room.jpg", alt: "Candlelit treatment room with rolled towels", layer: "far", x: 86, y: 30, width: 8, mobileWidth: 20, aspect: 0.667 },
    { src: "/images/photos/steam-towel.jpg", alt: "Warm towel pressed on the back during a treatment", layer: "far", x: 30, y: 70, width: 7, mobileWidth: 18, aspect: 0.668 },
    { src: "/images/photos/candles-oil.jpg", alt: "Candles, a dropper bottle and a folded towel on a wooden tray", layer: "mid", x: 24, y: 40, width: 12, mobileWidth: 40, aspect: 0.716 },
    { src: "/images/photos/oil-pour.jpg", alt: "Warm oil poured onto the back during a massage", layer: "mid", x: 72, y: 18, width: 13, mobileWidth: 32, aspect: 0.8, overTitle: true },
    { src: "/images/photos/reformer-weights.jpg", alt: "Light hand weights on a reformer in the sun", layer: "mid", x: 60, y: 110, width: 12, mobileWidth: 30, aspect: 0.75, desktopOnly: true },
    { src: "/images/photos/reformer-pose.jpg", alt: "Reformer Pilates pose", layer: "mid", x: 46, y: 92, width: 12, mobileWidth: 30, aspect: 0.75, desktopOnly: true },
    { src: "/images/photos/ball-pose.jpg", alt: "Leg lift with a small Pilates ball", layer: "mid", x: 6, y: 135, width: 11, mobileWidth: 28, aspect: 0.764, desktopOnly: true },
    { src: "/images/photos/treatment-room.jpg", alt: "Treatment room with a plant and warm cove lighting", layer: "near", x: -3, y: 75, width: 19, mobileWidth: 44, aspect: 0.685 },
    { src: "/images/photos/mats.jpg", alt: "Rolled exercise mats", layer: "near", x: 78, y: 150, width: 18, mobileWidth: 44, aspect: 0.666 },
    { src: "/images/photos/arch-walk.jpg", alt: "Guest walking past an arched doorway", layer: "near", x: 18, y: 185, width: 20, mobileWidth: 48, aspect: 0.8, desktopOnly: true },
    { src: "/images/photos/pilates-class.jpg", alt: "Mat Pilates class in warm afternoon light", layer: "near", x: 8, y: 255, width: 24, mobileWidth: 64, aspect: 1.499 },
    { src: "/images/photos/step-class.jpg", alt: "Step class in silhouette against a warm glow", layer: "mid", x: 70, y: 175, width: 14, mobileWidth: 36, aspect: 1.5 },
  ] satisfies GalleryImage[],
  /** The photo the camera flies into; it then stays as the backdrop for the list. */
  focus: { src: "/images/photos/therapist-silhouette.jpg", alt: "Therapist preparing towels in a softly backlit treatment room" },
  /** Labels on the hairline that appears over the zoomed image. */
  marker: { index: "02", word: "Classes" },
};

export const visit = {
  eyebrow: "Visit",
  heading: "Come and move with us",
  ctaLabel: "Message us on Instagram",
  questions: "Have a question about a class or membership? Reach out, we’re happy to help.",
  // Add opening hours here once confirmed.
  details: [
    { label: "Location", value: "Wabp Plaza, Jahi, Abuja" },
    { label: "Phone", value: phone.display },
  ] as {
    label: string;
    value: string;
  }[],
};

/**
 * The Gallery page: every photo, in display order. `wide` photos span two
 * columns in the grid.
 */
export const galleryPage: { src: string; alt: string; wide?: boolean }[] = [
  { src: "/images/photos/meditation.jpg", alt: "A woman meditating on a mat facing tall windows and a tree", wide: true },
  { src: "/images/photos/treatment-room.jpg", alt: "Treatment room with a plant and warm cove lighting" },
  { src: "/images/photos/oil-pour.jpg", alt: "Warm oil poured onto the back during a massage" },
  { src: "/images/photos/reformer-pose.jpg", alt: "Reformer Pilates pose" },
  { src: "/images/photos/pilates-class.jpg", alt: "Mat Pilates class in warm afternoon light", wide: true },
  { src: "/images/photos/candles-oil.jpg", alt: "Candles, a dropper bottle and a folded towel on a wooden tray" },
  { src: "/images/photos/therapist-silhouette.jpg", alt: "Therapist preparing towels in a softly backlit treatment room" },
  { src: "/images/photos/mats.jpg", alt: "Rolled exercise mats" },
  { src: "/images/photos/yoga-light.jpg", alt: "A woman stretching on a mat in a sunlit room", wide: true },
  { src: "/images/photos/arch-walk.jpg", alt: "Guest walking past an arched doorway" },
  { src: "/images/photos/reformer-weights.jpg", alt: "Light hand weights on a reformer in the sun" },
  { src: "/images/photos/ball-pose.jpg", alt: "Leg lift with a small Pilates ball" },
  { src: "/images/photos/step-class.jpg", alt: "Step class in silhouette against a warm glow", wide: true },
  { src: "/images/photos/candle-room.jpg", alt: "Candlelit treatment room with rolled towels" },
  { src: "/images/photos/steam-towel.jpg", alt: "Warm towel pressed on the back during a treatment" },
  { src: "/images/photos/face-massage.jpg", alt: "Head massage on a treatment bed" },
];
