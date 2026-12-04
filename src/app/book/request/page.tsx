import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";

export const metadata: Metadata = {
  title: "Request a booking",
  description: "Choose a class, private session or membership, pick a day and send your booking request to Mova Haus.",
};

export default function BookingRequestPage() {
  return (
    <main id="top" className="flex-1 bg-cream px-5 pt-24 pb-16 sm:px-8 sm:pt-28 md:pb-28">
      {/* The flow reads ?service= from the URL, so it renders in the browser. */}
      <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-5xl" />}>
        <BookingFlow />
      </Suspense>
    </main>
  );
}
