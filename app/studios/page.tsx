"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const categories = ["Photo Studio", "Film Stage", "Podcast Lounge", "Music Suite", "Workshop"];

type Studio = {
    _id: string;
    title: string;
    category: string;
    location: string;
    hourlyRate: number;
};

function StudioResults({ category }: { category: string }) {
    const [studios, setStudios] = useState<Studio[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        const controller = new AbortController();

        async function loadStudios() {
            try {
                const query = new URLSearchParams();
                if (category) query.set("category", category);

                const response = await fetch(`/api/studios?${query}`, {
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
    }, [category]);

    if (status === "loading") return <p role="status">Loading studios…</p>;
    if (status === "error") return <p role="alert">Could not load studios. Refresh to try again.</p>;

    if (studios.length === 0) {
        return category ? (
            <div>
                <p>No studios listed in this category yet.</p>
                <Link className="underline" href="/studios">View all studios</Link>
            </div>
        ) : (
            <p>No studios have been listed yet.</p>
        );
    }

    return (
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
    );
}

function ExploreStudios() {
    const category = useSearchParams().get("category") || "";

    return (
        <>
            <nav aria-label="Studio categories" className="my-6 flex flex-wrap gap-2">
                {["", ...categories].map((value) => (
                    <Button key={value} asChild variant={category === value ? "default" : "outline"}>
                        <Link
                            href={value ? `/studios?category=${encodeURIComponent(value)}` : "/studios"}
                            aria-current={category === value ? "page" : undefined}
                        >
                            {value || "All studios"}
                        </Link>
                    </Button>
                ))}
            </nav>

            <StudioResults key={category} category={category} />
        </>
    );
}

export default function StudiosPage() {
    return (
        <main className="mx-auto max-w-6xl px-6 py-12">
            <h1 className="text-4xl font-bold">Explore studios</h1>
            <Suspense fallback={<p role="status">Loading studio categories…</p>}>
                <ExploreStudios />
            </Suspense>
        </main>
    );
}