"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

type Profile = {
    name: string;
    email: string;
};

export default function DashboardPage() {
    const router = useRouter();
    const [user, setUser] = useState<Profile | null>(null);
    const [error, setError] = useState("");

    const [linkingGoogle, setLinkingGoogle] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    async function connectGoogle() {
        if (linkingGoogle) return;
        setLinkingGoogle(true);

        try {
            const { error } = await authClient.linkSocial({
                provider: "google",
                callbackURL: "/dashboard",
            });

            if (error) {
                toast.error(error.message || "Could not connect Google.");
                setLinkingGoogle(false);
            }
        } catch {
            toast.error("Could not reach StudioSpace. Please try again.");
            setLinkingGoogle(false);
        }
    }

    async function signOut() {
        setSigningOut(true);

        try {
            const { error } = await authClient.signOut();

            if (error) {
                toast.error(error.message || "Could not sign out. Please try again.");
                return;
            }

            setUser(null);
            toast.success("Signed out.");
            router.replace("/login");
        } catch {
            toast.error("Could not reach StudioSpace. Please try again.");
        } finally {
            setSigningOut(false);
        }
    }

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
                    <Button
                        type="button"
                        variant="outline"
                        className="mt-4"
                        onClick={connectGoogle}
                        disabled={linkingGoogle || signingOut}
                    >
                        {linkingGoogle ? "Connecting…" : "Connect Google"}
                    </Button>
                    <Button
                        variant="outline"
                        className="mt-4"
                        onClick={signOut}
                        disabled={signingOut}
                    >
                        {signingOut ? "Signing out…" : "Sign out"}
                    </Button>
                </>
            ) : (
                <p role="status">Loading your profile…</p>
            )}
        </main>
    );
}