"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Host = {
    name: string;
    email: string;
};

export default function AddStudioPage() {
    const router = useRouter();
    const [host, setHost] = useState<Host | null>(null);
    const [error, setError] = useState("");
    const [publishing, setPublishing] = useState(false);

    async function publishStudio(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (publishing) return;

        const form = new FormData(event.currentTarget);
        const photo = form.get("photo");

        if (!(photo instanceof File) || photo.size === 0) {
            toast.error("Choose a studio photo.");
            return;
        }

        if (photo.size > 3 * 1024 * 1024) {
            toast.error("Choose a photo no larger than 3 MB.");
            return;
        }

        setPublishing(true);

        try {
            const upload = await fetch("/api/studio-photos", {
                method: "POST",
                headers: { "Content-Type": photo.type },
                body: photo,
            });
            const uploaded = await upload.json();

            if (!upload.ok) {
                throw new Error(uploaded.message || "Could not upload the photo.");
            }

            const response = await fetch("/api/studios", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title: form.get("title"),
                    category: form.get("category"),
                    location: form.get("location"),
                    overview: form.get("overview"),
                    hourlyRate: Number(form.get("hourlyRate")),
                    securityDeposit: Number(form.get("securityDeposit")),
                    maxCapacity: Number(form.get("maxCapacity")),
                    amenities: form.getAll("amenities"),
                    imageUrl: uploaded.imageUrl,
                }),
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || "Could not save the listing.");
            }

            toast.success("Studio published.");
            router.push("/my-listings");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not publish the studio.");
        } finally {
            setPublishing(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        async function loadHost() {
            try {
                const response = await fetch("/api/me", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    router.replace("/login?next=/add-studio");
                    return;
                }

                if (!response.ok) throw new Error("Could not load host.");

                const { user } = await response.json();
                setHost(user);
            } catch {
                if (!controller.signal.aborted) {
                    setError("Could not load your host profile. Refresh to try again.");
                }
            }
        }

        void loadHost();
        return () => controller.abort();
    }, [router]);

    return (
        <main className="mx-auto max-w-2xl px-6 py-12">
            <h1 className="mb-6 text-3xl font-bold">Add new studio</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : !host ? (
                <p role="status">Loading your host profile…</p>
            ) : (
                <form onSubmit={publishStudio} className="grid gap-8">
                    <fieldset className="grid gap-4">
                        <legend className="mb-3 font-semibold">Host details</legend>

                        <div className="grid gap-2">
                            <Label htmlFor="host-name">Host name</Label>
                            <Input id="host-name" value={host.name} readOnly />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="host-email">Host email</Label>
                            <Input id="host-email" value={host.email} readOnly />
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-4">
                        <legend className="mb-3 font-semibold">Studio details</legend>

                        <div className="grid gap-2">
                            <Label htmlFor="studio-title">Studio name</Label>
                            <Input id="studio-title" name="title" required />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="studio-category">Category</Label>
                            <NativeSelect id="studio-category" name="category" defaultValue="" required>
                                <NativeSelectOption value="" disabled>Choose a category</NativeSelectOption>
                                {["Photo Studio", "Film Stage", "Podcast Lounge", "Music Suite", "Workshop"].map(
                                    (category) => (
                                        <NativeSelectOption key={category} value={category}>
                                            {category}
                                        </NativeSelectOption>
                                    )
                                )}
                            </NativeSelect>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="studio-location">Location or address</Label>
                            <Input id="studio-location" name="location" required />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="studio-overview">Studio overview</Label>
                            <Textarea id="studio-overview" name="overview" rows={4} required />
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-4 sm:grid-cols-3">
                        <legend className="mb-3 font-semibold">Pricing and capacity</legend>

                        <div className="grid gap-2">
                            <Label htmlFor="hourly-rate">Hourly rate ($)</Label>
                            <Input
                                id="hourly-rate"
                                name="hourlyRate"
                                type="number"
                                min="0.01"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="security-deposit">Security deposit ($)</Label>
                            <Input
                                id="security-deposit"
                                name="securityDeposit"
                                type="number"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="max-capacity">Maximum guests</Label>
                            <Input
                                id="max-capacity"
                                name="maxCapacity"
                                type="number"
                                min="1"
                                step="1"
                                required
                            />
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-3">
                        <legend className="mb-3 font-semibold">Amenities</legend>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {[
                                "Natural light",
                                "Studio lighting",
                                "Backdrop stand",
                                "Soundproofing",
                                "Microphones",
                                "Wi-Fi",
                                "Changing area",
                                "Parking",
                            ].map((amenity) => (
                                <label key={amenity} className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" name="amenities" value={amenity} />
                                    {amenity}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-2">
                        <legend className="mb-3 font-semibold">Studio photo</legend>

                        <Label htmlFor="studio-photo">Choose a cover photo</Label>
                        <Input
                            id="studio-photo"
                            name="photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            aria-describedby="studio-photo-help"
                            required
                        />
                        <p id="studio-photo-help" className="text-sm text-muted-foreground">
                            Choose a JPG, PNG, or WebP image for your studio listing.
                        </p>
                    </fieldset>
                    <Button type="submit" disabled={publishing}>
                        {publishing ? "Publishing…" : "Publish studio"}
                    </Button>
                </form>

            )}
        </main>
    );
}