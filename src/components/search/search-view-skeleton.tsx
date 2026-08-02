import { Skeleton } from "@/components/ui/skeleton";

export function SearchViewSkeleton() {
  return (
    <div className="container-page py-8 lg:py-10">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="mt-2 h-5 w-96 max-w-full" />
      <Skeleton className="mt-6 h-[4.5rem] w-full rounded-2xl" />

      <div className="mt-6 grid gap-7 lg:grid-cols-[17rem_1fr] xl:grid-cols-[18.5rem_1fr]">
        <Skeleton className="hidden h-[40rem] rounded-2xl lg:block" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-[25rem] rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
