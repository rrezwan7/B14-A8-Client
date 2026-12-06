"use client";

import type { ReactNode } from "react";
import { Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { Toaster } from "sonner";
import { Button } from "@/components/ui/button";

export function SiteTheme({ children }: { children: ReactNode }) {
    return (
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            {children}
            <ThemeToaster />
        </ThemeProvider>
    );
}

function ThemeToaster() {
    const { resolvedTheme } = useTheme();

    return (
        <Toaster
            theme={resolvedTheme === "dark" ? "dark" : "light"}
            position="top-right"
            richColors
        />
    );
}

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Toggle light or dark theme"
            title="Toggle light or dark theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
            <Moon aria-hidden="true" className="size-4 dark:hidden" />
            <Sun aria-hidden="true" className="hidden size-4 dark:block" />
        </Button>
    );
}