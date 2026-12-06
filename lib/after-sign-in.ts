const privateRoutes = new Set(["/dashboard", "/my-listings", "/add-studio"]);

export function getAfterSignInPath(search: string): string {
    const next = new URLSearchParams(search).get("next");
    return next && privateRoutes.has(next) ? next : "/";
}