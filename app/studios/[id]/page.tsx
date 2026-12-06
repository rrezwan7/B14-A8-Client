import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingDialog } from "@/components/booking-dialog";

type Studio = {
    title: string;
    category: string;
    location: string;
    imageUrl: string;
    overview: string;
    hourlyRate: number;
    securityDeposit: number;
    maxCapacity: number;
    amenities: string[];
    ownerName: string;
};

type PageProps = {
    params: Promise<{ id: string }>;
};

async function StudioDetails({ params }: PageProps) {
    const { id } = await params;
    if (!/^[a-f\d]{24}$/i.test(id)) notFound();

    const apiOrigin = process.env.STUDIOSPACE_API_ORIGIN;
    if (!apiOrigin) throw new Error("Missing STUDIOSPACE_API_ORIGIN.");

    const response = await fetch(`${apiOrigin}/api/studios/${id}`, {
        cache: "no-store",
    });

    if (response.status === 404) notFound();
    if (!response.ok) throw new Error("Could not load studio details.");

    const studio: Studio = await response.json();

    return (
        <article className="space-y-6">
            <header>
                <p className="text-sm text-muted-foreground">{studio.category}</p>
                <h1 className="text-3xl font-bold">{studio.title}</h1>
                <p className="mt-1">{studio.location}</p>
            </header>

            <Image
                src={studio.imageUrl}
                alt={`Cover photo of ${studio.title}`}
                width={960}
                height={640}
                unoptimized
                className="aspect-[3/2] w-full rounded-xl object-cover"
            />

            <section aria-labelledby="about-heading">
                <h2 id="about-heading" className="text-xl font-semibold">About the studio</h2>
                <p className="mt-2 whitespace-pre-line">{studio.overview}</p>
            </section>

            <dl className="grid gap-4 rounded-xl border p-5 sm:grid-cols-2">
                {[
                    ["Hourly rate", `$${studio.hourlyRate} / hr`],
                    ["Security deposit", `$${studio.securityDeposit}`],
                    ["Maximum guests", studio.maxCapacity],
                    ["Hosted by", studio.ownerName],
                ].map(([label, value]) => (
                    <div key={label}>
                        <dt className="text-sm text-muted-foreground">{label}</dt>
                        <dd className="font-medium">{value}</dd>
                    </div>
                ))}
            </dl>

            <section aria-labelledby="amenities-heading">
                <h2 id="amenities-heading" className="text-xl font-semibold">Amenities</h2>
                {studio.amenities.length > 0 ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5">
                        {studio.amenities.map((amenity) => <li key={amenity}>{amenity}</li>)}
                    </ul>
                ) : (
                    <p className="mt-2">The host hasn’t listed any amenities yet.</p>
                )}
            </section>
            <BookingDialog studioId={id} title={studio.title} hourlyRate={studio.hourlyRate} />
        </article>
    );
}

export default function StudioPage({ params }: PageProps) {
    return (
        <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
            <Link href="/studios" className="text-sm underline">Back to Explore Studios</Link>
            <Suspense fallback={<p role="status">Loading studio details…</p>}>
                <StudioDetails params={params} />
            </Suspense>
        </main>
    );
}