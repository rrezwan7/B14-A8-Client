"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Profile = {
    name: string;
    email: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<Profile | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        async function loadProfile() {
            try {
                const response = await fetch("/api/me", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    router.replace("/login?next=/dashboard");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Could not load your profile.");
                }

                const data = await response.json();
                setUser(data.user);
            } catch {
                if (!controller.signal.aborted) {
                    setError("Could not load your profile. Refresh the page to try again.");
                }
            }
        }

        void loadProfile();
        return () => controller.abort();
    }, [router]);

    return (
        <main className="mx-auto max-w-xl px-6 py-12">
            <h1 className="mb-4 text-3xl font-bold">Your dashboard</h1>

            {error ? (
                <p role="alert">{error}</p>
            ) : user ? (
                <>
                    <p>Welcome, {user.name}.</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                </>
            ) : (
                <p role="status">Loading your profile…</p>
            )}
        </main>
    );
}