import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BookingFlow } from "@/components/booking/BookingFlow";
import { links } from "@/content/site";

export const metadata: Metadata = {
  title: "Request a booking",
  description: "Choose a class, private session or membership, pick a day and send your booking request to Mova Haus.",
};

export default function BookingRequestPage() {
  return (
    <main id="top" className="flex-1 bg-cream px-5 pt-24 pb-16 sm:px-8 sm:pt-28 md:pb-28">
      <div className="mx-auto mb-8 max-w-6xl">
        <Link href={links.book.href} className="text-[13px] font-medium text-umber underline-offset-4 hover:underline">
          ← All classes and prices
        </Link>
      </div>
      {/* The flow reads ?service= from the URL, so it renders in the browser. */}
      <Suspense fallback={<div className="mx-auto min-h-[60vh] max-w-6xl" />}>
        <BookingFlow />
      </Suspense>
    </main>
  );
}
