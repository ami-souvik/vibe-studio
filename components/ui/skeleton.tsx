import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("animate-pulse rounded-lg bg-[#1A1D2B]", className)} {...props} />;
}

/** A full table body replacement: N placeholder rows with M columns */
export function TableSkeleton({ rows = 6, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <tbody>
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i} className="border-b border-[#2A2D3E]">
          {Array.from({ length: cols }).map((_, j) => (
            <td key={j} className="px-6 py-4">
              <Skeleton
                className={cn("h-4", j === 0 ? "w-32" : j === cols - 1 ? "w-16" : "w-24")}
              />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

/** Mimics a PageLayout header + a list of content cards */
export function PageSkeleton({ cards = 1 }: { cards?: number }) {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="space-y-2">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-9 w-28 rounded-full" />
      </div>
      {/* Cards */}
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-[#2A2D3E] bg-[#13161F] p-6 space-y-4">
          <Skeleton className="h-5 w-40" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-4/6" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Skeleton for the quotation detail page: header + full-width PDF viewer */
export function QuotationDetailSkeleton() {
  return (
    <div className="min-h-full bg-black font-sans">
      <div className="h-[3px] w-full bg-[#F05722]" />
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-10">
        <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-8 pb-6 border-b border-[#2A2D3E] gap-4">
          <div className="space-y-2">
            <Skeleton className="h-3 w-44" />
            <Skeleton className="h-10 w-80" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-9 w-16 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
            <Skeleton className="h-9 w-32 rounded-xl" />
          </div>
        </div>
        <Skeleton className="w-full h-[80vh] rounded-2xl" />
      </div>
    </div>
  );
}

/** Skeleton for a detail page: back button + header + content grid */
export function DetailPageSkeleton() {
  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Back + actions */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-20 rounded-full" />
        <div className="flex gap-2">
          <Skeleton className="h-8 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </div>
      {/* Title + meta */}
      <div className="space-y-3 pb-6 border-b border-[#2A2D3E]">
        <Skeleton className="h-8 w-64" />
        <div className="flex gap-6">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
      {/* Two-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-[#2A2D3E] bg-[#13161F] p-6 space-y-3">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-[#2A2D3E] bg-[#13161F] p-6 space-y-3">
              <Skeleton className="h-5 w-28" />
              <div className="space-y-2">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="flex justify-between">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
