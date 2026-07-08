import { cn } from '@utils/cn';

interface ResponsiveGridProps {
  children: React.ReactNode;
  cols?: {
    default?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

const COL_CLASSES: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
  6: 'grid-cols-6',
};

const SM_COL: Record<number, string>  = { 1: 'sm:grid-cols-1', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' };
const MD_COL: Record<number, string>  = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'md:grid-cols-4' };
const LG_COL: Record<number, string>  = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5' };
const XL_COL: Record<number, string>  = { 3: 'xl:grid-cols-3', 4: 'xl:grid-cols-4', 5: 'xl:grid-cols-5', 6: 'xl:grid-cols-6' };

const GAP = { sm: 'gap-3', md: 'gap-4', lg: 'gap-6' };

export function ResponsiveGrid({
  children,
  cols = { default: 1, sm: 2, md: 3, lg: 4 },
  gap = 'md',
  className,
}: ResponsiveGridProps) {
  return (
    <div
      className={cn(
        'grid',
        cols.default && COL_CLASSES[cols.default],
        cols.sm && SM_COL[cols.sm],
        cols.md && MD_COL[cols.md],
        cols.lg && LG_COL[cols.lg],
        cols.xl && XL_COL[cols.xl],
        GAP[gap],
        className
      )}
    >
      {children}
    </div>
  );
}