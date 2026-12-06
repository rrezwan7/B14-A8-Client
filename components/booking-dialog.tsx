"use client";

import { Button } from "@/components/ui/button";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type BookingDialogProps = {
    studioId: string;
    title: string;
    hourlyRate: number;
};

export function BookingDialog({ studioId, title, hourlyRate }: BookingDialogProps) {
    const router = useRouter();
    const [submitting, setSubmitting] = useState(false);

    async function bookStudio(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (submitting) return;

        const form = new FormData(event.currentTarget);
        const start = new Date(String(form.get("startAt")));
        const end = new Date(String(form.get("endAt")));

        if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime())) {
            toast.error("Choose a valid start and end time.");
            return;
        }
        if (start.getTime() <= Date.now() || end <= start) {
            toast.error("Choose a future start time and an end time after it.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch("/api/bookings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    studioId,
                    startAt: start.toISOString(),
                    endAt: end.toISOString(),
                }),
            });
            if (response.status === 401) {
                toast.info("Sign in to book this studio.");
                const next = encodeURIComponent(`/studios/${studioId}`);
                router.push(`/login?next=${next}`);
                return;
            }
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || "Could not book this studio.");
            }

            toast.success("Booking requested.");
            router.push("/my-bookings");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not reach StudioSpace.");
            setSubmitting(false);
        }
    }

    return (
        <Dialog>
            <DialogTrigger render={<Button />}>
                Book Workspace Now
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Book {title}</DialogTitle>
                    <DialogDescription>
                        ${hourlyRate} per hour. Choose a start and end time in your local time zone.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={bookStudio} className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="booking-start">Start time</Label>
                        <Input id="booking-start" name="startAt" type="datetime-local" required />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="booking-end">End time</Label>
                        <Input id="booking-end" name="endAt" type="datetime-local" required />
                    </div>
                    <Button type="submit" disabled={submitting}>
                        {submitting ? "Requesting booking…" : "Request booking"}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}