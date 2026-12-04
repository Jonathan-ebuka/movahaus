# Mova Haus

Website for [Mova Haus](https://www.instagram.com/mova_haus_/), a unisex Pilates studio and café at Wabp Plaza, Jahi, Abuja. Built with Next.js (App Router), TypeScript and Tailwind CSS.

## Develop

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

## Editing content

All copy lives in `src/content/site.ts` — studio details, the classes, private sessions, memberships and prices used by the booking page, visit details and the gallery list. The About page copy is in `src/content/about-story.ts`.

## Booking

`/book` is the booking flow (`src/components/booking/BookingFlow.tsx`); `/book?service=<slug>` opens it with a service picked. Visitors build a basket of sessions, each with its own date, time of day and guests, add their details and guests’ names, review, then send: the last step opens WhatsApp with the request written out for the studio. The WhatsApp number and the note shown to visitors are in `bookingRequest` in `src/content/site.ts`; swap the last step for a real booking or payment service when one is chosen.

## Scroll sequence

The home page's gallery is a scroll-driven sequence built with GSAP ScrollTrigger and Lenis smooth scrolling (`src/components/sequence/`):

- `Gallery` — images in three depth layers that scroll at different speeds around the centred title.
- `ZoomTransition` — one photo opens up to fill the screen while the others fly outward.
- `MenuReveal` — the class guide highlights filling in over that photo.
- `GallerySequence` — pins the stage and runs all three on one scrubbed timeline. Visitors who prefer reduced motion get `StaticSequence` instead.

Every animation is tied to scroll position, so it reverses when scrolling back up.

## Adding photos

Photos live in `public/images/photos/`. To change one, add the new file there and update its path in `src/content/site.ts` (or `src/app/about/page.tsx` for the About page photos):

- `gallerySequence.images` — each entry has a position, size and depth layer; set `aspect` to the new image's width ÷ height.
- `gallerySequence.focus` — the photo the gallery zooms into. It fills the screen, so use a large one.
- `hero.tiles` — the images the headline letters turn into.
