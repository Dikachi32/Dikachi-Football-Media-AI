interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  action,
}: SectionHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        {eyebrow && (
          <p className="label-mono mb-1">{eyebrow}</p>
        )}
        <h2 className="font-heading font-bold text-white text-xl">{title}</h2>
        {description && (
          <p className="text-white/40 text-sm mt-1 max-w-xl">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0 ml-4">{action}</div>}
    </div>
  );
}