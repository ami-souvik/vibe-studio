import { ReactNode } from "react";
import { PageHeader as PolarisPageHeader } from "@polaris-frame/ui";

interface PageHeaderProps {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function PageHeader({ title, description, actions, className, children }: PageHeaderProps) {
  return (
    <div className={className}>
      <PolarisPageHeader title={title} subtitle={description} actions={actions} />
      {children ? <div className="mb-4">{children}</div> : null}
    </div>
  );
}
