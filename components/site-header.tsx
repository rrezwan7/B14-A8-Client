"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Aperture } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/site-theme";

const publicLinks = [
    { href: "/", label: "Home" },
    { href: "/studios", label: "Explore Studios" },
    { href: "/#how-it-works", label: "How It Works" },
    { href: "/#about", label: "About Us" },
];

const accountLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/add-studio", label: "Add New Studio" },
    { href: "/my-listings", label: "My Studio Listings" },
    { href: "/my-bookings", label: "My Bookings" },
];

export function SiteHeader() {
    const pathname = usePathname();
    const router = useRouter();
    const menu = useRef<HTMLDetailsElement>(null);
    const { data: session, isPending } = authClient.useSession();
    const [signingOut, setSigningOut] = useState(false);

    async function signOut() {
        setSigningOut(true);
        try {
            const { error } = await authClient.signOut();
            if (error) throw new Error(error.message || "Could not sign out.");
            if (menu.current) menu.current.open = false;
            toast.success("Signed out.");
            router.replace("/");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not sign out.");
        } finally {
            setSigningOut(false);
        }
    }

    return (
        <header className="sticky top-0 z-40 border-b bg-background">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
                <Link href="/" className="flex items-center gap-2 text-lg font-bold">
                    <Aperture aria-hidden="true" className="size-6" />
                    StudioSpace
                </Link>

                <nav
                    aria-label="Main navigation"
                    className="order-last flex w-full gap-4 overflow-x-auto text-sm sm:order-none sm:w-auto"
                >
                    {publicLinks.map(({ href, label }) => {
                        const active =
                            pathname === href || (href === "/studios" && pathname.startsWith("/studios/"));

                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={`whitespace-nowrap py-1 hover:underline ${active ? "font-semibold underline underline-offset-4" : ""
                                    }`}
                            >
                                {label}
                            </Link>
                        );
                    })}
                </nav>
                <ThemeToggle />

                {isPending ? (
                    <span aria-label="Loading account" className="size-8 animate-pulse rounded-full bg-muted" />
                ) : session?.user ? (
                    <details
                        ref={menu}
                        className="relative"
                        onBlur={(event) => {
                            if (!event.currentTarget.contains(event.relatedTarget)) {
                                event.currentTarget.open = false;
                            }
                        }}
                        onKeyDown={(event) => {
                            if (event.key === "Escape" && menu.current) {
                                menu.current.open = false;
                                menu.current.querySelector("summary")?.focus();
                            }
                        }}
                    >
                        <summary
                            aria-label={`Account menu for ${session.user.name}`}
                            className="flex size-9 cursor-pointer list-none items-center justify-center overflow-hidden rounded-full border bg-muted font-semibold"
                        >
                            {session.user.image ? (
                                <Image
                                    src={session.user.image}
                                    alt=""
                                    width={36}
                                    height={36}
                                    unoptimized
                                    className="size-full object-cover"
                                />
                            ) : (
                                session.user.name.charAt(0).toUpperCase()
                            )}
                        </summary>

                        <div className="absolute right-0 mt-2 grid w-52 gap-1 rounded-xl border bg-popover p-2 text-popover-foreground shadow-lg">
                            <p className="border-b px-2 py-2 text-sm font-semibold">{session.user.name}</p>
                            {accountLinks.map(({ href, label }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={pathname === href ? "page" : undefined}
                                    onClick={() => { if (menu.current) menu.current.open = false; }}
                                    className="rounded px-2 py-2 text-sm hover:bg-muted aria-[current=page]:font-semibold"
                                >
                                    {label}
                                </Link>
                            ))}
                            <Button variant="outline" disabled={signingOut} onClick={signOut}>
                                {signingOut ? "Signing out…" : "Sign out"}
                            </Button>
                        </div>
                    </details>
                ) : (
                    <div className="flex items-center gap-3">
                        <Link href="/login" className="text-sm hover:underline">Login</Link>
                        <Link href="/register" className={buttonVariants({ size: "sm" })}>Register</Link>
                    </div>
                )}
            </div>
        </header>
    );
}