/**
 * Content for a case-study style page (used by the About page). Every
 * section reads from one object like this, so the same components can tell
 * any story: swap the copy, colours and photos.
 */
export type CaseStudy = {
  /** Hero background colour. */
  accent: string;
  /** Small boxed label above the title. */
  tag: string;
  /** Hero title, one entry per line. */
  title: string[];
  /** Hero photo (landscape works best). */
  heroImage: { src: string; alt: string };
  meta: { category: string; detail: string };
  statement: string;
  idea: {
    label: string;
    image: { src: string; alt: string };
    /** Paragraphs; `{link}` in the text is replaced by the link. */
    paragraphs: string[];
    link: { label: string; href: string };
  };
  stats: { value: number; suffix?: string; label: string }[];
  /** Portrait photos for the drag gallery. */
  gallery: { src: string; alt: string }[];
  next: {
    tag: string;
    title: string[];
    color: string;
    image: { src: string; alt: string };
    href: string;
    /** Small text along the bottom edge. */
    footer: [string, string];
  };
};

export const aboutStory: CaseStudy = {
  accent: "#6B5A4C",
  tag: "About Mova Haus",
  title: ["Move, breathe,", "take time", "for you"],
  heroImage: {
    src: "/images/photos/meditation.jpg",
    alt: "A woman meditating on a mat facing tall windows and a tree",
  },
  meta: { category: "Our studio", detail: "Jahi, Abuja · Pilates, yoga & café" },
  statement:
    "A unisex studio for reformer, mat Pilates, yoga, Zumba and salsa, with a café for matcha, bubble tea and fruit teas.",
  idea: {
    label: "Inside the Haus",
    image: { src: "/images/photos/treatment-room.jpg", alt: "Treatment room with a plant and warm cove lighting" },
    paragraphs: [
      "{link} is a unisex Pilates studio at Wabp Plaza in Jahi, Abuja. Our signature classes are Mova Burn on the reformer, Hot Haus on the mat and Flow Haus yoga, with Mama Mova made just for mothers.",
      "Come for a single session, pick up a class pack or join as a Haus Member for unlimited classes. Prefer one-on-one time? Private sessions are designed around you. Then stay for a matcha in the café.",
    ],
    link: { label: "Mova Haus", href: "https://www.instagram.com/mova_haus_/" },
  },
  stats: [
    { value: 4, label: "Signature classes" },
    { value: 5, label: "Ways to move: reformer, mat, yoga, Zumba and salsa" },
    { value: 3, label: "Private session formats" },
    { value: 1, label: "Studio and café in Jahi" },
  ],
  gallery: [
    { src: "/images/photos/treatment-room.jpg", alt: "Treatment room with warm cove lighting" },
    { src: "/images/photos/reformer-pose.jpg", alt: "Reformer pilates pose" },
    { src: "/images/photos/candles-oil.jpg", alt: "Candles and a dropper bottle on a wooden tray" },
    { src: "/images/photos/therapist-silhouette.jpg", alt: "Therapist preparing towels in a backlit room" },
    { src: "/images/photos/mats.jpg", alt: "Rolled exercise mats" },
    { src: "/images/photos/arch-walk.jpg", alt: "Guest walking past an arched doorway" },
    { src: "/images/photos/ball-pose.jpg", alt: "Leg lift with a small Pilates ball" },
    { src: "/images/photos/reformer-weights.jpg", alt: "Hand weights on a reformer in the sun" },
  ],
  next: {
    tag: "Next: class guide",
    title: ["Your guide", "to our", "classes"],
    color: "#4E5A4A",
    image: { src: "/images/photos/pilates-class.jpg", alt: "Mat Pilates class in warm afternoon light" },
    href: "/menu",
    footer: ["Mova Haus · Jahi, Abuja", "/menu →"],
  },
};
