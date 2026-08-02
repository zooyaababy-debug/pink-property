import Link from "next/link";
import { CloudOff, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "You are offline",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] items-center">
      <div className="container-page py-16 text-center">
        <span className="bg-muted text-muted-foreground mx-auto mb-6 flex size-20 items-center justify-center rounded-3xl">
          <CloudOff className="size-9" />
        </span>

        <h1 className="font-heading text-2xl font-extrabold tracking-tight sm:text-3xl">
          You are offline
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-md text-sm leading-relaxed">
          Pages you have already opened are still available. New searches need
          a connection — reconnect and this page will pick up where it left off.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" variant="outline">
            <Link href="/dashboard/saved">
              <RefreshCw className="size-4" /> View saved properties
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
