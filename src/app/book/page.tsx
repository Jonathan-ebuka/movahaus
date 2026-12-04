import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata: Metadata = {
  title: "Book now",
  description:
    "Book reformer, mat Pilates, yoga and Mama Mova classes, private sessions and class packs at Mova Haus, Wabp Plaza, Jahi, Abuja.",
};

export default function BookPage() {
  return (
    <main id="top" className="flex-1 bg-cream px-5 pt-24 pb-16 sm:px-8 sm:pt-28 md:pb-28">
      <h1 className="sr-only">Book now</h1>
      {/* The flow reads ?service= from the URL, so it renders in the browser. */}
      <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-5xl" />}>
        <BookingFlow />
      </Suspense>
    </main>
  );
}
