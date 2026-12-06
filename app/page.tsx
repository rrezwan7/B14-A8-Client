"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StudioHero } from "@/components/studio-hero";

type Studio = {
  _id: string;
  title: string;
  category: string;
  location: string;
  hourlyRate: number;
};

export default function HomePage() {
  const [studios, setStudios] = useState<Studio[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function loadStudios() {
      try {
        const response = await fetch("/api/studios/featured", {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load studios");

        const listings: Studio[] = await response.json();
        setStudios(listings);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    void loadStudios();
    return () => controller.abort();
  }, []);

  return (


    <main className="mx-auto max-w-6xl px-6 py-12">
      <StudioHero />

      <section aria-labelledby="featured-heading" className="mt-10">
        <h2 id="featured-heading" className="mb-4 text-2xl font-semibold">
          Featured studios
        </h2>

        {status === "loading" && <p role="status">Loading studios…</p>}
        {status === "error" && (
          <p role="alert">Could not load featured studios. Refresh to try again.</p>
        )}
        {status === "ready" && studios.length === 0 && (
          <p>No studios have been listed yet.</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {studios.map((studio) => (
            <Card key={studio._id}>
              <CardHeader>
                <p className="text-sm text-muted-foreground">{studio.category}</p>
                <CardTitle>{studio.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{studio.location}</p>
                <p className="mt-2 font-medium">${studio.hourlyRate} / hr</p>
                <Link
                  href={`/studios/${studio._id}`}
                  aria-label={`View details for ${studio.title}`}
                  className="mt-3 inline-block font-medium underline underline-offset-4"
                >
                  View details
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <section aria-labelledby="categories-heading" className="mt-12">
        <h2 id="categories-heading" className="mb-4 text-2xl font-semibold">
          Browse by studio category
        </h2>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Photo Studios", category: "Photo Studio" },
            { label: "Sound Stages", category: "Film Stage" },
            { label: "Podcast Rooms", category: "Podcast Lounge" },
            { label: "Music Suites", category: "Music Suite" },
            { label: "Art Workshops", category: "Workshop" },
          ].map(({ label, category }) => (
            <Link
              key={category}
              href={`/studios?category=${encodeURIComponent(category)}`}
              className="rounded-xl border bg-card p-5 font-medium text-card-foreground hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {label}
            </Link>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mt-12 scroll-mt-28">
        <h2 className="mb-4 text-2xl font-semibold">How booking works</h2>
        <ol className="grid list-decimal gap-4 pl-5 sm:grid-cols-2">
          <li>Explore studios by category and location.</li>
          <li>Check the hourly rate, amenities, and guest capacity.</li>
          <li>Choose your start and end times and request a booking.</li>
          <li>Track your reservation in My Bookings and prepare for your session.</li>
        </ol>
      </section>

      <section id="about" className="mt-12 scroll-mt-28">
        <h2 className="mb-3 text-2xl font-semibold">About StudioSpace</h2>
        <p className="max-w-2xl">
          StudioSpace connects creators with local spaces for photography, film,
          podcasting, music, and workshops. Hosts list their equipment, rates, and
          capacity so creators can choose a space that fits their next session.
        </p>
      </section>

    </main>
  );
}