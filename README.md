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

`/book` is a four-step booking flow (`src/components/booking/`); `/book?service=<slug>` opens it with a service picked.

1. **Services & guests:** services by category; the visitor starts as "Me", adds guests and gives each their own services. A live summary totals price and duration.
2. **Staff & time:** "Any available" by default, or a chosen instructor per session (searchable by name or specialty). Days and start times are only offered when every session fits with a free, qualified instructor.
3. **Review & details:** the whole booking with edit links, plus phone (with country code), full name, email and notes. Details are remembered for returning visitors.
4. **Payment & confirmation:** promo codes, a 20% booking payment or payment in full, processing fee, payment method, checkout, then a booking reference, amount paid, balance and an add-to-calendar file.

Progress is kept in the browser tab, so going back or refreshing loses nothing.

**Settings to confirm** live in `src/content/booking.ts`: instructors and the days they teach, session lengths, class size, opening hours, the booking payment percentage, fees, promo codes and payment methods. All values there are placeholders.

**Test mode.** `TEST_MODE` is on: the checkout takes no money and bookings are saved only in the visitor's browser, so availability isn't shared between visitors and no email or SMS is sent. Going live needs a bookings API (replace `backend` in `src/lib/booking.ts`), a payment gateway (Paystack or Flutterwave) verified on the server, and an email/SMS service.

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
