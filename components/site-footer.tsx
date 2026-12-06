"use client";

import Link from "next/link";
import { Aperture } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const categories = [
    { label: "Photo Studios", value: "Photo Studio" },
    { label: "Sound Stages", value: "Film Stage" },
    { label: "Podcast Rooms", value: "Podcast Lounge" },
    { label: "Music Suites", value: "Music Suite" },
    { label: "Art Workshops", value: "Workshop" },
];

function shareSite(platform: "x" | "linkedin") {
    const url = encodeURIComponent(window.location.origin);
    const shareUrl =
        platform === "x"
            ? `https://x.com/intent/post?text=Explore%20StudioSpace&url=${url}`
            : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;

    window.open(shareUrl, "_blank", "noopener,noreferrer");
}

export function SiteFooter() {
    return (
        <footer className="mt-auto border-t bg-muted/40">
            <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-lg font-bold"
                    >
                        <Aperture aria-hidden="true" className="size-5" />
                        StudioSpace
                    </Link>

                    <p className="mt-3 text-sm text-muted-foreground">
                        Find a local space to photograph, record, rehearse, or host a workshop.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-4 text-sm">
                        <button
                            type="button"
                            onClick={() => shareSite("x")}
                            aria-label="Share StudioSpace on X"
                            className="inline-flex items-center gap-1.5 hover:underline"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                                className="size-4"
                            >
                                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.64 7.584H.47l8.6-9.835L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.49h2.039L6.487 3.24H4.299L17.61 20.643Z" />
                            </svg>
                            Share
                        </button>

                        <button
                            type="button"
                            onClick={() => shareSite("linkedin")}
                            className="hover:underline"
                        >
                            Share on LinkedIn
                        </button>
                    </div>
                </div>

                <nav aria-label="Footer navigation" className="grid content-start gap-2 text-sm">
                    <h2 className="font-semibold">Quick links</h2>
                    <Link href="/studios" className="hover:underline">Explore studios</Link>
                    <Link href="/#how-it-works" className="hover:underline">How it works</Link>
                    <Link href="/#about" className="hover:underline">About us</Link>
                    <Link href="/add-studio" className="hover:underline">Host your space</Link>
                </nav>

                <nav aria-label="Studio categories" className="grid content-start gap-2 text-sm">
                    <h2 className="font-semibold">Studio categories</h2>
                    {categories.map(({ label, value }) => (
                        <Link
                            key={value}
                            href={`/studios?category=${encodeURIComponent(value)}`}
                            className="hover:underline"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                <div className="grid content-start gap-3">
                    <Label htmlFor="newsletter-email">StudioSpace newsletter</Label>
                    <Input
                        id="newsletter-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="Your email address"
                    />
                </div>
            </div>

            <div className="border-t">
                <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-6 py-4 text-xs text-muted-foreground">
                    <p>© {new Date().getFullYear()} StudioSpace. All rights reserved.</p>
                    <p>Booking terms: review the hourly rate and deposit before requesting a slot.</p>
                </div>
            </div>
        </footer>
    );
}