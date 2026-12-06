"use client";


import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Studio = {
    _id: string;
    title: string;
    ownerName: string;
    ownerEmail: string;
    category: string;
    location: string;
    overview: string;
    hourlyRate: number;
    securityDeposit: number;
    maxCapacity: number;
    amenities: string[];
    imageUrl: string;
};

export default function EditStudioPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const [studio, setStudio] = useState<Studio | null>(null);
    const [error, setError] = useState("");

    const [saving, setSaving] = useState(false);

    async function saveStudio(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!studio || saving) return;

        const form = new FormData(event.currentTarget);
        const photo = form.get("photo");
        let imageUrl = studio.imageUrl;

        if (photo instanceof File && photo.size > 3 * 1024 * 1024) {
            toast.error("Choose a photo no larger than 3 MB.");
            return;
        }

        setSaving(true);

        try {
            if (photo instanceof File && photo.size > 0) {
                const upload = await fetch("/api/studio-photos", {
                    method: "POST",
                    headers: { "Content-Type": photo.type },
                    body: photo,
                });
                const uploaded = await upload.json();

                if (!upload.ok) {
                    throw new Error(uploaded.message || "Could not upload the replacement photo.");
                }

                imageUrl = uploaded.imageUrl;
            }

            const response = await fetch(`/api/studios/${studio._id}`, {
                method: "PUT",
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
                    imageUrl,
                }),
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(result.message || "Could not save studio changes.");
            }

            toast.success("Studio updated.");
            router.push("/my-listings");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save studio changes.");
        } finally {
            setSaving(false);
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        async function loadStudio() {
            setStudio(null);
            setError("");

            try {
                const response = await fetch("/api/my-listings", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    const next = encodeURIComponent(`/studios/edit/${id}`);
                    router.replace(`/login?next=${next}`);
                    return;
                }

                if (!response.ok) throw new Error("Could not load your listings.");

                const listings: Studio[] = await response.json();
                const match = listings.find((listing) => listing._id === id);
                if (!match) throw new Error("This listing isn’t in your account.");

                setStudio(match);
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(error instanceof Error ? error.message : "Could not load the studio.");
                }
            }
        }

        void loadStudio();
        return () => controller.abort();
    }, [id, router]);

    return (
        <main className="mx-auto max-w-2xl px-6 py-12">
            <h1 className="mb-6 text-3xl font-bold">Edit studio</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : !studio ? (
                <p role="status">Loading your studio…</p>
            ) : (
                <form className="grid gap-4" key={studio._id} onSubmit={saveStudio}>
                    <div className="grid gap-2">
                        <Label htmlFor="studio-title">Studio name</Label>
                        <Input id="studio-title" name="title" defaultValue={studio.title} required />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="studio-category">Category</Label>
                        <NativeSelect
                            id="studio-category"
                            name="category"
                            defaultValue={studio.category}
                            required
                        >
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
                        <Input
                            id="studio-location"
                            name="location"
                            defaultValue={studio.location}
                            required
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="studio-overview">Studio overview</Label>
                        <Textarea
                            id="studio-overview"
                            name="overview"
                            defaultValue={studio.overview}
                            rows={4}
                            required
                        />
                    </div>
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
                                defaultValue={studio.hourlyRate}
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
                                defaultValue={studio.securityDeposit}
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
                                defaultValue={studio.maxCapacity}
                                required
                            />
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-3">
                        <legend className="mb-3 font-semibold">Amenities</legend>

                        <div className="grid gap-3 sm:grid-cols-2">
                            {Array.from(new Set([
                                "Natural light",
                                "Studio lighting",
                                "Backdrop stand",
                                "Soundproofing",
                                "Microphones",
                                "Wi-Fi",
                                "Changing area",
                                "Parking",
                                ...studio.amenities,
                            ])).map((amenity) => (
                                <label key={amenity} className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        name="amenities"
                                        value={amenity}
                                        defaultChecked={studio.amenities.includes(amenity)}
                                    />
                                    {amenity}
                                </label>
                            ))}
                        </div>
                    </fieldset>
                    <fieldset className="grid gap-3">
                        <legend className="mb-3 font-semibold">Studio photo</legend>

                        <Image
                            src={studio.imageUrl}
                            alt={`Current cover photo of ${studio.title}`}
                            width={640}
                            height={400}
                            unoptimized
                            className="aspect-[8/5] w-full max-w-md rounded-xl object-cover"
                        />

                        <Label htmlFor="replacement-photo">Replace cover photo (optional)</Label>
                        <Input
                            id="replacement-photo"
                            name="photo"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            aria-describedby="replacement-photo-help"
                        />
                        <p id="replacement-photo-help" className="text-sm text-muted-foreground">
                            Leave this empty to keep the current photo, or choose a replacement up to 3 MB.
                        </p>
                    </fieldset>
                    <div className="grid gap-2">
                        <Label htmlFor="host-name">Host name</Label>
                        <Input id="host-name" value={studio.ownerName} readOnly />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="host-email">Host email</Label>
                        <Input id="host-email" value={studio.ownerEmail} readOnly />
                    </div>
                    <Button type="submit" disabled={saving}>
                        {saving ? "Saving…" : "Save changes"}
                    </Button>
                </form>
            )}
        </main>
    );
}