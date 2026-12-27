import { Skeleton } from "@/components/ui/skeleton";

export default function RoleLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6" aria-busy="true">
      <Skeleton className="h-24 w-full rounded-2xl" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" />
    </div>
  );
}
