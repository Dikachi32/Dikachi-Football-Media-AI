interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  mobileAction?: React.ReactNode;
}

/**
 * Consistent page header used across all main pages.
 * Stacks action below title on mobile.
 */
export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  mobileAction,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
      <div className="min-w-0">
        {eyebrow && <p className="label-mono mb-1">{eyebrow}</p>}
        <h1 className="font-heading font-bold text-white text-xl md:text-2xl">
          {title}
        </h1>
        {description && (
          <p className="text-white/40 text-sm mt-1 max-w-xl">{description}</p>
        )}
      </div>
      {action && (
        <div className="shrink-0 hidden sm:block">{action}</div>
      )}
      {mobileAction && (
        <div className="sm:hidden">{mobileAction}</div>
      )}
    </div>
  );
}