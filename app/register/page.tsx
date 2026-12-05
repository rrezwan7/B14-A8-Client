"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { authClient } from "../../lib/auth-client";
import { GoogleSignInButton } from "@/components/google-sign-in-button";

export default function RegisterPage() {
    const router = useRouter();
    const [pending, setPending] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    async function register(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) return;

        const form = new FormData(event.currentTarget);
        const password = String(form.get("password"));

        if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
            setPasswordError("Use at least 6 characters, including an uppercase and a lowercase letter.");
            return;
        }

        setPasswordError("");
        setPending(true);

        try {
            const { error } = await authClient.signUp.email({
                name: String(form.get("name")).trim(),
                email: String(form.get("email")).trim(),
                image: String(form.get("image")).trim(),
                password,
            });

            if (error) {
                toast.error(error.message || "Could not create your account.");
                return;
            }

            toast.success("Account created. Please sign in.");
            router.replace("/login");
        } catch {
            toast.error("Could not reach StudioSpace. Please try again.");
        } finally {
            setPending(false);
        }
    }

    return (
        <main className="mx-auto max-w-md px-6 py-12">
            <h1 className="mb-6 text-3xl font-bold">Create your StudioSpace account</h1>

            <form onSubmit={register} className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="register-name">Name</Label>
                    <Input id="register-name" name="name" autoComplete="name" required />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="register-image">Photo URL</Label>
                    <Input
                        id="register-image"
                        name="image"
                        type="url"
                        placeholder="https://example.com/photo.jpg"
                        required
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="register-password">Password</Label>
                    <Input
                        id="register-password"
                        name="password"
                        type="password"
                        autoComplete="new-password"
                        aria-invalid={Boolean(passwordError)}
                        aria-describedby="password-help"
                        required
                    />
                </div>
                <p id="password-help" aria-live="polite" className="text-sm">
                    {passwordError || "Use 6 or more characters with an uppercase and a lowercase letter."}
                </p>

                <Button type="submit" disabled={pending}>
                    {pending ? "Creating account…" : "Create account"}
                </Button>
            </form>
            <GoogleSignInButton disabled={pending} />

            <p className="mt-4">
                Already have an account? <Link className="underline" href="/login">Sign in</Link>
            </p>
        </main>
    );
}