import { cn } from "../../lib/utils";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-stone-200/60 dark:bg-stone-800/60", className)}
      {...props}
    />
  );
}

interface SkeletonContainerProps {
  loading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
  // name is kept for backward compatibility but unused
  name?: string;
}

export function SkeletonContainer({
  loading,
  children,
  fallback,
  className,
}: SkeletonContainerProps) {
  if (loading) {
    return <div className={cn("w-full h-full", className)}>{fallback}</div>;
  }

  return <>{children}</>;
}
