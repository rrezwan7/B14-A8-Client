"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Listing = {
    _id: string;
    title: string;
    location: string;
    hourlyRate: number;
};

export default function MyListingsPage() {
    const router = useRouter();
    const [listings, setListings] = useState<Listing[] | null>(null);
    const [error, setError] = useState("");

    const [deletingId, setDeletingId] = useState<string | null>(null);

    async function deleteStudio(studio: Listing) {
        if (deletingId) return;
        setDeletingId(studio._id);

        try {
            const response = await fetch(`/api/studios/${studio._id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || "Could not delete the studio.");
            }

            setListings((current) =>
                current?.filter((listing) => listing._id !== studio._id) ?? null
            );
            toast.success(`${studio.title} deleted.`);
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not delete the studio.");
        } finally {
            setDeletingId(null);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        async function loadListings() {
            try {
                const response = await fetch("/api/my-listings", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    router.replace("/login?next=/my-listings");
                    return;
                }

                if (!response.ok) throw new Error("Could not load listings.");

                const data: Listing[] = await response.json();
                setListings(data);
            } catch {
                if (!controller.signal.aborted) {
                    setError("Could not load your listings. Refresh to try again.");
                }
            }
        }

        void loadListings();
        return () => controller.abort();
    }, [router]);

    return (
        <main className="mx-auto max-w-4xl px-6 py-12">
            <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-3xl font-bold">My studio listings</h1>
                <Link href="/add-studio" className={buttonVariants()}>
                    Add new studio
                </Link>
            </header>

            {error ? (
                <p role="alert">{error}</p>
            ) : listings === null ? (
                <p role="status">Loading your listings…</p>
            ) : listings.length === 0 ? (
                <div className="space-y-2">
                    <p>You haven’t listed a studio yet.</p>
                    <Link href="/dashboard" className="underline">Back to dashboard</Link>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {listings.map((studio) => (
                        <Card key={studio._id}>
                            <CardHeader>
                                <CardTitle>{studio.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p>{studio.location}</p>
                                <p className="mt-2 font-medium">${studio.hourlyRate} / hr</p>
                            </CardContent>
                            <Link
                                href={`/studios/edit/${studio._id}`}
                                aria-label={`Edit ${studio.title}`}
                                className="mt-3 inline-block font-medium underline underline-offset-4"
                            >
                                Edit studio
                            </Link>
                            <AlertDialog>
                                <AlertDialogTrigger render={<Button variant="outline" />}>
                                    Delete
                                </AlertDialogTrigger>

                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Delete {studio.title}?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            This permanently removes the listing from StudioSpace.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>

                                    <AlertDialogFooter>
                                        <AlertDialogCancel disabled={deletingId !== null}>
                                            Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                            variant="destructive"
                                            disabled={deletingId !== null}
                                            onClick={() => deleteStudio(studio)}
                                        >
                                            {deletingId === studio._id ? "Deleting…" : "Delete studio"}
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </Card>
                    ))}
                </div>
            )}
        </main>
    );
}