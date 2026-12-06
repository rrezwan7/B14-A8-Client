const privateRoutes = new Set(["/dashboard", "/my-listings", "/add-studio", "/my-bookings"]);

export function getAfterSignInPath(search: string): string {
    const next = new URLSearchParams(search).get("next");
    if (!next) return "/";

    const isStudioEditPath = /^\/studios\/edit\/[a-f\d]{24}$/i.test(next);
    return privateRoutes.has(next) || isStudioEditPath ? next : "/";
}