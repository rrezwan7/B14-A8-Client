import { Aperture } from "lucide-react";

export function StudioLoader({ message = "Loading StudioSpace…" }: { message?: string }) {
    return (
        <div
            role="status"
            className="flex items-center justify-center gap-3 px-6 py-12 text-muted-foreground"
        >
            <Aperture
                aria-hidden="true"
                className="size-6 text-foreground motion-safe:animate-spin"
            />
            <span>{message}</span>
        </div>
    );
}