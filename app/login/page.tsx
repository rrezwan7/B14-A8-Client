"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
    const router = useRouter();
    const [pending, setPending] = useState(false);

    async function signIn(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;

        const form = new FormData(event.currentTarget);
        setPending(true);

        try {
            const { error } = await authClient.signIn.email({
                email: String(form.get("email")).trim(),
                password: String(form.get("password")),
            });

            if (error) {
                toast.error(error.message || "Could not sign in.");
                return;
            }

            toast.success("Signed in successfully.");
            const next = new URLSearchParams(window.location.search).get("next");
            router.replace(next === "/dashboard" ? "/dashboard" : "/");
        } catch {
            toast.error("Could not reach StudioSpace. Please try again.");
        } finally {
            setPending(false);
        }
    }
    async function signInWithGoogle() {
        if (pending) return;
        setPending(true);

        const next = new URLSearchParams(window.location.search).get("next");
        const callbackURL = next === "/dashboard" ? "/dashboard" : "/";

        try {
            const { error } = await authClient.signIn.social({
                provider: "google",
                callbackURL,
            });

            if (error) {
                toast.error(error.message || "Could not start Google sign-in.");
                setPending(false);
            }
        } catch {
            toast.error("Could not reach StudioSpace. Please try again.");
            setPending(false);
        }
    }

    return (
        <main className="mx-auto max-w-md px-6 py-12">
            <h1 className="mb-6 text-3xl font-bold">Sign in to StudioSpace</h1>

            <form onSubmit={signIn} className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                        id="login-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                        id="login-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                    />
                </div>

                <Button type="submit" disabled={pending}>
                    {pending ? "Signing in…" : "Sign in"}
                </Button>
            </form>
            <Button
                type="button"
                variant="outline"
                className="mt-4 w-full"
                onClick={signInWithGoogle}
                disabled={pending}
            >
                Continue with Google
            </Button>

            <p className="mt-4 text-sm">
                New to StudioSpace?{" "}
                <Link href="/register" className="underline">
                    Create an account
                </Link>
            </p>
        </main>
    );
}