"use client";

import { useEffect } from "react";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { useRouter } from "next/navigation";
import { Skeleton } from "@polaris-frame/ui";
import { PolarisAdminShell } from "@/components/dashboard/polaris-admin-shell";
import { AccentProvider } from "@/components/accent-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  if (isPending) {
    return (
      <div className="flex h-screen w-full overflow-hidden bg-[#0a0a0a] p-2.5">
        <div className="hidden h-full w-[220px] shrink-0 flex-col gap-3 p-3 md:flex">
          <Skeleton className="mb-4 h-7 w-28 bg-white/15" />
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full rounded-lg bg-white/10" />
          ))}
        </div>
        <div className="flex-1 space-y-6 rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-8 w-28 rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-64 rounded-xl" />
            <Skeleton className="h-64 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <AccentProvider>
      <PolarisAdminShell
        userName={session.user?.name}
        userRole={session.user?.role}
        onSignOut={async () => {
          await signOut();
          window.location.href = "/login";
        }}
      >
        {children}
      </PolarisAdminShell>
    </AccentProvider>
  );
}
