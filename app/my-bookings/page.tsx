"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Booking = {
    _id: string;
    studioId: string;
    studioTitle: string;
    hourlyRate: number;
    startAt: string;
    endAt: string;
    status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
};

const dateTime = new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
});

export default function MyBookingsPage() {
    const router = useRouter();
    const [bookings, setBookings] = useState<Booking[] | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadBookings() {
            try {
                const response = await fetch("/api/my-bookings", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    router.replace("/login?next=/my-bookings");
                    return;
                }

                if (!response.ok) throw new Error("Could not load your bookings.");

                const data: Booking[] = await response.json();
                setBookings(data);
            } catch {
                if (!controller.signal.aborted) {
                    setError("Could not load your bookings. Refresh to try again.");
                }
            }
        }

        void loadBookings();
        return () => controller.abort();
    }, [router]);

    return (
        <main className="mx-auto max-w-3xl px-6 py-12">
            <h1 className="mb-6 text-3xl font-bold">My bookings</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : bookings === null ? (
                <p role="status">Loading your bookings…</p>
            ) : bookings.length === 0 ? (
                <div className="space-y-2">
                    <p>You haven’t booked a studio yet.</p>
                    <Link href="/studios" className="underline">Explore studios</Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {bookings.map((booking) => (
                        <Card key={booking._id}>
                            <CardHeader className="flex items-start justify-between gap-3">
                                <CardTitle>
                                    <Link href={`/studios/${booking.studioId}`} className="hover:underline">
                                        {booking.studioTitle}
                                    </Link>
                                </CardTitle>
                                <span className="rounded-full border px-3 py-1 text-sm">
                                    {booking.status}
                                </span>
                            </CardHeader>

                            <CardContent className="space-y-1">
                                <p>From <time dateTime={booking.startAt}>{dateTime.format(new Date(booking.startAt))}</time></p>
                                <p>To <time dateTime={booking.endAt}>{dateTime.format(new Date(booking.endAt))}</time></p>
                                <p className="font-medium">${booking.hourlyRate} / hr</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </main>
    );
}