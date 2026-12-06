import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage() {
    return (
        <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-6 py-12 md:grid-cols-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                <Image
                    src="/images/photo-studio.jpg"
                    alt="Photography studio"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                />
            </div>

            <div>
                <p className="text-sm font-semibold text-muted-foreground">Error 404</p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight">Page not found</h1>
                <p className="mt-4 max-w-md text-muted-foreground">
                    This link may be out of date, or the studio listing may have been removed.
                </p>
                <Link href="/" className={buttonVariants({ className: "mt-6" })}>
                    Return to Home
                </Link>
            </div>
        </main>
    );
}