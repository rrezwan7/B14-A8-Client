"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { MapPin, Star } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export type Studio = {
    _id: string;
    title: string;
    category: string;
    location: string;
    hourlyRate: number;
    imageUrl?: string;
    rating?: number | null;
};

export function StudioCard({ studio }: { studio: Studio }) {
    const [failedUrl, setFailedUrl] = useState<string>();
    const showPhoto = studio.imageUrl && studio.imageUrl !== failedUrl;
    const hasRating = typeof studio.rating === "number" && studio.rating > 0;

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0">
            <div className="relative aspect-[3/2] bg-muted">
                {showPhoto ? (
                    <Image
                        src={studio.imageUrl!}
                        alt={`Cover photo of ${studio.title}`}
                        fill
                        unoptimized
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                        onError={() => setFailedUrl(studio.imageUrl)}
                    />
                ) : (
                    <div className="grid h-full place-items-center text-sm text-muted-foreground">
                        Photo unavailable
                    </div>
                )}

                <span className="absolute left-3 top-3 rounded-full bg-background px-3 py-1 text-xs font-semibold text-foreground">
                    {studio.category}
                </span>
            </div>

            <CardContent className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="text-xl font-semibold">{studio.title}</h3>
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin aria-hidden="true" className="size-4 shrink-0" />
                    {studio.location}
                </p>

                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                    <span className="font-semibold">${studio.hourlyRate} / hr</span>
                    <span className="inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs">
                        {hasRating ? (
                            <>
                                <Star aria-hidden="true" className="size-3" />
                                {studio.rating?.toFixed(1)} / 5
                            </>
                        ) : "Not yet rated"}
                    </span>
                </div>

                <Link
                    href={`/studios/${studio._id}`}
                    aria-label={`View details for ${studio.title}`}
                    className={buttonVariants({ variant: "outline" })}
                >
                    View details
                </Link>
            </CardContent>
        </Card>
    );
}