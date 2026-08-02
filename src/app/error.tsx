"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Forward to your monitoring service here.
    console.error("Unhandled application error", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center">
      <div className="container-page py-16 text-center">
        <span className="bg-destructive/10 text-destructive mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl">
          <TriangleAlert className="size-9" />
        </span>

        <h1 className="font-heading text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          Something went wrong on our side
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-sm leading-relaxed">
          The page failed to load. Trying again usually fixes it — if it does
          not, let us know and we will look into it.
        </p>

        {error.digest && (
          <p className="text-muted-foreground mt-3 font-mono text-xs">
            Reference: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button
            onClick={reset}
            size="lg"
            className="bg-brand-gradient font-semibold text-white"
          >
            <RefreshCw className="size-4" /> Try again
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/">
              <Home className="size-4" /> Back to home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
