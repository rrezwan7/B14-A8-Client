"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function GoogleSignInButton({ disabled = false }: { disabled?: boolean }) {
  const [pending, setPending] = useState(false);

  async function signIn() {
    setPending(true);

    try {
      const next = new URLSearchParams(window.location.search).get("next");
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: next === "/dashboard" ? "/dashboard" : "/",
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
    <Button
      type="button"
      variant="outline"
      className="mt-4 w-full"
      onClick={signIn}
      disabled={disabled || pending}
    >
      {pending ? "Opening Google…" : "Continue with Google"}
    </Button>
  );
}